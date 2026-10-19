import type { NextRequest } from "next/server";
import { isLang } from "@/lib/i18n";
import { search } from "@/lib/search";

export type Suggestion = { slug: string; name: string; brand?: string; kind: string; price: number };

/** Top matches for the header search box. `?lang=en` returns English product data (default Georgian). */
export function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  const lang = request.nextUrl.searchParams.get("lang") ?? undefined;
  const results = search(q, isLang(lang) ? lang : undefined);
  const suggestions: Suggestion[] = results.slice(0, 6).map(({ slug, name, brand, kind, price }) => ({ slug, name, brand, kind, price }));
  return Response.json({ total: results.length, suggestions });
}
