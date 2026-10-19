// Downloads every photo in scripts/photos/sources.json into public/products/
// (<id>.webp, <id>-2.webp, …; max 1200px, enough to zoom, white background) and
// writes src/data/photos.json for the site.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { get, path, readJson, writeJson } from "./lib.mjs";

const SIZE = 1200; // px, longest side
const FORMAT = `${SIZE}px-q72-unique`; // change to download everything again
const sources = readJson("scripts/photos/sources.json", {});
const old = readJson("src/data/photos.json", {});
const manifest = {};
mkdirSync(path("public/products/"), { recursive: true });

const fileName = (id, i) => (i === 0 ? `${id}.webp` : `${id}-${i + 1}.webp`);
const same = (a = [], b = []) => a.length === b.length && a.every((x, i) => x === b[i]);

let added = 0;
const failed = [];
for (const [id, s] of Object.entries(sources)) {
  if (old[id]?.format === FORMAT && same(old[id].from, s.urls) && old[id].images.every((src) => existsSync(path(`public${src}`)))) {
    manifest[id] = old[id]; // already downloaded
    continue;
  }
  try {
    const images = [];
    const seen = new Set();
    for (const url of s.urls) {
      const original = await get(url, { as: "buffer" });
      const webp = await sharp(original)
        .flatten({ background: "#ffffff" })
        .resize(SIZE, SIZE, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 72, effort: 6 })
        .toBuffer();
      const hash = createHash("sha1").update(webp).digest("hex");
      if (seen.has(hash)) continue; // brands often repeat the main photo
      seen.add(hash);
      const file = fileName(id, images.length);
      writeFileSync(path(`public/products/${file}`), webp);
      images.push(`/products/${file}`);
    }
    manifest[id] = { images, from: s.urls, source: s.source, format: FORMAT };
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
