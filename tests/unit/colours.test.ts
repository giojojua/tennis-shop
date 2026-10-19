import { describe, expect, it } from "vitest";
import { swatch, trailingColour } from "@/lib/colours";

describe("swatch", () => {
  it("turns brand colour names into one or two swatch colours", () => {
    expect(swatch("White/Volt Energy")).toEqual(["#ffffff", "#d8f028"]);
    expect(swatch("Lucid Ray Blue")).toEqual(["#3d8be8"]);
    expect(swatch("Black/White/Red")).toHaveLength(2);
  });

  it("falls back to grey for unknown names", () => {
    expect(swatch("Moonbeam")).toEqual(["#9a9da0"]);
  });
});

describe("trailingColour", () => {
  it("splits a colour off the end of a name", () => {
    expect(trailingColour("Team 6 Pack Navy")).toEqual({ base: "Team 6 Pack", colour: "Navy" });
    expect(trailingColour("ALU Power 16L 1.25 Reel 200m Ocean Blue")).toEqual({ base: "ALU Power 16L 1.25 Reel 200m", colour: "Ocean Blue" });
  });

  it("leaves names without a colour alone", () => {
    expect(trailingColour("RF Tournament 15 Pack")).toBeUndefined();
  });
});
