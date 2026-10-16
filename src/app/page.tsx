import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";
import { ProductCard } from "@/components/ProductCard";
import { RacketFinder } from "@/components/RacketFinder";
import { SurfacePicker, type Surface } from "@/components/SurfacePicker";
import { brandCollections, getCollection, getProduct, toCard, type Kind, type Tone } from "@/lib/products";
import styles from "./page.module.css";

const ticker = ["Free stringing", "Next-day dispatch", "Grip size help", "Free returns"];

const tiles: { slug: string; tone: Tone; size?: "big" | "wide"; art?: Kind }[] = [
  { slug: "rackets", tone: "court", size: "big", art: "racket" },
  { slug: "shoes", tone: "clay", size: "wide", art: "shoe" },
  { slug: "balls", tone: "ink", art: "ball" },
  { slug: "strings", tone: "soft", art: "string" },
  { slug: "bags", tone: "blue", size: "wide", art: "bag" },
  { slug: "sale", tone: "soft", size: "wide" },
];

const bySlug = (slugs: string[]) => slugs.flatMap((slug) => getProduct(slug) ?? []);

const trending = bySlug([
  "wilson-defyer-100",
  "nike-men-s-zoom-vapor-12-hc-white-volt-energy",
  "yonex-percept-100",
  "babolat-rpm-blast-17-1-25-set",
  "on-women-s-the-roger-pro-3-ac-white-pink",
  "dunlop-fx-500-2026",
  "wilson-super-tour-15-pack",
  "dunlop-atp-4-ball-can",
]).map(toCard);

const surfacePicks: Record<Surface, ReturnType<typeof bySlug>> = {
  clay: bySlug(["asics-men-s-gel-resolution-x-clay-white", "wilson-ultra-100-v5", "babolat-rpm-blast-16-1-30-set"]),
  hard: bySlug(["nike-men-s-vapor-pro-3-hc-white-black", "yonex-ezone-100-300g-blast-blue", "dunlop-australian-open-4-ball-can"]),
  grass: bySlug(["adidas-men-s-adizero-ubersonic-5-grass-white-iron", "wilson-blade-100l-v10", "luxilon-natural-gut-16-1-30-set"]),
};

export default function Home() {
  return (
    <main data-dark-top>
      <section className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <span className={styles.pill}>
              <b>NEW</b> Autumn ’26 racket drop is live
            </span>
            <h1 className={`display ${styles.heroTitle}`}>
              Own the <em>court.</em>
            </h1>
            <p className={styles.lead}>
              Rackets, shoes, strings, balls and bags picked by people who play every week. Strung free.
            </p>
            <div className={styles.ctas}>
              <Link href="/shop/rackets" className="btn btn-accent">Shop rackets →</Link>
              <Link href="#finder" className={`btn ${styles.ghost}`}>Find my racket</Link>
            </div>
          </div>
          <div className={styles.heroArt} aria-hidden="true">
            <svg className={styles.ball} viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="58" fill="var(--accent)" />
              <path d="M14 26c32 18 32 50 0 68M106 26c-32 18-32 50 0 68" fill="none" stroke="#fff" strokeWidth="4" />
            </svg>
            <span className={styles.racket}><ProductArt kind="racket" /></span>
            <span className={`${styles.float} ${styles.floatA}`}><small>Strung to order</small>Any tension, free</span>
            <span className={`${styles.float} ${styles.floatB}`}><small>On orders over €100</small>Free delivery</span>
          </div>
        </div>
      </section>

      <div className={styles.ticker} aria-hidden="true">
        <div className={styles.track}>
          {[...ticker, ...ticker].map((t, i) => <span key={i}>{t} ●</span>)}
        </div>
      </div>

      <section className="container" style={{ paddingBlock: "clamp(64px, 9vw, 112px) 40px" }} aria-labelledby="gear">
        <div className={styles.sectionHead}>
          <h2 id="gear" className="display h2">Gear up.</h2>
          <Link href="/shop">Shop everything →</Link>
        </div>
        <div className={styles.bento}>
          {tiles.map((t) => {
            const c = getCollection(t.slug)!;
            return (
              <Link key={t.slug} href={`/shop/${t.slug}`} className={`lift ${styles.tile} ${t.size ? styles[t.size] : ""} ${t.art ? "" : styles.saleTile} tone-${t.tone}`}>
                <span className={styles.tileText}>
                  <span className="display">{c.name}</span>
                  <small>{c.note}</small>
                </span>
                {t.art ? <ProductArt kind={t.art} className={styles.tileArt} /> : <span className={`display ${styles.sale}`}>−30%</span>}
              </Link>
            );
          })}
        </div>
      </section>

      <section style={{ paddingBlock: "clamp(40px, 6vw, 80px) 40px" }} aria-labelledby="trending">
        <div className={`container ${styles.sectionHead}`}>
          <h2 id="trending" className="display h2">Trending now</h2>
          <Link href="/shop">View all →</Link>
        </div>
        <div className={styles.rail}>
          {trending.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 40 }} aria-labelledby="brands">
        <h2 id="brands" className="display h2" style={{ marginBottom: 28 }}>Shop by brand</h2>
        <div className={styles.brands}>
          {brandCollections.map((b) => (
            <Link key={b.slug} href={`/shop/${b.slug}`} className="card lift">
              <span className="display">{b.name}</span>
              <small className="muted">{b.note}</small>
            </Link>
          ))}
        </div>
      </section>

      <SurfacePicker picks={surfacePicks} />
      <RacketFinder />
    </main>
  );
}
