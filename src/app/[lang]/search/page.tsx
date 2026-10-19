import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductBrowser } from "@/components/ProductBrowser";
import { SearchBox } from "@/components/SearchBox";
import { dict, href, isLang, type Lang } from "@/lib/i18n";
import { catalogue, toCard } from "@/lib/products";
import { search } from "@/lib/search";

export async function generateMetadata({ params }: PageProps<"/[lang]/search">): Promise<Metadata> {
  const { lang } = await params;
  return { title: isLang(lang) ? dict[lang].meta.search : undefined, robots: { index: false } };
}

const popular = ["Pro Staff", "RPM Blast", "Vapor", "Gel Resolution", "Pure Aero", "ALU Power", "Roland Garros", "Backpack"];

export default async function SearchPage({ params, searchParams }: PageProps<"/[lang]/search">) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "ka";
  return (
    <main className="container" style={{ paddingBlock: "clamp(16px, 3vw, 32px) clamp(48px, 8vw, 96px)", display: "flex", flexDirection: "column", gap: "clamp(16px, 3vw, 28px)" }}>
      <h1 className="display h1">{dict[lang].search.title}</h1>
      <Suspense fallback={<SearchBox variant="page" />}>
        <Results lang={lang} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Results({ lang, searchParams }: { lang: Lang } & Pick<PageProps<"/[lang]/search">, "searchParams">) {
  const t = dict[lang].search;
  const { q: raw } = await searchParams;
  const q = (typeof raw === "string" ? raw : "").trim();
  const results = search(q, lang).map(toCard);

  return (
    <>
      <SearchBox key={q} variant="page" defaultValue={q} />

      {q && (
        <h2 className="display" style={{ fontSize: 28 }}>
          {results.length ? t.results(q) : t.none(q)}
        </h2>
      )}

      {results.length > 0 ? (
        <ProductBrowser key={q} products={results} />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <p className="muted" style={{ margin: 0 }}>{t.try}</p>
          <nav aria-label={t.popular} style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {popular.map((term) => (
              <Link key={term} href={`${href(lang, "/search")}?q=${encodeURIComponent(term)}`} className="chip">{term}</Link>
            ))}
            {catalogue(lang).collections.slice(0, 5).map((c) => (
              <Link key={c.slug} href={href(lang, `/shop/${c.slug}`)} className="chip">{c.name}</Link>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}
