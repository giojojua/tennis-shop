"use client";

import { useEffect, useRef, useState } from "react";
import type { CardProduct as Product } from "@/lib/products";
import { useLang } from "./LangProvider";
import { ProductCard } from "./ProductCard";
import styles from "./ProductBrowser.module.css";

const PAGE = 24;

const sorts = {
  featured: () => 0,
  priceAsc: (a: Product, b: Product) => a.price - b.price,
  priceDesc: (a: Product, b: Product) => b.price - a.price,
  name: (a: Product, b: Product) => a.name.localeCompare(b.name),
};
type Sort = keyof typeof sorts;
type Age = "all" | "adult" | "junior";
type Gender = NonNullable<Product["gender"]>;

/**
 * Grid with brand / gender / age filters, sorting and "show more" paging.
 * Filters sit inline on wide screens and in a bottom sheet on phones.
 */
export function ProductBrowser({ products }: { products: Product[] }) {
  const { t: all } = useLang();
  const t = all.browser;
  const [brand, setBrand] = useState<string | null>(null);
  const [age, setAge] = useState<Age>("all");
  const [gender, setGender] = useState<Gender | null>(null);
  const [sort, setSort] = useState<Sort>("featured");
  const [limit, setLimit] = useState(PAGE);
  const [sheetOpen, setSheetOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (sheetOpen) closeRef.current?.focus();
  }, [sheetOpen]);

  const brands = [...new Set(products.flatMap((p) => p.brand ?? []))];
  const genders = [...new Set(products.flatMap((p) => p.gender ?? []))];
  const hasJunior = products.some((p) => p.junior) && products.some((p) => p.junior === false);
  const hasFilters = brands.length > 1 || genders.length > 1 || hasJunior;
  const active = (brand ? 1 : 0) + (gender ? 1 : 0) + (age !== "all" ? 1 : 0);

  const items = products
    .filter((p) => !brand || p.brand === brand)
    .filter((p) => !gender || p.gender === gender)
    .filter((p) => age === "all" || (age === "junior") === !!p.junior)
    .sort(sorts[sort]);

  const update = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setLimit(PAGE);
  };

  const clear = () => {
    setBrand(null);
    setGender(null);
    setAge("all");
    setLimit(PAGE);
  };

  return (
    <div className={styles.browser}>
      <div className={styles.toolbar}>
        {hasFilters && (
          <button type="button" className={styles.filtersButton} aria-expanded={sheetOpen} onClick={() => setSheetOpen(true)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M7 12h10M10 17h4" />
            </svg>
            {t.filters}
            {active > 0 && <span className={styles.badge}>{active}</span>}
          </button>
        )}

        {hasFilters && (
          <div
            className={`${styles.filters} ${sheetOpen ? styles.open : ""}`}
            role={sheetOpen ? "dialog" : undefined}
            aria-modal={sheetOpen || undefined}
            aria-label={sheetOpen ? t.filters : undefined}
            onKeyDown={(e) => e.key === "Escape" && setSheetOpen(false)}
          >
            <div className={styles.sheetHead}>
              <h2 className="display">{t.filters}</h2>
              <button ref={closeRef} type="button" className={styles.close} aria-label={t.closeFilters} onClick={() => setSheetOpen(false)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            {brands.length > 1 && (
              <div role="group" aria-label={t.brand} className={styles.group}>
                <strong className={styles.groupLabel}>{t.brand}</strong>
                <button type="button" className="chip" aria-pressed={!brand} onClick={() => update(setBrand)(null)}>{t.allBrands}</button>
                {brands.map((b) => (
                  <button key={b} type="button" className="chip" aria-pressed={brand === b} onClick={() => update(setBrand)(b)}>{b}</button>
                ))}
              </div>
            )}
            {genders.length > 1 && (
              <div role="group" aria-label={t.gender} className={styles.group}>
                <strong className={styles.groupLabel}>{t.for}</strong>
                {genders.map((g) => (
                  <button key={g} type="button" className="chip" aria-pressed={gender === g} onClick={() => update(setGender)(gender === g ? null : g)}>
                    {t.genders[g] ?? g}
                  </button>
                ))}
              </div>
            )}
            {hasJunior && (
              <div role="group" aria-label={t.age} className={styles.group}>
                <strong className={styles.groupLabel}>{t.player}</strong>
                {(["adult", "junior"] as const).map((a) => (
                  <button key={a} type="button" className="chip" aria-pressed={age === a} onClick={() => update(setAge)(age === a ? "all" : a)}>
                    {a === "adult" ? t.adult : t.junior}
                  </button>
                ))}
              </div>
            )}

            <div className={styles.sheetFoot}>
              <button type="button" className="btn" style={{ border: "1.5px solid var(--line)" }} onClick={clear}>{t.clear}</button>
              <button type="button" className="btn btn-accent" onClick={() => setSheetOpen(false)}>{t.show(items.length)}</button>
            </div>
          </div>
        )}

      </div>

      {sheetOpen && <button type="button" className={styles.backdrop} aria-label={t.closeFilters} tabIndex={-1} onClick={() => setSheetOpen(false)} />}

      {/* The count on the left, sort on the right; on phones the sort moves up beside the Filters button */}
      <div className={styles.summary}>
        <p className={`muted ${styles.count}`} role="status">{t.count(items.length)}</p>
          <label className={styles.sort}>
            <span className={styles.sortLabel}>{t.sort}</span>
            <select className="field" value={sort} onChange={(e) => update(setSort)(e.target.value as Sort)} aria-label={t.sort}>
              {(Object.keys(sorts) as Sort[]).map((key) => <option key={key} value={key}>{t.sorts[key]}</option>)}
            </select>
          </label>
      </div>

      <div className={styles.grid}>
        {items.slice(0, limit).map((p) => <ProductCard key={p.slug} product={p} />)}
      </div>

      {items.length > limit && (
        <button type="button" className={`btn btn-solid ${styles.more}`} onClick={() => setLimit(limit + PAGE)}>
          {t.more(items.length - limit)}
        </button>
      )}
    </div>
  );
}
