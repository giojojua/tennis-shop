// Turns the hand-checked matches in scripts/photos/matches/ into photo URLs.
// Every match names the brand's own product (and colour when the brand sells
// several), so each photo shows the exact colourway we sell.
// Writes scripts/photos/sources.json and scripts/photos/REPORT.md. Runs offline.
import { readdirSync, writeFileSync } from "node:fs";
import { catalogue, path, readJson, writeJson } from "./lib.mjs";

const SITES = { wilson: "wilson.com" };
const MAX = 6; // photos per product
const sources = {};
const problems = [];

for (const file of readdirSync(path("scripts/photos/matches/")).sort()) {
  const name = file.replace(/\.json$/, "");
  const matches = readJson(`scripts/photos/matches/${file}`);
  if (name === "legacy") {
    // Photos found before this pipeline, already checked: one photo each.
    for (const [id, m] of Object.entries(matches)) sources[id] = { urls: [m.url], source: m.source };
    continue;
  }
  const cache = readJson(`scripts/photos/cache/${name}.json`, []);
  for (const [id, m] of Object.entries(matches)) {
    const product = cache.find((p) => p.title === m.title);
    if (!product) {
      problems.push(`${id}: "${m.title}" is no longer on ${SITES[name]}`);
      continue;
    }
    const colourIndex = product.options.findIndex((o) => /colou?r/i.test(o));
    const colours = new Set(product.variants.map((v) => v.options[colourIndex]));
    let images = [];
    if (m.colour) {
      // Shopify lists each colour's photos together, starting with the one tagged with that colour.
      const variants = new Set(product.variants.filter((v) => v.options[colourIndex] === m.colour).map((v) => v.id));
      const start = product.images.findIndex((im) => im.variants.some((v) => variants.has(v)));
      if (start !== -1) {
        images = [product.images[start]];
        for (const im of product.images.slice(start + 1)) {
          if (im.variants.length && !im.variants.some((v) => variants.has(v))) break; // next colour starts
          images.push(im);
        }
      }
    } else if (colourIndex === -1 || colours.size === 1) {
      images = product.images;
    }
    if (!images.length) {
      problems.push(`${id}: no photo of the right colour on ${product.page}`);
      continue;
    }
    sources[id] = { urls: images.slice(0, MAX).map((im) => im.src), source: SITES[name], page: product.page };
  }
}
writeJson("scripts/photos/sources.json", Object.fromEntries(Object.entries(sources).sort()));

// Coverage report
const items = catalogue();
const rows = {};
for (const p of items) {
  const key = `${p.kind}s · ${p.brand}`;
  rows[key] ??= { total: 0, have: 0, missing: [] };
  rows[key].total++;
  if (sources[p.id]) rows[key].have++;
  else rows[key].missing.push(p.name);
}
const have = items.filter((p) => sources[p.id]).length;
writeFileSync(
  path("scripts/photos/REPORT.md"),
  [
    "# Product photos",
    "",
    `**${have} of ${items.length}** products have an official brand photo of the exact colourway we sell.`,
    "Products without one show the drawn illustration.",
    "",
    "| Category · brand | Photos |",
    "|---|---|",
    ...Object.entries(rows).sort().map(([k, r]) => `| ${k} | ${r.have} / ${r.total} |`),
    "",
    ...(problems.length ? ["## Problems", ...problems.map((p) => `- ${p}`), ""] : []),
    "## Still missing",
    "",
    ...Object.entries(rows)
      .sort()
      .filter(([, r]) => r.missing.length)
      .flatMap(([k, r]) => [`<details><summary>${k} (${r.missing.length})</summary>`, "", ...r.missing.map((n) => `- ${n}`), "", "</details>", ""]),
  ].join("\n"),
);
console.log(`${have}/${items.length} products have a photo`);
if (problems.length) console.log(problems.join("\n"));
