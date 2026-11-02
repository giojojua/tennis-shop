import { describe, expect, it } from "vitest";
import { gel, SHIPPING_GEL } from "@/lib/format";
import { infoPage, infoSlugs, shoeSizes } from "@/lib/pages";

const text = (slug: (typeof infoSlugs)[number], lang: "ka" | "en") => JSON.stringify(infoPage(slug, lang));

describe("help and legal pages", () => {
  it("exist in both languages with the same layout", () => {
    for (const slug of infoSlugs) {
      const ka = infoPage(slug, "ka");
      const en = infoPage(slug, "en");
      expect(ka.blocks.map((b) => Object.keys(b)[0])).toEqual(en.blocks.map((b) => Object.keys(b)[0]));
      expect(ka.title).toMatch(/[ა-ჿ]/);
      expect(Boolean(ka.updated)).toBe(Boolean(en.updated));
    }
  });

  it("quote the real delivery charge", () => {
    expect(text("shipping", "en")).toContain(gel(SHIPPING_GEL, "en"));
    expect(text("shipping", "ka")).toContain(gel(SHIPPING_GEL, "ka"));
  });

  it("give the 14-day right to cancel an online order", () => {
    expect(text("shipping", "en")).toContain("within 14 days");
    expect(text("shipping", "ka")).toContain("14 დღის");
  });

  it("promise nothing free and no 30-day trial", () => {
    for (const slug of infoSlugs) expect(text(slug, "en")).not.toMatch(/\bfree\b|30.?day|test.?drive/i);
  });

  it("lists the shoe sizes the shop sells, in order", () => {
    for (const rows of Object.values(shoeSizes)) {
      const eu = rows.map((r) => Number(r[0]));
      expect([...eu].sort((a, b) => a - b)).toEqual(eu);
      for (const r of rows) expect(r).toHaveLength(4);
    }
  });
});
