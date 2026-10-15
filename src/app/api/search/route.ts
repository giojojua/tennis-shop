import type { NextRequest } from "next/server";
import { search } from "@/lib/search";

export type Suggestion = { slug: string; name: string; brand?: string; kind: string; price: number };

/** Top matches for the header search box. */
export function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  const results = search(q);
  const suggestions: Suggestion[] = results.slice(0, 6).map(({ slug, name, brand, kind, price }) => ({ slug, name, brand, kind, price }));
  return Response.json({ total: results.length, suggestions });
}
