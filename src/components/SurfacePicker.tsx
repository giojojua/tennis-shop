"use client";

import Link from "next/link";
import { useState } from "react";
import { eur } from "@/lib/format";
import type { Product } from "@/lib/products";
import styles from "./Panels.module.css";

const surfaces = {
  clay: { label: "Clay", text: "Long rallies, big slides. Herringbone soles that grip loose clay, and strings that hold spin." },
  hard: { label: "Hard court", text: "Fast and abrasive. Cushioned shoes with tough outsoles and extra-duty balls that last." },
  grass: { label: "Grass", text: "Low bounce, quick points. Light frames and soft strings for touch at the net." },
};

export type Surface = keyof typeof surfaces;
type SurfaceItem = Pick<Product, "slug" | "name" | "spec" | "price">;

export function SurfacePicker({ picks }: { picks: Record<Surface, SurfaceItem[]> }) {
  const [surface, setSurface] = useState<Surface>("clay");

  return (
    <section className="container" style={{ paddingBlock: "40px clamp(40px, 6vw, 80px)" }} aria-labelledby="surface">
      <div className={`${styles.panel} ${styles[surface]}`}>
        <div className={styles.copy}>
          <h2 id="surface" className="display h2">What do you play on?</h2>
          <div role="group" aria-label="Court surface" className={styles.segmented}>
            {(Object.keys(surfaces) as Surface[]).map((key) => (
              <button key={key} type="button" aria-pressed={key === surface} onClick={() => setSurface(key)}>
                {surfaces[key].label}
              </button>
            ))}
          </div>
          <p>{surfaces[surface].text}</p>
        </div>
        <ul className={styles.picks}>
          {picks[surface].map((p) => (
            <li key={p.slug}>
              <Link href={`/product/${p.slug}`} className="card lift">
                <span className="display">{p.name}</span>
                <span className="muted">{p.spec}</span>
                <strong>{eur(p.price)}</strong>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
