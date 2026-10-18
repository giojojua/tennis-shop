import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/search/route";

const get = (q: string) => (GET(new NextRequest(`http://localhost/api/search?q=${encodeURIComponent(q)}`))).json();

describe("GET /api/search", () => {
  it("returns the total and at most 6 suggestions", async () => {
    const body = await get("wilson");
    expect(body.total).toBeGreaterThan(6);
    expect(body.suggestions).toHaveLength(6);
    expect(Object.keys(body.suggestions[0]).sort()).toEqual(["brand", "kind", "name", "price", "slug"]);
  });

  it("returns an empty result for no match or no query", async () => {
    expect(await get("xyzzy")).toEqual({ total: 0, suggestions: [] });
    expect(await GET(new NextRequest("http://localhost/api/search")).json()).toEqual({ total: 0, suggestions: [] });
  });
});
