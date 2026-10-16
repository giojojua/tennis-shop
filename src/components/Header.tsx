import Link from "next/link";
import { collections } from "@/lib/products";
import { CartLink } from "./CartLink";
import { Logo } from "./Logo";
import { SearchBox } from "./SearchBox";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Logo />
        <nav aria-label="Main" className={styles.nav}>
          {collections.map((c) => (
            <Link key={c.slug} href={`/shop/${c.slug}`} className={c.slug === "sale" ? styles.sale : undefined}>
              {c.name}
            </Link>
          ))}
        </nav>
        <SearchBox />
        <div className={styles.actions}>
          <ThemeToggle />
          <CartLink />
        </div>
      </div>
      <nav aria-label="Categories" className={styles.rail}>
        {collections.map((c) => (
          <Link key={c.slug} href={`/shop/${c.slug}`} className={`chip ${c.slug === "sale" ? styles.sale : ""}`}>
            {c.name}
          </Link>
        ))}
      </nav>
    </header>
  );
}
