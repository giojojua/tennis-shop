import Link from "next/link";
import { dict, href, type Lang } from "@/lib/i18n";
import { catalogue, toCard, type Collection } from "@/lib/products";
import { ProductBrowser } from "./ProductBrowser";

export function Catalog({ lang, collection }: { lang: Lang; collection?: Collection }) {
  const { products, collections } = catalogue(lang);
  const t = dict[lang];
  const items = (collection ? products.filter(collection.match) : products).map(toCard);

  return (
    <main className="container" style={{ paddingBlock: "clamp(12px, 3vw, 32px) clamp(48px, 8vw, 96px)" }}>
      <nav aria-label={t.nav.breadcrumb} className="muted" style={{ fontSize: 14 }}>
        <Link href={href(lang)}>{t.nav.home}</Link> / <Link href={href(lang, "/shop")}>{t.nav.shop}</Link>
        {collection && <> / {collection.name}</>}
      </nav>

      <header style={{ display: "flex", flexDirection: "column", gap: 12, margin: "20px 0 28px" }}>
        <h1 className="display h1">{collection?.name ?? t.catalog.shopAll}</h1>
        <p className="muted" style={{ margin: 0, fontSize: 17 }}>{collection?.note ?? t.catalog.everything}</p>
      </header>

      <nav aria-label={t.nav.categories} className="hide-phone" style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 32 }}>
        <Link href={href(lang, "/shop")} className="chip" aria-current={collection ? undefined : "page"}>{t.catalog.all}</Link>
        {collections.map((c) => (
          <Link key={c.slug} href={href(lang, `/shop/${c.slug}`)} className="chip" aria-current={c.slug === collection?.slug ? "page" : undefined}>
            {c.name}
          </Link>
        ))}
      </nav>

      {items.length ? <ProductBrowser products={items} /> : <p className="muted">{t.catalog.empty}</p>}
    </main>
  );
}
