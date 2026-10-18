import { describe, expect, it } from "vitest";
import { eur } from "@/lib/format";

describe("eur", () => {
  it("shows whole euros without decimals", () => {
    expect(eur(280)).toBe("€280");
    expect(eur(0)).toBe("€0");
  });

  it("shows cents with two decimals", () => {
    expect(eur(12.99)).toBe("€12.99");
    expect(eur(5.9)).toBe("€5.90");
  });

  it("groups thousands", () => {
    expect(eur(1234.5)).toBe("€1,234.50");
  });
});
