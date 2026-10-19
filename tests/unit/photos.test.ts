import { existsSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import photos from "@/data/photos.json";
import { products } from "@/lib/products";

const manifest: Record<string, { src: string; from: string; source: string }> = photos;

describe("product photos", () => {
  it("serves every photo from the site's own storage", () => {
    for (const p of products.filter((p) => p.image)) {
      expect(p.image).toBe(`/products/${p.slug}.webp`);
    }
  });

  it("has a WebP file for every photo in the manifest", () => {
    for (const [id, photo] of Object.entries(manifest)) {
      expect(photo.src).toBe(`/products/${id}.webp`);
      const file = `public${photo.src}`;
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size).toBeGreaterThan(1000);
    }
  });

  it("only lists photos for products in the catalogue", () => {
    const slugs = new Set(products.map((p) => p.slug));
    for (const id of Object.keys(manifest)) expect(slugs.has(id), id).toBe(true);
  });

  it("marks products with a photo as photo cards and the rest by brand colour", () => {
    for (const p of products) expect(p.tone === "photo").toBe(Boolean(p.image));
  });
});
