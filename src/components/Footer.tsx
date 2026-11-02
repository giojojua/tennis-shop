import Link from "next/link";
import { dict, href, type Lang } from "@/lib/i18n";
import { catalogue } from "@/lib/products";
import styles from "./Footer.module.css";

export function Footer({ lang }: { lang: Lang }) {
  const t = dict[lang].footer;
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.signup}>
          <p className="display" style={{ fontSize: 30, color: "#fff" }}>{t.title}</p>
          <p>{t.text}</p>
          <form className={styles.form}>
            <label htmlFor="email" className="sr-only">{t.email}</label>
            <input id="email" type="email" placeholder="you@example.com" required />
            <button type="submit" className="btn btn-accent">{t.subscribe}</button>
          </form>
        </div>
        <nav aria-label={t.shop} className={styles.links}>
          <strong>{t.shop}</strong>
          {catalogue(lang).collections.map((c) => (
            <Link key={c.slug} href={href(lang, `/shop/${c.slug}`)}>{c.name}</Link>
          ))}
        </nav>
        <nav aria-label={t.help} className={styles.links}>
          <strong>{t.help}</strong>
          <Link href={href(lang, "/shipping")}>{t.shipping}</Link>
          <Link href={href(lang, "/size-guide")}>{t.grip}</Link>
          <Link href={href(lang, "/contact")}>{t.contact}</Link>
        </nav>
      </div>
      <div className={`container ${styles.legal}`}>
        <span>{t.copyright}</span>
        <nav aria-label={`${t.privacy} · ${t.terms}`} className={styles.legalLinks}>
          <Link href={href(lang, "/privacy")}>{t.privacy}</Link>
          <span aria-hidden="true">·</span>
          <Link href={href(lang, "/terms")}>{t.terms}</Link>
        </nav>
      </div>
    </footer>
  );
}
