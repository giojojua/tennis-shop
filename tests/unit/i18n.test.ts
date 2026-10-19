import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/search/route";
import { defaultLang, dict, href, isLang, langs, switchLang } from "@/lib/i18n";
import { catalogue, getCollection, getProduct } from "@/lib/products";
import { search } from "@/lib/search";

describe("languages", () => {
  it("has Georgian first and as the default", () => {
    expect(langs).toEqual(["ka", "en"]);
    expect(defaultLang).toBe("ka");
    expect(isLang("ka") && isLang("en")).toBe(true);
    expect(isLang("de")).toBe(false);
  });

  it("builds paths in a language and switches between them", () => {
    expect(href("ka")).toBe("/ka");
    expect(href("en", "/shop/rackets")).toBe("/en/shop/rackets");
    expect(switchLang("/ka/product/wilson-blade-98-16x19-v10", "en")).toBe("/en/product/wilson-blade-98-16x19-v10");
    expect(switchLang("/en", "ka")).toBe("/ka");
  });

  it("translates every text: no Georgian entry is left in English", () => {
    const flat = (o: unknown, path = ""): [string, string][] =>
      typeof o === "string" ? [[path, o]] : typeof o === "function" ? [[path, String((o as (...a: unknown[]) => string)(1, 2, 3))]] :
      Array.isArray(o) || (o && typeof o === "object") ? Object.entries(o as object).flatMap(([k, v]) => flat(v, `${path}.${k}`)) : [];
    const en = new Map(flat(dict.en));
    const ka = flat(dict.ka);
    expect(ka.map(([k]) => k).sort()).toEqual([...en.keys()].sort());
    const untranslated = ka.filter(([k, v]) => v === en.get(k) && /[a-z]{3}/i.test(v) && !k.endsWith("langShort"));
    expect(untranslated).toEqual([]);
    for (const [k, v] of ka) if (!/(langName|langShort|switchTo)$/.test(k)) expect(v, k).toMatch(/[ა-ჿ]|^[^a-z]*$/i);
  });
});

describe("Georgian catalogue", () => {
  it("names the categories in Georgian", () => {
    expect(catalogue("ka").collections.map((c) => c.name)).toEqual(["ჩოგნები", "ფეხსაცმელი", "ბურთები", "სიმები", "ჩანთები", "ფასდაკლება"]);
    expect(getCollection("rackets", "ka")!.note).toBe("370 ჩოგანი 6 ბრენდისგან");
    expect(getCollection("rackets", "en")!.note).toBe("370 rackets from 6 brands");
  });

  it("keeps product names, translates what we write about them", () => {
    const ka = getProduct("nike-men-s-zoom-vapor-12-hc-magnolia", "ka")!;
    const en = getProduct("nike-men-s-zoom-vapor-12-hc-magnolia", "en")!;
    expect(ka.name).toBe(en.name);
    expect(ka.price).toBe(en.price);
    expect(ka.spec).toBe("Nike · მყარი კორტი");
    expect(ka.description).toContain("მამაკაცებისთვის");
    expect(ka.specs).toMatchObject({ ბრენდი: "Nike", ვისთვის: "მამაკაცი", ფერი: "Magnolia" });
    expect(ka.colours!.map((c) => c.slug)).toEqual(en.colours!.map((c) => c.slug));
  });

  it("has the same products in both languages", () => {
    expect(catalogue("ka").products.map((p) => p.slug)).toEqual(catalogue("en").products.map((p) => p.slug));
  });
});

describe("search in both languages", () => {
  it("finds products by Georgian words and returns the page's language", () => {
    const results = search("ჩოგნები wilson", "ka");
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((p) => p.kind === "racket" && p.brand === "Wilson")).toBe(true);
    expect(results[0].description).toMatch(/[ა-ჿ]/);
    expect(search("racquet wilson", "ka").map((p) => p.slug)).toEqual(results.map((p) => p.slug));
  });

  it("the suggestions API answers in Georgian by default and English with ?lang=en", async () => {
    const ka = await GET(new NextRequest(`http://localhost/api/search?q=${encodeURIComponent("ბურთი dunlop")}`)).json();
    const en = await GET(new NextRequest("http://localhost/api/search?lang=en&q=ball%20dunlop")).json();
    expect(ka.total).toBeGreaterThan(0);
    for (const body of [ka, en]) {
      expect(body.total).toBeGreaterThan(0);
      for (const s of body.suggestions) expect(s).toMatchObject({ kind: "ball", brand: "Dunlop" });
    }
  });
});
