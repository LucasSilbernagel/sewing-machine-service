import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import posts from "../../src/data/posts.json";

const corePages = [
  ["home", "index.html"],
  ["legacy home alias", "home/index.html"],
  ["not found", "404.html"],
  ["services", "services/index.html"],
  ["drop-off", "drop-off/index.html"],
  ["scissor sharpening", "scissors-sharpening/index.html"],
  ["lessons", "lessons/index.html"],
  ["contact", "contact/index.html"],
  ["about", "about/index.html"],
  ["testimonials", "testimonials/index.html"],
  ["machine recommendations", "machinerecommendations/index.html"],
  ["what to bring", "what-you-should-bring/index.html"],
  ["Oliver drop-off", "waynes-sewing-machine-repair/index.html"],
  ["Grand Forks drop-off", "cabas-quilting-cottage/index.html"],
  ["workshop archive", "blog/index.html"],
];

const workshopPages = posts.map((post) => [post.title, `${post.slug.slice(1)}/index.html`]);
const pages = [...corePages, ...workshopPages];

describe("rendered site accessibility", () => {
  it.each(pages)("%s has no axe violations", async (_name, path) => {
    const html = await readFile(resolve("dist", path), "utf8");
    document.open();
    document.write(html);
    document.close();

    const results = await axe(document.documentElement);
    expect(
      results.violations.map((violation) => ({
        id: violation.id,
        targets: violation.nodes.map((node) => node.target),
      })),
    ).toEqual([]);
  });
});
