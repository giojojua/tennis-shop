import { describe, expect, it } from "vitest";
import { catalogue, getCollection as collectionIn, getProduct as productIn, toCard, type Kind } from "@/lib/products";

// These tests read the English catalogue; tests/unit/i18n.test.ts covers Georgian.
const { products, collections, brandCollections } = catalogue("en");
const getProduct = (slug: string) => productIn(slug, "en");
const getCollection = (slug: string) => collectionIn(slug, "en");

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
    expect(card).toMatchObject({ slug: "wilson-defyer-100", name: "Defyer 100", price: 815, kind: "racket" });
  });
});

describe("colours", () => {
  it("groups each shoe model's colourways and points every option at a real product", () => {
    const shoe = getProduct("nike-men-s-zoom-vapor-12-hc-magnolia")!;
    expect(shoe.colour).toBe("Magnolia");
    expect(shoe.colours!.length).toBeGreaterThan(1);
    for (const o of shoe.colours!) {
      const p = getProduct(o.slug)!;
      expect(p.line).toBe(shoe.line);
      expect(p.gender).toBe(shoe.gender);
      expect(p.colours).toBe(shoe.colours);
      expect(o.name).toBe(p.colour);
      expect(o.image).toBe(p.image);
    }
  });

  it("groups bags that differ only by the colour at the end of the name", () => {
    const navy = getProduct("wilson-team-6-pack-navy")!;
    expect(navy.colours!.map((o) => o.name)).toEqual(["Navy", "Oatmilk"]);
    expect(getProduct("wilson-team-6-pack-oatmilk")!.colours).toBe(navy.colours);
  });

  it("gives every colour a swatch", () => {
    for (const p of products.filter((p) => p.colour)) {
      expect(p.swatch!.length).toBeGreaterThan(0);
      for (const c of p.swatch!) expect(c).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("doesn't offer a colour choice for single products", () => {
    expect(getProduct("wilson-blade-98-16x19-v10")!.colours).toBeUndefined();
  });

  it("keeps photo lists and colour options off product cards", () => {
    const card = toCard(getProduct("wilson-team-6-pack-navy")!);
    expect(card).not.toHaveProperty("images");
    expect(card).not.toHaveProperty("colours");
  });
});

describe("shoe sizes", () => {
  it("gives every shoe the EU sizes for its gender, and nothing else sizes", () => {
    for (const p of products) {
      if (p.kind !== "shoe") expect(p.sizes).toBeUndefined();
      else expect(p.sizes).toEqual(p.gender === "Women" ? ["36", "36.5", "37.5", "38", "38.5", "39", "40", "40.5", "41", "42"] : ["40", "40.5", "41", "42", "42.5", "43", "44", "44.5", "45", "46", "47"]);
    }
  });

  it("keeps sizes off product cards", () => {
    expect(toCard(getProduct("nike-men-s-zoom-vapor-12-hc-magnolia")!)).not.toHaveProperty("sizes");
  });
});
