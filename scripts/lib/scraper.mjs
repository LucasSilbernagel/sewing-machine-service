import { JSDOM } from "jsdom";

export const BASE_URL = "https://sewingmachineservicebywayne.com";

const PAGE_TITLES = {
  home: "Sewing Machine Service by Wayne",
  contact: "Get in Touch",
  "what-you-should-bring": "What You Should Bring",
  "waynes-sewing-machine-repair": "Wayne's Sewing Machine Repair",
  lessons: "Lessons",
  "scissors-sharpening": "Scissor Sharpening",
  about: "About",
  testimonials: "Testimonials",
  machinerecommendations: "Machine Recommendations",
  "cabas-quilting-cottage": "Caba's Quilting Cottage",
};

const ALLOWED_TAGS = new Set([
  "a",
  "blockquote",
  "br",
  "em",
  "figcaption",
  "figure",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "img",
  "li",
  "ol",
  "p",
  "strong",
  "table",
  "tbody",
  "td",
  "th",
  "thead",
  "tr",
  "ul",
]);

const DROP_TAGS = new Set([
  "audio",
  "button",
  "canvas",
  "embed",
  "form",
  "iframe",
  "input",
  "nav",
  "noscript",
  "object",
  "script",
  "select",
  "style",
  "textarea",
  "video",
]);

function normalizedUrl(url) {
  const parsed = new URL(url, BASE_URL);
  parsed.protocol = "https:";
  parsed.hash = "";
  return parsed.toString().replace(/\/$/, parsed.pathname === "/" ? "/" : "");
}

function cleanText(value) {
  return (value || "").replace(/\s+/g, " ").trim();
}

