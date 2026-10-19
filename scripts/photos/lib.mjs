// Shared helpers for the product-photo pipeline (runs in GitHub Actions, which can reach brand sites).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

export const ROOT = new URL("../../", import.meta.url);
export const path = (p) => new URL(p, ROOT);

export const readJson = (p, fallback) => (existsSync(path(p)) ? JSON.parse(readFileSync(path(p), "utf8")) : fallback);
export const writeJson = (p, data) => {
  mkdirSync(new URL(".", path(p)), { recursive: true });
  writeFileSync(path(p), JSON.stringify(data, null, 1) + "\n");
};

/** Every product in the catalogue, flattened: { id, brand, kind, name }. */
export function catalogue() {
  const kinds = { rackets: "racket", shoes: "shoe", balls: "ball", bags: "bag", strings: "string" };
  return Object.entries(kinds).flatMap(([file, kind]) =>
    readJson(`src/data/${file}.json`)[file].map((p) => ({ id: p.id, brand: p.brand, kind, name: p.name, raw: p })),
  );
}

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36";

export async function get(url, { as = "json", tries = 3 } = {}) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { "user-agent": UA, referer: new URL(url).origin + "/", accept: as === "json" ? "application/json" : "image/avif,image/webp,image/png,image/*,*/*" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return as === "json" ? await res.json() : as === "text" ? await res.text() : Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (i >= tries) throw new Error(`${url}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
}

/** Lowercase words and numbers: "Blade 98 16x19 v10" → ["blade","98","16x19","v10"]. */
export const words = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ'’]/g, "")
    .replace(/(\d)mm\b/g, "$1")
    .split(/[^a-z0-9.+]+/)
    .map((w) => w.replace(/^\.+|\.+$/g, ""))
    .filter(Boolean);
