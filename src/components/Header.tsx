import { collections } from "@/lib/products";
import { CartLink } from "./CartLink";
import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";
import { SearchBox } from "./SearchBox";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./Header.module.css";

export function Header() {
  const links = collections.map(({ slug, name }) => ({ slug, name }));
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Logo />
        <nav aria-label="Main" className={styles.nav}>
          <NavLinks links={links} saleClass={styles.sale} />
        </nav>
        <SearchBox />
        <div className={styles.actions}>
          <ThemeToggle />
          <CartLink />
        </div>
      </div>
      <nav aria-label="Categories" className={styles.rail}>
        <NavLinks links={links} linkClass="chip" saleClass={styles.sale} />
      </nav>
    </header>
  );
}
