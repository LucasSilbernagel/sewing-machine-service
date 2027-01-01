import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";

describe("accessibility", () => {
  it("should have no accessibility violations on a well-formed page", async () => {
    document.body.innerHTML = `
      <main>
        <h1>Sewing Machine Service</h1>
        <nav aria-label="Main navigation">
          <ul>
            <li><a href="/services">Services</a></li>
            <li><a href="/about">About</a></li>
            <li><a href="/contact">Contact</a></li>
          </ul>
        </nav>
        <section aria-labelledby="services-heading">
          <h2 id="services-heading">Our Services</h2>
          <ul>
            <li>Repair</li>
            <li>Maintenance</li>
            <li>Tuning</li>
          </ul>
        </section>
      </main>
    `;

    const results = await axe(document.body);
    expect(results.violations).toHaveLength(0);
  });

  it("should detect missing alt text on images", async () => {
    document.body.innerHTML = `
      <main>
        <h1>Test Page</h1>
        <img src="test.jpg" />
      </main>
    `;

    const results = await axe(document.body);
    expect(results.violations.length).toBeGreaterThan(0);
    const altViolation = results.violations.find((v) => v.id === "image-alt");
    expect(altViolation).toBeDefined();
  });

  it("should detect missing form labels", async () => {
    document.body.innerHTML = `
      <main>
        <h1>Contact Form</h1>
        <form>
          <input type="text" name="email" />
          <button type="submit">Submit</button>
        </form>
      </main>
    `;

    const results = await axe(document.body);
    const labelViolation = results.violations.find((v) => v.id === "label");
    expect(labelViolation).toBeDefined();
  });

  it("should detect links without accessible names", async () => {
    document.body.innerHTML = `
      <main>
        <h1>Test Page</h1>
        <a href="/click-here"></a>
      </main>
    `;

    const results = await axe(document.body);
    const linkViolation = results.violations.find((v) => v.id === "link-name");
    expect(linkViolation).toBeDefined();
  });

  it("should detect skipped heading levels", async () => {
    document.body.innerHTML = `
      <main>
        <h1>Main Title</h1>
        <h4>Skipped from h1 to h4</h4>
      </main>
    `;

    const results = await axe(document.body);
    const headingViolation = results.violations.find((v) => v.id === "heading-order");
    expect(headingViolation).toBeDefined();
  });

  it("should pass with proper heading hierarchy and labels", async () => {
    document.title = "Test Page";
    document.body.innerHTML = `
      <main>
        <h1>Main Title</h1>
        <section>
          <h2>Section Title</h2>
          <form>
            <label for="email">Email</label>
            <input type="email" id="email" name="email" />
            <button type="submit">Submit</button>
          </form>
        </section>
      </main>
    `;

    const results = await axe(document.body);
    expect(results.violations).toHaveLength(0);
  });
});
