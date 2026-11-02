import { describe, expect, it } from "vitest";
import { EUR_TO_GEL, gel, SHIPPING_GEL, toGel } from "@/lib/format";
import { getProduct } from "@/lib/products";
import racketData from "@/data/rackets.json";

const plain = (s: string) => s.replace(/\s/g, " "); // Intl uses no-break spaces

describe("lari", () => {
  it("converts the euro source prices at the set rate, to whole lari", () => {
    expect(EUR_TO_GEL).toBeGreaterThan(2.5);
    expect(toGel(280)).toBe(Math.round(280 * EUR_TO_GEL));
    expect(Number.isInteger(toGel(12.99))).toBe(true);
    const defyer = racketData.rackets.find((r) => r.id === "wilson-defyer-100")!;
    expect(getProduct("wilson-defyer-100", "en")!.price).toBe(toGel(defyer.price));
    expect(getProduct("wilson-defyer-100", "ka")!.price).toBe(toGel(defyer.price));
  });

  it("writes Georgian prices with the sign after: 815 ₾", () => {
    expect(plain(gel(815, "ka"))).toBe("815 ₾");
    expect(plain(gel(12345, "ka"))).toBe("12 345 ₾");
    expect(plain(gel(17.5, "ka"))).toBe("17,50 ₾");
  });

  it("writes English prices with the sign first: ₾815", () => {
    expect(gel(815, "en")).toBe("₾815");
    expect(gel(1630, "en")).toBe("₾1,630");
    expect(gel(17.5, "en")).toBe("₾17.50");
  });

  it("charges a flat delivery fee in lari", () => {
    expect(SHIPPING_GEL).toBe(17);
  });
});
