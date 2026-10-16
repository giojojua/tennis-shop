import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductBrowser } from "@/components/ProductBrowser";
import { SearchBox } from "@/components/SearchBox";
import { collections, toCard } from "@/lib/products";
import { search } from "@/lib/search";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

const popular = ["Pro Staff", "RPM Blast", "Vapor", "Gel Resolution", "Pure Aero", "ALU Power", "Roland Garros", "Backpack"];

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <main className="container" style={{ paddingBlock: "clamp(16px, 3vw, 32px) clamp(48px, 8vw, 96px)", display: "flex", flexDirection: "column", gap: "clamp(16px, 3vw, 28px)" }}>
      <h1 className="display h1">Search</h1>
      <Suspense fallback={<SearchBox variant="page" />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const { q: raw } = await searchParams;
  const q = (typeof raw === "string" ? raw : "").trim();
  const results = search(q).map(toCard);

  return (
    <>
      <SearchBox key={q} variant="page" defaultValue={q} />

      {q && (
        <h2 className="display" style={{ fontSize: 28 }}>
          {results.length ? `Results for “${q}”` : `Nothing matches “${q}”`}
        </h2>
      )}

      {results.length > 0 ? (
        <ProductBrowser key={q} products={results} />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <p className="muted" style={{ margin: 0 }}>Try a brand, a model or a category:</p>
          <nav aria-label="Popular searches" style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {popular.map((term) => (
              <Link key={term} href={`/search?q=${encodeURIComponent(term)}`} className="chip">{term}</Link>
            ))}
            {collections.slice(0, 5).map((c) => (
              <Link key={c.slug} href={`/shop/${c.slug}`} className="chip">{c.name}</Link>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}
