"use client";

import { useState } from "react";
import type { CardProduct as Product } from "@/lib/products";
import { ProductCard } from "./ProductCard";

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

/** Grid with brand / gender / age filters, sorting and "show more" paging. */
export function ProductBrowser({ products }: { products: Product[] }) {
  const [brand, setBrand] = useState<string | null>(null);
  const [age, setAge] = useState<Age>("all");
  const [gender, setGender] = useState<Gender | null>(null);
  const [sort, setSort] = useState<Sort>("featured");
  const [limit, setLimit] = useState(PAGE);

  const brands = [...new Set(products.flatMap((p) => p.brand ?? []))];
  const genders = [...new Set(products.flatMap((p) => p.gender ?? []))];
  const hasJunior = products.some((p) => p.junior) && products.some((p) => p.junior === false);

  const items = products
    .filter((p) => !brand || p.brand === brand)
    .filter((p) => !gender || p.gender === gender)
    .filter((p) => age === "all" || (age === "junior") === !!p.junior)
    .sort(sorts[sort].fn);

  const update = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setLimit(PAGE);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {brands.length > 1 && (
            <div role="group" aria-label="Brand" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <button type="button" className="chip" aria-pressed={!brand} onClick={() => update(setBrand)(null)}>All brands</button>
              {brands.map((b) => (
                <button key={b} type="button" className="chip" aria-pressed={brand === b} onClick={() => update(setBrand)(b)}>{b}</button>
              ))}
            </div>
          )}
          {genders.length > 1 && (
            <div role="group" aria-label="Gender" style={{ display: "flex", gap: 8 }}>
              {genders.map((g) => (
                <button key={g} type="button" className="chip" aria-pressed={gender === g} onClick={() => update(setGender)(gender === g ? null : g)}>
                  {g}
                </button>
              ))}
            </div>
          )}
          {hasJunior && (
            <div role="group" aria-label="Age" style={{ display: "flex", gap: 8 }}>
              {(["adult", "junior"] as const).map((a) => (
                <button key={a} type="button" className="chip" aria-pressed={age === a} onClick={() => update(setAge)(age === a ? "all" : a)}>
                  {a === "adult" ? "Adult" : "Junior"}
                </button>
              ))}
            </div>
          )}
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700 }}>
          Sort
          <select className="field" value={sort} onChange={(e) => update(setSort)(e.target.value as Sort)}>
            {Object.entries(sorts).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
          </select>
        </label>
      </div>

      <p className="muted" role="status" style={{ margin: 0 }}>{items.length} products</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 24 }}>
        {items.slice(0, limit).map((p) => <ProductCard key={p.slug} product={p} />)}
      </div>

      {items.length > limit && (
        <button type="button" className="btn btn-solid" style={{ alignSelf: "center" }} onClick={() => setLimit(limit + PAGE)}>
          Show more ({items.length - limit} left)
        </button>
      )}
    </div>
  );
}
