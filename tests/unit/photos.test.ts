import { existsSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import photos from "@/data/photos.json";
import { catalogue } from "@/lib/products";

const { products } = catalogue("en");

const manifest: Record<string, { images: string[]; from: string[]; source: string }> = photos;

describe("product photos", () => {
  it("serves every photo from the site's own storage", () => {
    for (const p of products) {
      for (const src of p.images) expect(src).toMatch(new RegExp(`^/products/${p.slug}(-\\d+)?\\.webp$`));
    }
  });

  it("has a WebP file for every photo in the manifest", () => {
    for (const [id, photo] of Object.entries(manifest)) {
      expect(photo.images.length).toBeGreaterThan(0);
      expect(photo.images.length).toBeLessThanOrEqual(photo.from.length);
      photo.images.forEach((src, i) => {
        expect(src).toBe(i === 0 ? `/products/${id}.webp` : `/products/${id}-${i + 1}.webp`);
        expect(existsSync(`public${src}`), src).toBe(true);
        expect(statSync(`public${src}`).size).toBeGreaterThan(1000);
      });
    }
  });

  it("gives each product all of its photos, the first one on cards", () => {
    for (const p of products) {
      expect(p.images).toEqual(manifest[p.slug]?.images ?? []);
      expect(p.image).toBe(p.images[0]);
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
