import { describe, expect, it } from "vitest";
import { search as searchIn } from "@/lib/search";

const search = (q: string) => searchIn(q, "en");

const names = (q: string) => search(q).map((p) => `${p.brand} ${p.name}`);

describe("search", () => {
  it("returns nothing for an empty query", () => {
    expect(search("")).toEqual([]);
    expect(search("   ")).toEqual([]);
  });

  it("returns nothing when no product matches", () => {
    expect(search("xyzzy")).toEqual([]);
  });

  it("finds a model across categories, best name matches first", () => {
    const results = search("pro staff");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].name).toMatch(/^Pro Staff/);
    expect(results.every((p) => /pro staff/i.test(p.name))).toBe(true);
    expect(new Set(results.map((p) => p.kind))).toEqual(new Set(["racket", "bag"]));
  });

  it("requires every word to match", () => {
    const results = search("men vapor clay");
    expect(results.length).toBeGreaterThan(0);
    for (const p of results) {
      expect(p.gender).toBe("Men");
      expect(p.name).toMatch(/Vapor/);
      expect(p.spec).toContain("Clay");
    }
  });

  it("matches the start of words, so partial typing works", () => {
    expect(names("vap")).toEqual(names("vapor"));
  });

  it("ignores case, accents and apostrophes", () => {
    expect(names("MEN'S VAPOR")).toEqual(names("mens vapor"));
    expect(names("Lúxilon")).toEqual(names("luxilon"));
  });

  it("does not mix women's products into a men's search", () => {
    const results = search("men shoes");
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((p) => p.gender === "Men")).toBe(true);
  });

  it("understands category synonyms", () => {
    const racquets = search("racquet yonex");
    expect(racquets.length).toBeGreaterThan(0);
    expect(racquets.every((p) => p.kind === "racket" && p.brand === "Yonex")).toBe(true);
    expect(search("sneakers").every((p) => p.kind === "shoe")).toBe(true);
  });

  it("matches gauges and string families", () => {
    const results = search("rpm blast 17");
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((p) => p.name.startsWith("RPM Blast") && p.spec.includes("17 /"))).toBe(true);
  });
});
