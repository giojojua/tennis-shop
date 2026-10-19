import Image from "next/image";
import Link from "next/link";
import { dict, href, type Lang } from "@/lib/i18n";
import type { ColourOption } from "@/lib/products";
import styles from "./ColourPicker.module.css";

/** The colours a product comes in. Each colour is its own page, so its photos, price and cart line follow. */
export function ColourPicker({ lang, current, options }: { lang: Lang; current: string; options: ColourOption[] }) {
  const t = dict[lang].product;
  const active = options.find((o) => o.slug === current) ?? options[0];
  return (
    <div className={styles.picker}>
      <p className={styles.label}>
        <strong>{t.colour}</strong> <span className="muted">{active.name}</span>
      </p>
      {options.length > 1 && (
        <ul className={styles.options} aria-label={t.colours}>
          {options.map((o) => (
            <li key={o.slug}>
              <Link
                href={href(lang, `/product/${o.slug}`)}
                replace
                scroll={false}
                className={`${styles.option} ${o.image ? "tone-photo" : ""}`}
                aria-label={o.name}
                aria-current={o.slug === active.slug ? "true" : undefined}
                title={o.name}
              >
                {o.image ? (
                  <Image src={o.image} alt="" fill sizes="64px" className={styles.photo} />
                ) : (
                  <span className={styles.swatch} style={{ background: o.swatch.length > 1 ? `linear-gradient(135deg, ${o.swatch[0]} 50%, ${o.swatch[1]} 50%)` : o.swatch[0] }} />
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
