// Downloads every photo in scripts/photos/sources.json into public/products/<id>.webp
// (max 900px, white background) and writes src/data/photos.json for the site.
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import sharp from "sharp";
import { get, path, readJson, writeJson } from "./lib.mjs";

const sources = readJson("scripts/photos/sources.json", {});
const manifest = readJson("src/data/photos.json", {});
mkdirSync(path("public/products/"), { recursive: true });

let added = 0;
const failed = [];
for (const [id, s] of Object.entries(sources)) {
  const file = `public/products/${id}.webp`;
  if (manifest[id]?.from === s.url && existsSync(path(file))) continue; // already downloaded
  try {
    const original = await get(s.url, { as: "buffer" });
    await sharp(original)
      .flatten({ background: "#ffffff" })
      .resize(900, 900, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(path(file).pathname);
    manifest[id] = { src: `/products/${id}.webp`, from: s.url, source: s.source };
    added++;
  } catch (e) {
    failed.push(`${id}: ${e.message}`);
  }
}

// Remove photos for products that no longer have a source
for (const f of readdirSync(path("public/products/"))) {
  const id = f.replace(/\.webp$/, "");
  if (f.endsWith(".webp") && !sources[id]) {
    rmSync(path(`public/products/${f}`));
    delete manifest[id];
  }
}
for (const id of Object.keys(manifest)) if (!sources[id]) delete manifest[id];

writeJson("src/data/photos.json", Object.fromEntries(Object.entries(manifest).sort()));
console.log(`downloaded ${added}, total ${Object.keys(manifest).length}, failed ${failed.length}`);
if (failed.length) console.log(failed.join("\n"));
