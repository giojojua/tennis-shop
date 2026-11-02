"use client";

import Link from "next/link";
import { useState } from "react";
import { cart, type CartItem } from "@/lib/cart";
import { gel } from "@/lib/format";
import { href } from "@/lib/i18n";
import { useLang } from "./LangProvider";
import { QtyStepper } from "./QtyStepper";
import styles from "./AddToCart.module.css";

const GRIPS = ["L1", "L2", "L3", "L4"];

/** Grip picker, quantity and add button. On phones the quantity + button pin to the bottom of the screen. */
export function AddToCart({ item, grips }: { item: CartItem; grips: boolean }) {
  const { lang, t } = useLang();
  const [grip, setGrip] = useState("L2");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  return (
    <div className={styles.wrap}>
      {grips && (
        <div role="group" aria-label={t.product.gripSize} className={styles.grips}>
          <strong className={styles.gripLabel}>{t.product.grip}</strong>
          {GRIPS.map((g) => (
            <button key={g} type="button" className="chip" aria-pressed={g === grip} onClick={() => setGrip(g)}>
              {g}
            </button>
          ))}
        </div>
      )}

      <div className={styles.bar}>
        {added && (
          <p role="status" className={styles.status}>
            {t.product.added} <Link href={href(lang, "/cart")} style={{ fontWeight: 800, textDecoration: "underline" }}>{t.product.viewCart}</Link>
          </p>
        )}
        <div className={styles.buy}>
          <QtyStepper value={qty} onChange={setQty} />
          <button
            type="button"
            className={`btn btn-solid ${styles.add}`}
            onClick={() => {
              cart.add(item, qty, grips ? `${t.product.grip} ${grip}` : undefined);
              setAdded(true);
            }}
          >
            <span className={styles.long}>{t.product.addToCart}</span>
            <span className={styles.short}>{t.product.addShort}</span> · {gel(item.price * qty, lang)}
          </button>
        </div>
      </div>
    </div>
  );
}
