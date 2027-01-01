import { describe, expect, it } from "vitest";
import pages from "../src/data/pages.json";
import posts from "../src/data/posts.json";

describe("migrated core pages", () => {
  it("contains every primary page from the original sitemap", () => {
    const slugs = pages.map((page) => page.slug);
    expect(slugs).toEqual(
      expect.arrayContaining([
        "home",
        "contact",
        "what-you-should-bring",
        "waynes-sewing-machine-repair",
        "lessons",
        "scissors-sharpening",
        "about",
        "testimonials",
        "machinerecommendations",
        "cabas-quilting-cottage",
      ]),
    );
  });

  it("stores safe content and local page images", () => {
    for (const page of pages) {
      expect(page.sourceUrl).toMatch(/^https:\/\/sewingmachineservicebywayne\.com\//);
      expect(page.contentHtml.length).toBeGreaterThan(0);
      expect(page.contentHtml).not.toMatch(/<script|<form|<iframe|javascript:/i);
      for (const image of page.images) {
        expect(image.src).toMatch(/^\/images\/pages\//);
        expect(image.alt.length).toBeGreaterThan(0);
      }
    }
  });
});

describe("migrated workshop posts", () => {
  it("preserves the substantial original archive", () => {
    expect(posts.length).toBeGreaterThanOrEqual(65);
    expect(posts.filter((post) => post.image).length).toBeGreaterThanOrEqual(50);
  });

  it("has unique routes, valid metadata, safe HTML, and local images", () => {
    const slugs = posts.map((post) => post.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    for (const post of posts) {
      expect(post.slug).toMatch(/^\/blog\//);
      expect(post.title.length).toBeGreaterThan(0);
      expect(post.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(post.excerpt.length).toBeGreaterThan(0);
      expect(post.sourceUrl).toBe(`https://sewingmachineservicebywayne.com${post.slug}`);
      expect(post.contentHtml).not.toMatch(/<script|<form|<iframe|javascript:/i);
      if (post.image) {
        expect(post.image).toMatch(/^\/images\/blog\//);
        expect(post.imageAlt.length).toBeGreaterThan(0);
      }
    }
  });
});
