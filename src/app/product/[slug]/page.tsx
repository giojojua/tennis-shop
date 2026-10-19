import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { ProductCard } from "@/components/ProductCard";
import { ColourPicker } from "@/components/ColourPicker";
import { ProductGallery } from "@/components/ProductGallery";
import { toCartItem } from "@/lib/cart-item";
import { eur } from "@/lib/format";
import { getProduct, products } from "@/lib/products";
import styles from "./page.module.css";

export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return { title: p && [p.brand, p.name].filter(Boolean).join(" "), description: p?.description };
}

const perks = ["Strung by hand to your tension", "Next-day dispatch"];

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const p = getProduct((await params).slug);
  if (!p) notFound();

  const colourways = new Set(p.colours?.map((c) => c.slug));
  const sameLine = products
    .filter((x) => x.slug !== p.slug && !colourways.has(x.slug) && x.brand && x.brand === p.brand && x.line === p.line)
    .slice(0, 4);
  const related = sameLine.length ? sameLine : products.filter((x) => x.kind !== p.kind).slice(0, 4);

  return (
    <main className="container" style={{ paddingBlock: "clamp(12px, 3vw, 32px) clamp(40px, 8vw, 96px)" }}>
      <nav aria-label="Breadcrumb" className="muted" style={{ fontSize: 14, marginBottom: "clamp(14px, 3vw, 28px)" }}>
        <Link href="/">Home</Link> / <Link href="/shop">Shop</Link> /{" "}
        {p.brand && <><Link href={`/shop/${p.brand.toLowerCase()}`}>{p.brand}</Link> / </>}
        {p.name}
      </nav>

      <div className={styles.layout}>
        <ProductGallery
          key={p.slug}
          kind={p.kind}
          tone={p.tone}
          images={p.images}
          alt={`${p.brand ?? ""} ${p.name}`.trim()}
          badge={p.badge}
          paint={p.swatch?.[0]}
        />

        <div className={styles.info}>
          <span className="muted">{p.spec}</span>
          <h1 className="display h1" style={{ fontSize: "clamp(34px, 4.2vw, 56px)" }}>{p.name}</h1>
          <p className={styles.price}>
            {eur(p.price)} {p.was && <s className="muted">{eur(p.was)}</s>}
          </p>
          <p className={styles.description}>{p.description}</p>

          {p.colour && p.colours && <ColourPicker current={p.slug} options={p.colours} />}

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

      <section style={{ marginTop: "clamp(48px, 8vw, 96px)" }} aria-labelledby="related">
        <h2 id="related" className="display h2" style={{ marginBottom: 28 }}>
          {sameLine.length ? `More ${p.brand} ${p.line}` : "Complete the kit"}
        </h2>
        <div className={styles.related}>
          {related.map((r) => <ProductCard key={r.slug} product={r} />)}
        </div>
      </section>
    </main>
  );
}