function escapeAttribute(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function safeHref(value) {
  const href = cleanText(value);
  if (/^(https?:|mailto:|tel:)/i.test(href)) return href;
  if (/^(\/|#|\.\.?\/)/.test(href)) return href;
  return null;
}

function safeImageSource(value) {
  const src = cleanText(value);
  if (src.startsWith("/images/")) return src;
  try {
    const url = new URL(src, BASE_URL);
    const allowedHost =
      url.hostname === "squarespace-cdn.com" ||
      url.hostname.endsWith(".squarespace-cdn.com") ||
      url.hostname === "squarespace.com" ||
      url.hostname.endsWith(".squarespace.com");
    return allowedHost && ["http:", "https:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

export function sanitizeHtml(html) {
  const dom = new JSDOM(`<!doctype html><body>${html}</body>`);
  const body = dom.window.document.body;

  function visit(parent) {
    for (const node of Array.from(parent.childNodes)) {
      if (node.nodeType === dom.window.Node.COMMENT_NODE) {
        node.remove();
        continue;
      }
      if (node.nodeType !== dom.window.Node.ELEMENT_NODE) continue;

      const element = node;
      const tag = element.tagName.toLowerCase();
      visit(element);

      if (DROP_TAGS.has(tag)) {
        element.remove();
        continue;
      }

      if (!ALLOWED_TAGS.has(tag)) {
        element.replaceWith(...element.childNodes);
        continue;
      }

      const attributes = Object.fromEntries(
        Array.from(element.attributes).map((attribute) => [attribute.name, attribute.value]),
      );
      for (const attribute of Array.from(element.attributes)) {
        element.removeAttribute(attribute.name);
      }

      if (tag === "a") {
        const href = safeHref(attributes.href);
        if (href) element.setAttribute("href", href);
      }

      if (tag === "img") {
        const src = safeImageSource(attributes.src);
        if (src) element.setAttribute("src", src);
        element.setAttribute("alt", attributes.alt || "");
        for (const name of ["width", "height"]) {
          const value = attributes[name];
          if (value && /^\d+$/.test(value)) element.setAttribute(name, value);
        }
        element.setAttribute("loading", "lazy");
      }
    }
  }

  visit(body);
  return body.innerHTML.trim();
}

function imageData(img, caption, title, isPost) {
  const src = safeImageSource(
    img.getAttribute("src") || img.getAttribute("data-src") || img.getAttribute("data-image-src"),
  );
  if (!src) return null;

  const originalAlt = cleanText(img.getAttribute("alt"));
  const cleanedCaption = cleanText(caption);
  const alt =
    originalAlt ||
    cleanedCaption ||
    `${title}${isPost ? " — workshop photo" : " — original website photo"}`;

  return {
    src,
    alt,
    caption: cleanedCaption,
    width: /^\d+$/.test(img.getAttribute("width") || "") ? img.getAttribute("width") : null,
    height: /^\d+$/.test(img.getAttribute("height") || "") ? img.getAttribute("height") : null,
  };
}

function figureHtml(image) {
  const dimensions = `${image.width ? ` width="${image.width}"` : ""}${image.height ? ` height="${image.height}"` : ""}`;
  const caption = image.caption ? `<figcaption>${escapeAttribute(image.caption)}</figcaption>` : "";
  return `<figure><img src="${escapeAttribute(image.src)}" alt="${escapeAttribute(image.alt)}"${dimensions} loading="lazy">${caption}</figure>`;
}

function extractContent(root, title, isPost = false) {
  const parts = [];
  const images = [];
  const blocks = [...root.querySelectorAll(".sqs-block")];
  const containers = blocks.length ? blocks : [root];

  for (const block of containers) {
    if (block.closest("form") || block.matches(".form-block")) continue;

    const quoteBlock = block.querySelector("blockquote");
    if (quoteBlock) parts.push(sanitizeHtml(quoteBlock.outerHTML));

    const textBlock = block.querySelector("[data-sqsp-text-block-content], .sqs-html-content");
    if (textBlock) {
      const html = sanitizeHtml(textBlock.innerHTML);
      if (cleanText(new JSDOM(`<body>${html}</body>`).window.document.body.textContent)) {
        parts.push(html);
      }
    }

    const captions = block.querySelectorAll(".image-caption");
    const blockImages = [...block.querySelectorAll("img")];
    blockImages.forEach((img, index) => {
      const caption = captions[index]?.textContent || captions[0]?.textContent || "";
      const image = imageData(img, caption, title, isPost);
      if (!image) return;
      images.push({ src: image.src, alt: image.alt, caption: image.caption });
      parts.push(figureHtml(image));
    });

    if (!textBlock && !blockImages.length && block.matches(".html-block")) {
      const html = sanitizeHtml(block.innerHTML);
      if (cleanText(block.textContent)) parts.push(html);
    }
  }

  return { contentHtml: parts.join("\n"), images };
}

export function extractContentUrls(sitemapXml) {
  const dom = new JSDOM(sitemapXml, { contentType: "text/xml" });
  const urls = [...dom.window.document.querySelectorAll("url > loc")];

  return urls
    .map((node) => normalizedUrl(node.textContent))
    .filter((url) => {
      const path = new URL(url).pathname.replace(/\/$/, "");
      if (path === "/blog") return false;
      if (path.startsWith("/blog/tag/") || path.startsWith("/blog/category/")) {
        return false;
      }
      return new URL(url).hostname === "sewingmachineservicebywayne.com";
    });
}

export function parseCorePage(html, url) {
  const sourceUrl = normalizedUrl(url);
  const dom = new JSDOM(html);
  const { document } = dom.window;
  const path = new URL(sourceUrl).pathname.replace(/\/$/, "");
  const slug = path.split("/").findLast(Boolean) || "home";
  const title =
    cleanText(document.querySelector("[data-content-field='title']")?.textContent) ||
    PAGE_TITLES[slug] ||
    cleanText(document.title.split("—")[0]);
  const root = document.querySelector("[data-content-field='main-content']") || document.body;
  const { contentHtml, images } = extractContent(root, title);

  return {
    slug,
    title,
    description: cleanText(document.querySelector('meta[name="description"]')?.content),
    sourceUrl,
    contentHtml,
    images,
  };
}

function postDate(document, sourceUrl) {
  const match = new URL(sourceUrl).pathname.match(/\/blog\/(\d{4})\/(\d{1,2})\/(\d{1,2})\//);
  if (match) {
    return `${match[1]}-${match[2].padStart(2, "0")}-${match[3].padStart(2, "0")}`;
  }

  const published = document.querySelector('meta[property="article:published_time"]')?.content;
  const details = cleanText(document.querySelector(".details .meta")?.textContent)
    .replace(/^Posted on\s*/i, "")
    .replace(/\s+by\s+.*$/i, "")
    .replace(/\.$/, "");
  const parsed = new Date(published || details);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Unable to determine post date for ${sourceUrl}`);
  }
  return parsed.toISOString().slice(0, 10);
}

function excerptFrom(root, contentHtml) {
  const firstParagraph = root.querySelector(".sqs-html-content p")?.textContent;
  const text = cleanText(
    firstParagraph || new JSDOM(`<body>${contentHtml}</body>`).window.document.body.textContent,
  );
  if (text.length <= 180) return text;
  return `${text.slice(0, 177).replace(/\s+\S*$/, "")}...`;
}

function titleFromDescription(description) {
  const title = cleanText(description).replace(/[.!?]+$/, "");
  if (title.length <= 90) return title;
  return title.slice(0, 87).replace(/\s+\S*$/, "");
}

export function parseBlogPost(html, url) {
  const sourceUrl = normalizedUrl(url);
  const dom = new JSDOM(html);
  const { document } = dom.window;
  const metaDescription = cleanText(
    document.querySelector('meta[property="og:description"]')?.content,
  );
  const title =
    cleanText(document.querySelector(".post-title")?.textContent) ||
    cleanText(document.querySelector("h1")?.textContent) ||
    cleanText(document.title.split("—")[0]) ||
    titleFromDescription(metaDescription) ||
    "Workshop note";
  const root =
    document.querySelector(".entry-content") ||
    document.querySelector("[data-content-field='main-content']");
  if (!root) throw new Error(`Unable to find post content for ${sourceUrl}`);

  const { contentHtml, images } = extractContent(root, title, true);
  const pathname = new URL(sourceUrl).pathname.replace(/\/$/, "");
  const leadImage = images[0];
  const excerpt =
    excerptFrom(root, contentHtml) ||
    metaDescription ||
    (images.length ? "Photo from Wayne's workshop." : "Notes from Wayne's workshop.");

  return {
    slug: pathname,
    title,
    date: postDate(document, sourceUrl),
    excerpt,
    sourceUrl,
    contentHtml,
    images,
    image: leadImage?.src || null,
    imageAlt: leadImage?.alt || "",
  };
}
