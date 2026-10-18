import { describe, expect, it } from "vitest";
import { brandCollections, collections, getCollection, getProduct, products, toCard, type Kind } from "@/lib/products";

const byKind = (kind: Kind) => products.filter((p) => p.kind === kind);
const brandsOf = (kind: Kind) => [...new Set(byKind(kind).map((p) => p.brand))].sort();

describe("catalogue", () => {
  it("has every product category", () => {
    expect(byKind("racket")).toHaveLength(370);
    expect(byKind("shoe")).toHaveLength(350);
    expect(byKind("ball")).toHaveLength(65);
    expect(byKind("string")).toHaveLength(335);
    expect(byKind("bag")).toHaveLength(226);
  });

  it("carries the brands the shop sells", () => {
    expect(brandsOf("racket")).toEqual(["Babolat", "Dunlop", "Head", "Prince", "Wilson", "Yonex"]);
    expect(brandsOf("shoe")).toEqual(["Adidas", "Asics", "Nike", "On"]);
    expect(brandsOf("ball")).toEqual(["Dunlop", "Head", "Wilson"]);
    expect(brandsOf("bag")).toEqual(["Babolat", "Dunlop", "Head", "Prince", "Wilson", "Yonex"]);
    expect(brandsOf("string")).toEqual(["Babolat", "Dunlop", "Head", "Luxilon", "Prince", "Wilson", "Yonex"]);
  });

  it("gives every product a unique, URL-safe slug", () => {
    const slugs = products.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("gives every product a name, brand, spec and a positive price", () => {
    for (const p of products) {
      expect(p.name.trim(), p.slug).not.toBe("");
      expect(p.brand, p.slug).toBeTruthy();
      expect(p.spec, p.slug).toContain(p.brand!);
      expect(p.price, p.slug).toBeGreaterThan(0);
      expect(Number.isFinite(p.price), p.slug).toBe(true);
    }
  });

  it("never mentions a test drive, trial period or anything free", () => {
    for (const p of products) expect(`${p.description} ${p.spec}`).not.toMatch(/test.?drive|30.?day|trial|\bfree\b/i);
  });

  it("marks shoes with gender and court", () => {
    for (const s of byKind("shoe")) expect(["Men", "Women"]).toContain(s.gender);
    expect(getProduct("nike-men-s-zoom-vapor-12-hc-white-volt-energy")?.spec).toBe("Nike · Hard court");
  });

  it("counts balls in packs and cases", () => {
    expect(getProduct("dunlop-atp-4-ball-can")?.spec).toBe("Dunlop · 4 balls");
    expect(getProduct("wilson-roland-garros-all-court-4-ball-bi-pack")?.spec).toContain("8 balls");
    expect(getProduct("dunlop-atp-case-18-x-4-ball-cans")?.spec).toContain("72 balls");
  });

  it("describes bag capacity and string length", () => {
    expect(getProduct("wilson-super-tour-15-pack")?.spec).toBe("Wilson · Holds 15 rackets");
    expect(getProduct("babolat-rpm-blast-17-1-25-set")?.spec).toBe("Babolat · 17 / 1.25mm · Set");
    expect(getProduct("babolat-rpm-blast-17-1-25-reel-200m")?.description).toContain("about 16 rackets");
  });
});

describe("collections", () => {
  it("matches each category page to its products", () => {
    for (const [slug, kind] of [["rackets", "racket"], ["shoes", "shoe"], ["balls", "ball"], ["strings", "string"], ["bags", "bag"]] as const) {
      const c = getCollection(slug)!;
      expect(products.filter(c.match)).toEqual(byKind(kind));
    }
  });

  it("notes how many products each category has", () => {
    expect(getCollection("rackets")?.note).toBe("370 rackets from 6 brands");
    expect(getCollection("shoes")?.note).toBe("350 shoes from 4 brands");
  });

  it("has a page for every brand", () => {
    expect(brandCollections.map((c) => c.slug).sort()).toEqual(
      ["adidas", "asics", "babolat", "dunlop", "head", "luxilon", "nike", "on", "prince", "wilson", "yonex"],
    );
    const wilson = getCollection("wilson")!;
    expect(products.filter(wilson.match).every((p) => p.brand === "Wilson")).toBe(true);
  });

  it("lists the main navigation in order", () => {
    expect(collections.map((c) => c.name)).toEqual(["Rackets", "Shoes", "Balls", "Strings", "Bags", "Sale"]);
  });

  it("returns nothing for unknown slugs", () => {
    expect(getProduct("no-such-racket")).toBeUndefined();
    expect(getCollection("no-such-page")).toBeUndefined();
  });
});

describe("toCard", () => {
  it("drops the fields product cards don't need", () => {
    const card = toCard(getProduct("wilson-defyer-100")!);
    expect(card).not.toHaveProperty("description");
    expect(card).not.toHaveProperty("specs");
    expect(card).not.toHaveProperty("line");
    expect(card).toMatchObject({ slug: "wilson-defyer-100", name: "Defyer 100", price: 280, kind: "racket" });
  });
});
