"use client";

import Link from "next/link";
import { useState } from "react";
import { cart, type CartItem } from "@/lib/cart";
import { eur } from "@/lib/format";
import { QtyStepper } from "./QtyStepper";

const GRIPS = ["L1", "L2", "L3", "L4"];

export function AddToCart({ item, grips }: { item: CartItem; grips: boolean }) {
  const [grip, setGrip] = useState("L2");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {grips && (
        <div role="group" aria-label="Grip size" style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
          <strong style={{ marginRight: 6 }}>Grip</strong>
          {GRIPS.map((g) => (
            <button key={g} type="button" className="chip" aria-pressed={g === grip} onClick={() => setGrip(g)}>
              {g}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <QtyStepper value={qty} onChange={setQty} />
        <button
          type="button"
          className="btn btn-solid"
          style={{ flex: "1 1 240px" }}
          onClick={() => {
            cart.add(item, qty, grips ? `Grip ${grip}` : undefined);
            setAdded(true);
          }}
        >
          Add to cart · {eur(item.price * qty)}
        </button>
      </div>

      {added && (
        <p role="status" style={{ margin: 0 }}>
          Added to your cart. <Link href="/cart" style={{ fontWeight: 800, textDecoration: "underline" }}>View cart →</Link>
        </p>
      )}
    </div>
  );
}
