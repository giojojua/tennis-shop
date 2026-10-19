// Downloads every photo in scripts/photos/sources.json into public/products/
// (<id>.webp, <id>-2.webp, …; max 1200px, enough to zoom, white background) and
// writes src/data/photos.json for the site.
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import sharp from "sharp";
import { get, path, readJson, writeJson } from "./lib.mjs";

const SIZE = 1200; // px, longest side
const sources = readJson("scripts/photos/sources.json", {});
const old = readJson("src/data/photos.json", {});
const manifest = {};
mkdirSync(path("public/products/"), { recursive: true });

const fileName = (id, i) => (i === 0 ? `${id}.webp` : `${id}-${i + 1}.webp`);
const same = (a = [], b = []) => a.length === b.length && a.every((x, i) => x === b[i]);

let added = 0;
const failed = [];
for (const [id, s] of Object.entries(sources)) {
  const files = s.urls.map((_, i) => fileName(id, i));
  if (old[id]?.size === SIZE && same(old[id].from, s.urls) && files.every((f) => existsSync(path(`public/products/${f}`)))) {
    manifest[id] = old[id]; // already downloaded
    continue;
  }
  try {
    for (const [i, url] of s.urls.entries()) {
      const original = await get(url, { as: "buffer" });
      await sharp(original)
        .flatten({ background: "#ffffff" })
        .resize(SIZE, SIZE, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 72, effort: 6 })
        .toFile(path(`public/products/${files[i]}`).pathname);
    }
    manifest[id] = { images: files.map((f) => `/products/${f}`), from: s.urls, source: s.source, size: SIZE };
    added++;
  } catch (e) {
    failed.push(`${id}: ${e.message}`);
    if (old[id]) manifest[id] = old[id]; // keep what we had
  }
}

// Remove photo files no product uses any more
const keep = new Set(Object.values(manifest).flatMap((m) => m.images.map((src) => src.replace("/products/", ""))));
for (const f of readdirSync(path("public/products/"))) if (f.endsWith(".webp") && !keep.has(f)) rmSync(path(`public/products/${f}`));

writeJson("src/data/photos.json", Object.fromEntries(Object.entries(manifest).sort()));
console.log(`downloaded ${added}, total ${Object.keys(manifest).length}, failed ${failed.length}`);
if (failed.length) console.log(failed.join("\n"));
