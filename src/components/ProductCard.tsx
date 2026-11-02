"use client";

import Link from "next/link";
import { toCartItem } from "@/lib/cart-item";
import { gel } from "@/lib/format";
import { href as localHref } from "@/lib/i18n";
import type { CardProduct } from "@/lib/products";
import { useLang } from "./LangProvider";
import { ProductMedia } from "./ProductMedia";
import { QuickAdd } from "./QuickAdd";
import styles from "./ProductCard.module.css";

export function ProductCard({ product: p }: { product: CardProduct }) {
  const { lang, t } = useLang();
  const href = localHref(lang, `/product/${p.slug}`);
  return (
    <article className={`card lift ${styles.card}`}>
      <div className={styles.top}>
        <Link href={href} className={`${styles.media} tone-${p.tone}`} aria-label={p.name}>
          <ProductMedia kind={p.kind} image={p.image} alt={p.name} sizes="300px" paint={p.swatch?.[0]} />
        </Link>
        {p.badge && <span className={styles.badge}>{p.badge}</span>}
        <QuickAdd item={toCartItem(p)} />
      </div>
      <div className={styles.body}>
        <div className={styles.row}>
          <Link href={href} className={styles.name}>{p.name}</Link>
          <span className={styles.price}>
            {p.was && <s className="muted">{gel(p.was, lang)}</s>} {gel(p.price, lang)}
          </span>
        </div>
        <div className={styles.row}>
          <span className={`muted ${styles.spec}`}>{p.spec}</span>
          {p.colors.length > 0 && (
            <span className={styles.swatches} aria-label={t.card.colours(p.colors.length)}>
              {p.colors.map((c) => <span key={c} style={{ background: c }} />)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
