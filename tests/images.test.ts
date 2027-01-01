import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { pruneUnreferencedImages } from "../scripts/lib/images.mjs";

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe("image migration cleanup", () => {
  it("removes stale downloads while preserving every referenced image", async () => {
    const directory = await mkdtemp(join(tmpdir(), "wayne-images-"));
    temporaryDirectories.push(directory);
    const pages = join(directory, "images", "pages");
    const blog = join(directory, "images", "blog", "nested");
    await mkdir(pages, { recursive: true });
    await mkdir(blog, { recursive: true });
    await Promise.all([
      writeFile(join(pages, "keep.webp"), "keep"),
      writeFile(join(pages, "stale.jpg"), "stale"),
      writeFile(join(blog, "keep.webp"), "keep"),
      writeFile(join(blog, "stale.webp"), "stale"),
    ]);

    const removed = await pruneUnreferencedImages(directory, [
      "/images/pages/keep.webp",
      "/images/blog/nested/keep.webp",
    ]);

    expect(removed).toBe(2);
    await expect(readFile(join(pages, "keep.webp"), "utf8")).resolves.toBe("keep");
    await expect(readFile(join(blog, "keep.webp"), "utf8")).resolves.toBe("keep");
    await expect(readFile(join(pages, "stale.jpg"), "utf8")).rejects.toThrow();
    await expect(readFile(join(blog, "stale.webp"), "utf8")).rejects.toThrow();
  });
});
