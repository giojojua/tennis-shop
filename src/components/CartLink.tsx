"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { href } from "@/lib/i18n";
import { useLang } from "./LangProvider";
import styles from "./Header.module.css";

export function CartLink() {
  const { lang, t } = useLang();
  const count = useCart().reduce((sum, l) => sum + l.qty, 0);
  return (
    <Link href={href(lang, "/cart")} className={styles.cart} aria-label={t.header.cartLabel(count)}>
      <svg className={styles.cartIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 8h14l-1.2 12H6.2z" />
        <path d="M9 8a3 3 0 0 1 6 0" />
      </svg>
      <span className={styles.cartLabel}>{t.header.cart}</span>
      <span className={styles.count}>{count}</span>
    </Link>
  );
}
