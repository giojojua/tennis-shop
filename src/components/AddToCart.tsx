"use client";

import Link from "next/link";
import { useState } from "react";
import { cart, type CartItem } from "@/lib/cart";
import { eur } from "@/lib/format";
import { QtyStepper } from "./QtyStepper";
import styles from "./AddToCart.module.css";

const GRIPS = ["L1", "L2", "L3", "L4"];

/** Grip picker, quantity and add button. On phones the quantity + button pin to the bottom of the screen. */
export function AddToCart({ item, grips }: { item: CartItem; grips: boolean }) {
  const [grip, setGrip] = useState("L2");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  return (
    <div className={styles.wrap}>
      {grips && (
        <div role="group" aria-label="Grip size" className={styles.grips}>
          <strong className={styles.gripLabel}>Grip</strong>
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
            Added to your cart. <Link href="/cart" style={{ fontWeight: 800, textDecoration: "underline" }}>View cart →</Link>
          </p>
        )}
        <div className={styles.buy}>
          <QtyStepper value={qty} onChange={setQty} />
          <button
            type="button"
            className={`btn btn-solid ${styles.add}`}
            onClick={() => {
              cart.add(item, qty, grips ? `Grip ${grip}` : undefined);
              setAdded(true);
            }}
          >
            Add to cart · {eur(item.price * qty)}
          </button>
        </div>
      </div>
    </div>
  );
}
