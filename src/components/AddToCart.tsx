"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { cart, type CartItem } from "@/lib/cart";
import { gel } from "@/lib/format";
import { href } from "@/lib/i18n";
import { useLang } from "./LangProvider";
import { QtyStepper } from "./QtyStepper";
import styles from "./AddToCart.module.css";

const GRIPS = ["L1", "L2", "L3", "L4"];

/**
 * Grip picker (rackets) or size picker (shoes), quantity and add button.
 * Shoes need a size: adding without one points you at the sizes.
 * On phones the quantity + button pin to the bottom of the screen.
 */
export function AddToCart({ item, grips, sizes }: { item: CartItem; grips: boolean; sizes?: string[] }) {
  const { lang, t } = useLang();
  const [grip, setGrip] = useState("L2");
  const [size, setSize] = useState<string>();
  const [needSize, setNeedSize] = useState(false);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const sizeGroup = useRef<HTMLDivElement>(null);

  function add() {
    if (sizes && !size) {
      setNeedSize(true);
      setAdded(false);
      sizeGroup.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      sizeGroup.current?.querySelector("button")?.focus({ preventScroll: true });
      return;
    }
    const option = sizes ? `EU ${size}` : grips ? `${t.product.grip} ${grip}` : undefined;
    cart.add(item, qty, option);
    setAdded(true);
  }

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

      {sizes && (
        <div className={`${styles.sizes} ${needSize ? styles.missing : ""}`}>
          <div className={styles.sizeHead}>
            <strong id="size-label">{t.product.size}</strong>
            <Link href={href(lang, "/size-guide")} className={styles.guide}>{t.product.sizeGuide}</Link>
          </div>
          <div ref={sizeGroup} role="group" aria-labelledby="size-label" aria-describedby={needSize ? "size-hint" : undefined} className={styles.sizeGrid}>
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                className="chip"
                aria-pressed={s === size}
                onClick={() => {
                  setSize(s);
                  setNeedSize(false);
                }}
              >
                {s}
              </button>
            ))}
          </div>
          {needSize && <p id="size-hint" role="alert" className={styles.hint}>{t.product.chooseSize}</p>}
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
          <button type="button" className={`btn btn-solid ${styles.add}`} onClick={add}>
            {/* One text run, so the button's flex gap doesn't open a hole before the "·" */}
            <span>
              <span className={styles.long}>{t.product.addToCart}</span>
              <span className={styles.short}>{t.product.addShort}</span> · {gel(item.price * qty, lang)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
