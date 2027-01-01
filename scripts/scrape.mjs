import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { JSDOM } from "jsdom";
import { BASE_URL, extractContentUrls, parseBlogPost, parseCorePage } from "./lib/scraper.mjs";
import { pruneUnreferencedImages } from "./lib/images.mjs";

const execFileAsync = promisify(execFile);
const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const requestDelay = 150;

function pause(milliseconds = requestDelay) {
  return new Promise((resolvePause) => setTimeout(resolvePause, milliseconds));
}

async function fetchText(url, attempt = 0) {
  try {
    const { stdout } = await execFileAsync(
      "curl",
      ["-L", "--fail", "--silent", "--show-error", "--max-time", "60", url],
      { maxBuffer: 64 * 1024 * 1024 },
    );
    return stdout;
  } catch (error) {
    if (attempt >= 2) throw error;
    await pause(500 * (attempt + 1));
    return fetchText(url, attempt + 1);
  }
}

async function scrapeSequential(urls, parse, label) {
  const items = [];

  async function next(index) {
    if (index >= urls.length) return;
    const url = urls[index];
    console.log(`${label}: ${url}`);
    const html = await fetchText(url);
    items.push(parse(html, url));
    await pause();
    return next(index + 1);
  }

  await next(0);
  return items;
}

function imageBaseName(src) {
  const pathname = new URL(src).pathname;
  const filename = decodeURIComponent(pathname.split("/").pop() || "image");
  const base = filename
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[^a-z0-9_-]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return base || "image";
}

async function downloadImage(src, collection) {
  const directory = resolve(projectRoot, "public", "images", collection);
  await mkdir(directory, { recursive: true });

  const hash = createHash("sha256").update(src).digest("hex").slice(0, 12);
  const temporaryPath = resolve(directory, `${hash}.download`);
  const url = new URL(src);
  url.searchParams.set("format", "1000w");

  try {
    const { stdout } = await execFileAsync(
      "curl",
      [
        "-L",
        "--fail",
        "--silent",
        "--show-error",
        "--max-time",
        "60",
        "-o",
        temporaryPath,
        "-w",
        "%{content_type}",
        url.toString(),
      ],
      { maxBuffer: 1024 * 1024 },
    );
    const contentType = stdout.trim().split(";")[0];
    const extensions = {
      "image/avif": "avif",
      "image/gif": "gif",
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };
    const extension = extensions[contentType] || "img";
    const filename = `${hash}-${imageBaseName(src)}.${extension}`;
    await rename(temporaryPath, resolve(directory, filename));
    return `/images/${collection}/${filename}`;
  } catch (error) {
    await rm(temporaryPath, { force: true });
    throw error;
  }
}

async function localizeImages(pages, posts) {
  const jobs = [];
  const mappings = new Map();

  for (const [collection, items] of [
    ["pages", pages],
    ["blog", posts],
  ]) {
    for (const item of items) {
      for (const image of item.images) {
        const key = `${collection}:${image.src}`;
        if (mappings.has(key)) continue;
        mappings.set(key, null);
        jobs.push({ key, src: image.src, collection });
      }
    }
  }

  let cursor = 0;
  let completed = 0;

  async function worker() {
    if (cursor >= jobs.length) return;
    const job = jobs[cursor];
    cursor += 1;
    const localPath = await downloadImage(job.src, job.collection);
    mappings.set(job.key, localPath);
    completed += 1;
    console.log(`Image ${completed}/${jobs.length}: ${localPath}`);
    return worker();
  }

  await Promise.all(Array.from({ length: 4 }, () => worker()));

  for (const [collection, items] of [
    ["pages", pages],
    ["blog", posts],
  ]) {
    for (const item of items) {
      for (const image of item.images) {
        image.src = mappings.get(`${collection}:${image.src}`);
      }

      const dom = new JSDOM(`<!doctype html><body>${item.contentHtml}</body>`);
      for (const img of dom.window.document.querySelectorAll("img")) {
        const originalSource = img.getAttribute("src");
        const localPath = mappings.get(`${collection}:${originalSource}`);
        if (localPath) img.setAttribute("src", localPath);
      }
      item.contentHtml = dom.window.document.body.innerHTML.trim();
    }
  }

  for (const post of posts) {
    post.image = post.images[0]?.src || null;
    post.imageAlt = post.images[0]?.alt || "";
  }
}

export async function scrapeSite({ skipImages = false } = {}) {
  console.log("Reading the original sitemap...");
  const sitemap = await fetchText(`${BASE_URL}/sitemap.xml`);
  const urls = extractContentUrls(sitemap);
  const coreUrls = urls.filter((url) => !new URL(url).pathname.startsWith("/blog/"));
  const postUrls = urls.filter((url) => new URL(url).pathname.startsWith("/blog/"));
  const pages = await scrapeSequential(coreUrls, parseCorePage, "Page");
  const posts = (await scrapeSequential(postUrls, parseBlogPost, "Post")).toSorted(
    (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
  );

  if (!skipImages) {
    await localizeImages(pages, posts);
    const referencedImages = [...pages, ...posts].flatMap((item) =>
      item.images.map((image) => image.src),
    );
    const removed = await pruneUnreferencedImages(resolve(projectRoot, "public"), referencedImages);
    if (removed) console.log(`Removed ${removed} stale image files.`);
  }

  const dataDirectory = resolve(projectRoot, "src", "data");
  await mkdir(dataDirectory, { recursive: true });
  await Promise.all([
    writeFile(resolve(dataDirectory, "pages.json"), `${JSON.stringify(pages, null, 2)}\n`),
    writeFile(resolve(dataDirectory, "posts.json"), `${JSON.stringify(posts, null, 2)}\n`),
    writeFile(
      resolve(dataDirectory, "scrape-meta.json"),
      `${JSON.stringify({ source: BASE_URL, corePages: pages.length, workshopPosts: posts.length }, null, 2)}\n`,
    ),
  ]);

  console.log(`Migrated ${pages.length} core pages and ${posts.length} workshop posts.`);
  return { pages, posts };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);

if (isMain) {
  await scrapeSite({ skipImages: process.argv.includes("--skip-images") });
}
