"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import styles from "./Header.module.css";

export function CartLink() {
  const count = useCart().reduce((sum, l) => sum + l.qty, 0);
  return (
    <Link href="/cart" className={styles.cart} aria-label={`Cart, ${count} items`}>
      Cart <span className={styles.count}>{count}</span>
    </Link>
  );
}
