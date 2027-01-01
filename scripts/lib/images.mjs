import { readdir, rm } from "node:fs/promises";
import { resolve } from "node:path";

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const path = resolve(directory, entry.name);
      return entry.isDirectory() ? filesUnder(path) : [path];
    }),
  );
  return files.flat();
}

export async function pruneUnreferencedImages(publicDirectory, referencedPaths) {
  const imageRoot = resolve(publicDirectory, "images");
  let files;
  try {
    files = await filesUnder(imageRoot);
  } catch (error) {
    if (error.code === "ENOENT") return 0;
    throw error;
  }

  const expected = new Set(referencedPaths.map((path) => resolve(publicDirectory, `.${path}`)));
  const staleFiles = files.filter((file) => !expected.has(file));
  await Promise.all(staleFiles.map((file) => rm(file, { force: true })));
  return staleFiles.length;
}
