"use client";

import Link from "next/link";
import { cart, useCart } from "@/lib/cart";
import { eur } from "@/lib/format";
import { ProductMedia } from "./ProductMedia";
import { QtyStepper } from "./QtyStepper";
import styles from "./CartView.module.css";

const FREE_SHIPPING = 100;
const SHIPPING = 5.9;

export function CartView() {
  const lines = useCart();

  if (lines.length === 0) {
    return (
      <div className={`card ${styles.empty}`}>
        <p className="display" style={{ fontSize: 24 }}>Your cart is empty</p>
        <Link href="/shop" className="btn btn-solid">Start shopping</Link>
      </div>
    );
  }

  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const shipping = subtotal >= FREE_SHIPPING ? 0 : SHIPPING;
  const left = FREE_SHIPPING - subtotal;

  return (
    <div className={styles.layout}>
      <section aria-label="Items" className={styles.items}>
        <div className={`card ${styles.shipping}`}>
          <strong>{left > 0 ? `Add ${eur(left)} more for free shipping.` : "You’ve unlocked free shipping."}</strong>
          <div className={styles.bar}><span style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING) * 100)}%` }} /></div>
        </div>

        {lines.map((l, index) => (
          <article key={`${l.slug}-${l.option}`} className={`card ${styles.line}`}>
            <Link href={`/product/${l.slug}`} className={`${styles.thumb} tone-${l.tone}`} aria-label={l.name}>
              <ProductMedia kind={l.kind} image={l.image} alt={l.name} sizes="110px" />
            </Link>
            <div className={styles.details}>
              <Link href={`/product/${l.slug}`} className={`display ${styles.name}`}>{l.name}</Link>
              <span className={`muted ${styles.spec}`}>{[l.spec, l.option].filter(Boolean).join(" · ")}</span>
              <button type="button" className={styles.remove} onClick={() => cart.remove(index)}>Remove</button>
            </div>
            <QtyStepper value={l.qty} onChange={(n) => cart.setQty(index, n)} />
            <strong className={styles.total}>{eur(l.price * l.qty)}</strong>
          </article>
        ))}
      </section>

      <aside aria-labelledby="summary" className={`card ${styles.summary}`}>
        <h2 id="summary" style={{ margin: 0 }}>Order summary</h2>
        <dl>
          <div><dt>Subtotal</dt><dd>{eur(subtotal)}</dd></div>
          <div><dt>Stringing</dt><dd>Free</dd></div>
          <div><dt>Shipping</dt><dd>{shipping ? eur(shipping) : "Free"}</dd></div>
          <div className={styles.grand}><dt>Total</dt><dd>{eur(subtotal + shipping)}</dd></div>
        </dl>
        <button type="button" className="btn btn-accent">Checkout securely</button>
        <p className="muted" style={{ margin: 0, fontSize: 13, textAlign: "center" }}>Including VAT · 30-day returns</p>
      </aside>

      <div className={styles.checkoutBar}>
        <div>
          <small className="muted">Total</small>
          <strong>{eur(subtotal + shipping)}</strong>
        </div>
        <button type="button" className="btn btn-accent">Checkout securely</button>
      </div>
    </div>
  );
}
