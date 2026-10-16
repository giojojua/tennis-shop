import Link from "next/link";
import { collections, products, toCard, type Collection } from "@/lib/products";
import { ProductBrowser } from "./ProductBrowser";

export function Catalog({ collection }: { collection?: Collection }) {
  const items = (collection ? products.filter(collection.match) : products).map(toCard);

  return (
    <main className="container" style={{ paddingBlock: "clamp(12px, 3vw, 32px) clamp(48px, 8vw, 96px)" }}>
      <nav aria-label="Breadcrumb" className="muted" style={{ fontSize: 14 }}>
        <Link href="/">Home</Link> / <Link href="/shop">Shop</Link>
        {collection && <> / {collection.name}</>}
      </nav>

      <header style={{ display: "flex", flexDirection: "column", gap: 12, margin: "20px 0 28px" }}>
        <h1 className="display h1">{collection?.name ?? "Shop all"}</h1>
        <p className="muted" style={{ margin: 0, fontSize: 17 }}>{collection?.note ?? "Everything in the shop."}</p>
      </header>

      <nav aria-label="Categories" className="hide-phone" style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 32 }}>
        <Link href="/shop" className="chip" aria-current={collection ? undefined : "page"}>All</Link>
        {collections.map((c) => (
          <Link key={c.slug} href={`/shop/${c.slug}`} className="chip" aria-current={c.slug === collection?.slug ? "page" : undefined}>
            {c.name}
          </Link>
        ))}
      </nav>

      {items.length ? <ProductBrowser products={items} /> : <p className="muted">Nothing here yet — check back soon.</p>}
    </main>
  );
}
