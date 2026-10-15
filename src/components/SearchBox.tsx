"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import type { Suggestion } from "@/app/api/search/route";
import { eur } from "@/lib/format";
import styles from "./SearchBox.module.css";

/** Search field with instant suggestions. Enter opens the full results page. */
export function SearchBox({ defaultValue = "", variant = "header" }: { defaultValue?: string; variant?: "header" | "page" }) {
  const router = useRouter();
  const listId = useId();
  const [q, setQ] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [result, setResult] = useState<{ q: string; total: number; suggestions: Suggestion[] }>();

  useEffect(() => {
    const query = q.trim();
    if (!query) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((data) => setResult({ q: query, ...data }))
        .catch(() => {});
    }, 120);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [q]);

  const items = q.trim() && result ? result.suggestions : [];
  const show = open && q.trim() !== "" && !!result;

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => ((i + step + 2 + items.length) % (items.length + 1)) - 1); // cycles -1 … last
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <form
      role="search"
      action="/search"
      className={`${styles.box} ${styles[variant]}`}
      onSubmit={(e) => {
        e.preventDefault();
        const item = items[active];
        if (item) go(`/product/${item.slug}`);
        else if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`);
      }}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-4-4" />
      </svg>
      <input
        type="search"
        name="q"
        value={q}
        placeholder="Search rackets, shoes, strings…"
        aria-label="Search products"
        autoComplete="off"
        role="combobox"
        aria-expanded={show}
        aria-controls={listId}
        aria-activedescendant={active >= 0 && items[active] ? `${listId}-${active}` : undefined}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(-1);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      {show && result && (
        <div className={styles.panel}>
          <ul id={listId} role="listbox" aria-label="Suggestions">
            {items.map((s, i) => (
              <li key={s.slug} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                <Link href={`/product/${s.slug}`} onClick={() => setOpen(false)}>
                  <span>
                    <small className="muted">{[s.brand, s.kind].filter(Boolean).join(" · ")}</small>
                    {s.name}
                  </span>
                  <strong>{eur(s.price)}</strong>
                </Link>
              </li>
            ))}
          </ul>
          {result.total > 0 ? (
            <Link href={`/search?q=${encodeURIComponent(q.trim())}`} className={styles.all} onClick={() => setOpen(false)}>
              See all {result.total} results →
            </Link>
          ) : (
            <p className={styles.all}>No matches for “{result.q}”</p>
          )}
        </div>
      )}
    </form>
  );
}
