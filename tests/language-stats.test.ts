import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repositoryRoot = fileURLToPath(new URL("../", import.meta.url));

function linguistVendored(path: string) {
  return execFileSync("git", ["check-attr", "linguist-vendored", "--", path], {
    cwd: repositoryRoot,
    encoding: "utf8",
  }).trim();
}

describe("GitHub language statistics", () => {
  it.each([".agents/skills/bmad/scripts/setup.py", "_bmad/scripts/config_utils.py"])(
    "marks bundled BMAD tooling as vendored: %s",
    (path) => {
      expect(linguistVendored(path)).toBe(`${path}: linguist-vendored: set`);
    },
  );

  it("keeps Astro application source in the statistics", () => {
    const path = "src/pages/index.astro";
    expect(linguistVendored(path)).toBe(`${path}: linguist-vendored: unspecified`);
  });
});
