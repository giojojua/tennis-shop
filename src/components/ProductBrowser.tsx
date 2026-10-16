"use client";

import { useEffect, useRef, useState } from "react";
import type { CardProduct as Product } from "@/lib/products";
import { ProductCard } from "./ProductCard";
import styles from "./ProductBrowser.module.css";

const PAGE = 24;

const sorts = {
  featured: { label: "Featured", fn: () => 0 },
  priceAsc: { label: "Price: low to high", fn: (a: Product, b: Product) => a.price - b.price },
  priceDesc: { label: "Price: high to low", fn: (a: Product, b: Product) => b.price - a.price },
  name: { label: "Name", fn: (a: Product, b: Product) => a.name.localeCompare(b.name) },
};
type Sort = keyof typeof sorts;
type Age = "all" | "adult" | "junior";
type Gender = NonNullable<Product["gender"]>;

/**
 * Grid with brand / gender / age filters, sorting and "show more" paging.
 * Filters sit inline on wide screens and in a bottom sheet on phones.
 */
export function ProductBrowser({ products }: { products: Product[] }) {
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
    .sort(sorts[sort].fn);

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
            Filters
            {active > 0 && <span className={styles.badge}>{active}</span>}
          </button>
        )}

        {hasFilters && (
          <div
            className={`${styles.filters} ${sheetOpen ? styles.open : ""}`}
            role={sheetOpen ? "dialog" : undefined}
            aria-modal={sheetOpen || undefined}
            aria-label={sheetOpen ? "Filters" : undefined}
            onKeyDown={(e) => e.key === "Escape" && setSheetOpen(false)}
          >
            <div className={styles.sheetHead}>
              <h2 className="display">Filters</h2>
              <button ref={closeRef} type="button" className={styles.close} aria-label="Close filters" onClick={() => setSheetOpen(false)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            {brands.length > 1 && (
              <div role="group" aria-label="Brand" className={styles.group}>
                <strong className={styles.groupLabel}>Brand</strong>
                <button type="button" className="chip" aria-pressed={!brand} onClick={() => update(setBrand)(null)}>All brands</button>
                {brands.map((b) => (
                  <button key={b} type="button" className="chip" aria-pressed={brand === b} onClick={() => update(setBrand)(b)}>{b}</button>
                ))}
              </div>
            )}
            {genders.length > 1 && (
              <div role="group" aria-label="Gender" className={styles.group}>
                <strong className={styles.groupLabel}>For</strong>
                {genders.map((g) => (
                  <button key={g} type="button" className="chip" aria-pressed={gender === g} onClick={() => update(setGender)(gender === g ? null : g)}>
                    {g}
                  </button>
                ))}
              </div>
            )}
            {hasJunior && (
              <div role="group" aria-label="Age" className={styles.group}>
                <strong className={styles.groupLabel}>Player</strong>
                {(["adult", "junior"] as const).map((a) => (
                  <button key={a} type="button" className="chip" aria-pressed={age === a} onClick={() => update(setAge)(age === a ? "all" : a)}>
                    {a === "adult" ? "Adult" : "Junior"}
                  </button>
                ))}
              </div>
            )}

            <div className={styles.sheetFoot}>
              <button type="button" className="btn" style={{ border: "1.5px solid var(--line)" }} onClick={clear}>Clear</button>
              <button type="button" className="btn btn-accent" onClick={() => setSheetOpen(false)}>Show {items.length} products</button>
            </div>
          </div>
        )}

        <label className={styles.sort}>
          <span className={styles.sortLabel}>Sort</span>
          <select className="field" value={sort} onChange={(e) => update(setSort)(e.target.value as Sort)} aria-label="Sort">
            {Object.entries(sorts).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
          </select>
        </label>
      </div>

      {sheetOpen && <button type="button" className={styles.backdrop} aria-label="Close filters" tabIndex={-1} onClick={() => setSheetOpen(false)} />}

      <p className="muted" role="status" style={{ margin: 0 }}>{items.length} products</p>

      <div className={styles.grid}>
        {items.slice(0, limit).map((p) => <ProductCard key={p.slug} product={p} />)}
      </div>

      {items.length > limit && (
        <button type="button" className={`btn btn-solid ${styles.more}`} onClick={() => setLimit(limit + PAGE)}>
          Show more ({items.length - limit} left)
        </button>
      )}
    </div>
  );
}
