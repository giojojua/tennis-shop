"use client";

import Link from "next/link";
import { useState } from "react";
import { gel } from "@/lib/format";
import { href } from "@/lib/i18n";
import type { Product } from "@/lib/products";
import { useLang } from "./LangProvider";
import styles from "./Panels.module.css";

const surfaces = ["clay", "hard", "grass"] as const;

export type Surface = (typeof surfaces)[number];
type SurfaceItem = Pick<Product, "slug" | "name" | "spec" | "price">;

export function SurfacePicker({ picks }: { picks: Record<Surface, SurfaceItem[]> }) {
  const { lang, t: all } = useLang();
  const t = all.surface;
  const [surface, setSurface] = useState<Surface>("clay");

  return (
    <section className="container" style={{ paddingBlock: "40px clamp(40px, 6vw, 80px)" }} aria-labelledby="surface">
      <div className={`${styles.panel} ${styles[surface]}`}>
        <div className={styles.copy}>
          <h2 id="surface" className="display h2">{t.title}</h2>
          <div role="group" aria-label={t.group} className={styles.segmented}>
            {surfaces.map((key) => (
              <button key={key} type="button" aria-pressed={key === surface} onClick={() => setSurface(key)}>
                {t[key].label}
              </button>
            ))}
          </div>
          <p>{t[surface].text}</p>
        </div>
        <ul className={styles.picks}>
          {picks[surface].map((p) => (
            <li key={p.slug}>
              <Link href={href(lang, `/product/${p.slug}`)} className="card lift">
                <span className="display">{p.name}</span>
                <span className="muted">{p.spec}</span>
                <strong>{gel(p.price, lang)}</strong>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
