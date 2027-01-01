import { describe, expect, it } from "vitest";
import {
  extractContentUrls,
  parseBlogPost,
  parseCorePage,
  sanitizeHtml,
} from "../scripts/lib/scraper.mjs";

describe("sitemap extraction", () => {
  it("keeps core pages and posts while excluding archives and normalizing HTTPS", () => {
    const xml = `<?xml version="1.0"?>
      <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        <url><loc>http://sewingmachineservicebywayne.com/about</loc></url>
        <url><loc>http://sewingmachineservicebywayne.com/blog</loc></url>
        <url><loc>http://sewingmachineservicebywayne.com/blog/2021/12/2/presser-foot-would-not-lift</loc></url>
        <url><loc>http://sewingmachineservicebywayne.com/blog/tag/bernina</loc></url>
        <url><loc>http://sewingmachineservicebywayne.com/blog/category/repairs</loc></url>
      </urlset>`;

    expect(extractContentUrls(xml)).toEqual([
      "https://sewingmachineservicebywayne.com/about",
      "https://sewingmachineservicebywayne.com/blog/2021/12/2/presser-foot-would-not-lift",
    ]);
  });
});

describe("HTML sanitizing", () => {
  it("removes active content and unsafe attributes but preserves readable content", () => {
    const result = sanitizeHtml(
      '<p onclick="steal()">Hello <strong>Wayne</strong><script>alert(1)</script></p><a href="javascript:alert(1)" title="unsafe">Call</a><img src="https://images.squarespace-cdn.com/photo.jpg" onerror="steal()" alt="Bench">',
    );

    expect(result).toContain("Hello <strong>Wayne</strong>");
    expect(result).toContain(">Call</a>");
    expect(result).toContain('alt="Bench"');
    expect(result).not.toMatch(/script|onclick|onerror|javascript:|title=/i);
  });
});

describe("core page parsing", () => {
  it("extracts only main content and gives images accessible fallback text", () => {
    const html = `<!doctype html><html><head>
      <title>About — Sewing Machine Service by Wayne</title>
      <meta name="description" content="About Wayne">
      </head><body><nav>Navigation must not leak</nav>
      <div data-content-field="main-content">
        <div class="sqs-block"><div class="sqs-html-content"><p>Wayne has <strong>35 years</strong> of experience.</p><script>tracking()</script></div></div>
        <div class="sqs-block image-block"><img src="https://images.squarespace-cdn.com/workbench.jpg" alt=""><div class="image-caption">Wayne at the workbench</div></div>
        <form><input aria-label="Name"></form>
      </div></body></html>`;

    const page = parseCorePage(html, "http://sewingmachineservicebywayne.com/about");

    expect(page.slug).toBe("about");
    expect(page.title).toBe("About");
    expect(page.description).toBe("About Wayne");
    expect(page.sourceUrl).toBe("https://sewingmachineservicebywayne.com/about");
    expect(page.contentHtml).toContain("Wayne has <strong>35 years</strong> of experience.");
    expect(page.contentHtml).not.toMatch(/Navigation|tracking|<form/);
    expect(page.images).toEqual([
      {
        src: "https://images.squarespace-cdn.com/workbench.jpg",
        alt: "Wayne at the workbench",
        caption: "Wayne at the workbench",
      },
    ]);
  });
});

describe("blog post parsing", () => {
  it("extracts dated post metadata, readable content, and the lead image", () => {
    const html = `<!doctype html><html><head><title>Presser foot would not lift</title></head><body>
      <div data-content-field="main-content"><article>
        <h1 class="post-title">Presser foot would not lift</h1>
        <div class="entry-content">
          <div class="sqs-block"><div class="sqs-html-content"><p>The thread wrapped around a take-up link.</p></div></div>
          <div class="sqs-block image-block"><img src="https://images.squarespace-cdn.com/repair.jpg" alt=""><div class="image-caption"></div></div>
        </div>
        <div class="details">Posted on December 2, 2021</div>
      </article></div>
    </body></html>`;
    const url =
      "https://sewingmachineservicebywayne.com/blog/2021/12/2/presser-foot-would-not-lift";

    const post = parseBlogPost(html, url);

    expect(post).toMatchObject({
      slug: "/blog/2021/12/2/presser-foot-would-not-lift",
      title: "Presser foot would not lift",
      date: "2021-12-02",
      excerpt: "The thread wrapped around a take-up link.",
      image: "https://images.squarespace-cdn.com/repair.jpg",
      imageAlt: "Presser foot would not lift — workshop photo",
      sourceUrl: url,
    });
    expect(post.contentHtml).toContain("The thread wrapped around a take-up link.");
    expect(post.contentHtml).toContain("workshop photo");
  });
});

describe("legacy content fallbacks", () => {
  it("preserves quote blocks on core pages", () => {
    const html = `<html><head><title>Testimonials</title></head><body><div data-content-field="main-content">
      <div class="sqs-block quote-block"><blockquote>Hi Wayne. My machine runs beautifully.<br> Joy Mancinelli</blockquote></div>
    </div></body></html>`;
    const page = parseCorePage(html, "https://sewingmachineservicebywayne.com/testimonials");
    expect(page.contentHtml).toContain("<blockquote>");
    expect(page.contentHtml).toContain("Joy Mancinelli");
  });

  it("uses description metadata when an old post has no title", () => {
    const html = `<html><head><meta property="og:description" content="Bernina 210 sewing machine motor pulley."></head><body>
      <h1 class="post-title"></h1><div class="entry-content"><div class="sqs-block"><div class="sqs-html-content"><p>Bernina 210 sewing machine motor pulley. Very stiff to turn.</p></div></div></div>
    </body></html>`;
    const post = parseBlogPost(
      html,
      "https://sewingmachineservicebywayne.com/blog/2015/2/1/nv0mf5cdiw4brwe6u3x6ckg9gk1d63",
    );
    expect(post.title).toBe("Bernina 210 sewing machine motor pulley");
  });

  it("provides an honest excerpt for a photo-only post", () => {
    const html = `<html><head><title>Broken feed dog</title></head><body>
      <h1 class="post-title">Broken feed dog</h1><div class="entry-content"><div class="sqs-block image-block"><img src="https://images.squarespace-cdn.com/feed-dog.jpg" alt=""></div></div>
    </body></html>`;
    const post = parseBlogPost(
      html,
      "https://sewingmachineservicebywayne.com/blog/2013/2/3/broken-feed-dog",
    );
    expect(post.excerpt).toBe("Photo from Wayne's workshop.");
  });
});
