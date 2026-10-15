import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { ProductCard } from "@/components/ProductCard";
import { ProductMedia } from "@/components/ProductMedia";
import { toCartItem } from "@/lib/cart-item";
import { eur } from "@/lib/format";
import { getProduct, products } from "@/lib/products";
import styles from "./page.module.css";

export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return { title: p && [p.brand, p.name].filter(Boolean).join(" "), description: p?.description };
}

const perks = ["Free delivery over €100", "30-day test drive on rackets", "Strung by hand to your tension"];

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const p = getProduct((await params).slug);
  if (!p) notFound();

  const sameLine = products.filter((x) => x.slug !== p.slug && x.brand && x.brand === p.brand && x.line === p.line).slice(0, 4);
  const related = sameLine.length ? sameLine : products.filter((x) => x.kind !== p.kind).slice(0, 4);

  return (
    <main className="container" style={{ paddingBlock: "32px 96px" }}>
      <nav aria-label="Breadcrumb" className="muted" style={{ fontSize: 14, marginBottom: 28 }}>
        <Link href="/">Home</Link> / <Link href="/shop">Shop</Link> /{" "}
        {p.brand && <><Link href={`/shop/${p.brand.toLowerCase()}`}>{p.brand}</Link> / </>}
        {p.name}
      </nav>

      <div className={styles.layout}>
        <div className={`${styles.media} tone-${p.tone}`}>
          {p.badge && <span className={styles.badge}>{p.badge}</span>}
          <ProductMedia kind={p.kind} image={p.image} alt={`${p.brand ?? ""} ${p.name}`.trim()} sizes="(max-width: 760px) 100vw, 640px" />
        </div>

        <div className={styles.info}>
          <span className="muted">{p.spec}</span>
          <h1 className="display h1" style={{ fontSize: "clamp(34px, 4.2vw, 56px)" }}>{p.name}</h1>
          <p className={styles.price}>
            {eur(p.price)} {p.was && <s className="muted">{eur(p.was)}</s>}
          </p>
          <p className={styles.description}>{p.description}</p>

          <AddToCart item={toCartItem(p)} grips={p.kind === "racket" && !p.junior} />

          <ul className={`card ${styles.perks}`}>
            {perks.map((perk) => <li key={perk}>✓ {perk}</li>)}
          </ul>

          {p.specs && (
            <dl className={styles.specs}>
              {Object.entries(p.specs).map(([k, v]) => (
                <div key={k}>
                  <dt className="muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      <section style={{ marginTop: 96 }} aria-labelledby="related">
        <h2 id="related" className="display h2" style={{ marginBottom: 28 }}>
          {sameLine.length ? `More ${p.brand} ${p.line}` : "Complete the kit"}
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 24 }}>
          {related.map((r) => <ProductCard key={r.slug} product={r} />)}
        </div>
      </section>
    </main>
  );
}
