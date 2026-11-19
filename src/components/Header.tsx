import { catalogue } from "@/lib/products";
import { dict, type Lang } from "@/lib/i18n";
import { AccountLink } from "./AccountLink";
import { CartLink } from "./CartLink";
import { LangSwitch } from "./LangSwitch";
import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";
import { SearchBox } from "./SearchBox";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./Header.module.css";

export function Header({ lang }: { lang: Lang }) {
  const t = dict[lang].nav;
  const links = catalogue(lang).collections.map(({ slug, name }) => ({ slug, name }));
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Logo lang={lang} />
        <nav aria-label={t.main} className={styles.nav}>
          <NavLinks links={links} saleClass={styles.sale} />
        </nav>
        <SearchBox />
        <div className={styles.actions}>
          <LangSwitch />
          <ThemeToggle />
          <AccountLink />
          <CartLink />
        </div>
      </div>
      <nav aria-label={t.categories} className={styles.rail}>
        <NavLinks links={links} linkClass="chip" saleClass={styles.sale} />
      </nav>
    </header>
  );
}
