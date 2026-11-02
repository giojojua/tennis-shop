import Link from "next/link";
import { dict, href, type Lang } from "@/lib/i18n";
import { infoPage, infoSlugs, type InfoSlug } from "@/lib/pages";
import styles from "./InfoPageView.module.css";

/** A help or legal page: the help pages listed beside it (a swipe row on phones), then its sections. */
export function InfoPageView({ lang, slug }: { lang: Lang; slug: InfoSlug }) {
  const t = dict[lang];
  const page = infoPage(slug, lang);
  const names: Record<InfoSlug, string> = {
    shipping: t.footer.shipping,
    "size-guide": t.footer.grip,
    contact: t.footer.contact,
    privacy: t.footer.privacy,
    terms: t.footer.terms,
  };

  return (
    <main className="container" style={{ paddingBlock: "clamp(12px, 3vw, 32px) clamp(48px, 8vw, 96px)" }}>
      <nav aria-label={t.nav.breadcrumb} className="muted" style={{ fontSize: 14 }}>
        <Link href={href(lang)}>{t.nav.home}</Link> / {page.title}
      </nav>

      <div className={styles.layout}>
        <nav aria-label={t.footer.help} className={styles.side}>
          {infoSlugs.map((s) => (
            <Link key={s} href={href(lang, `/${s}`)} aria-current={s === slug ? "page" : undefined}>
              {names[s]}
            </Link>
          ))}
        </nav>

        <article className={styles.article}>
          <header className={styles.head}>
            <h1 className="display h1">{page.title}</h1>
            <p className={styles.lead}>{page.lead}</p>
            {page.updated && <p className="muted" style={{ margin: 0, fontSize: 14 }}>{page.updated}</p>}
          </header>

          {page.blocks.map((b, i) => {
            if ("h" in b) return <h2 key={i} className={styles.h2}>{b.h}</h2>;
            if ("p" in b) return <p key={i} className={styles.p}>{b.p}</p>;
            if ("list" in b) return <ul key={i} className={styles.list}>{b.list.map((li) => <li key={li}>{li}</li>)}</ul>;
            const { caption, head, rows } = b.table;
            const keyValue = head.every((h) => !h);
            return (
              <div key={i} className={`card ${styles.tableWrap}`}>
                <table className={styles.table}>
                  <caption>{caption}</caption>
                  {!keyValue && (
                    <thead>
                      <tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
                    </thead>
                  )}
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.join()}>
                        {r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </article>
      </div>
    </main>
  );
}
