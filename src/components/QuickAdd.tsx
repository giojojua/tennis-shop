"use client";

import { useState } from "react";
import { cart, type CartItem } from "@/lib/cart";
import { useLang } from "./LangProvider";
import styles from "./ProductCard.module.css";

export function QuickAdd({ item }: { item: CartItem }) {
  const { t } = useLang();
  const [added, setAdded] = useState(false);

  function add() {
    cart.add(item);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <button type="button" onClick={add} className={`${styles.add} ${added ? styles.added : ""}`} aria-label={t.card.add(item.name)}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={added ? "M5 12l4 4L19 6" : "M12 5v14M5 12h14"} />
      </svg>
      {added && t.card.added}
    </button>
  );
}
