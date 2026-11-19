import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { logout } from "@/lib/auth-actions";
import { dict, href, isLang, type Lang } from "@/lib/i18n";
import { currentUser } from "@/lib/session";
import styles from "./page.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/account">): Promise<Metadata> {
  const { lang } = await params;
  return { title: isLang(lang) ? dict[lang].account.title : undefined, robots: { index: false } };
}

export default async function AccountPage({ params }: PageProps<"/[lang]/account">) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "ka";
  return (
    <main className={`container ${styles.page}`}>
      <Suspense fallback={<div className={styles.loading} aria-busy="true" />}>
        <Account lang={lang} />
      </Suspense>
    </main>
  );
}

/** Reads the sign-in cookie, so it renders per request; not signed in → the sign-in page. */
async function Account({ lang }: { lang: Lang }) {
  const user = await currentUser();
  if (!user) redirect(href(lang, "/login"));
  const t = dict[lang].account;
  const since = new Intl.DateTimeFormat(lang === "ka" ? "ka-GE" : "en-GB", { month: "long", year: "numeric" }).format(user.createdAt);

  return (
    <>
      <header className={styles.head}>
        <p className="muted">{t.title}</p>
        <h1 className="display h1">{t.hello(user.name)}</h1>
        <p className="muted">{t.memberSince(since)}</p>
      </header>

      <div className={styles.grid}>
        <section className={`card ${styles.panel}`} aria-labelledby="details">
          <h2 id="details">{t.details}</h2>
          <dl className={styles.list}>
            <div><dt className="muted">{t.name}</dt><dd>{user.name}</dd></div>
            <div><dt className="muted">{t.email}</dt><dd>{user.email}</dd></div>
          </dl>
          <form action={logout}>
            <input type="hidden" name="lang" value={lang} />
            <button type="submit" className={`btn ${styles.signOut}`}>{t.signOut}</button>
          </form>
        </section>

        <section className={`card ${styles.panel}`} aria-labelledby="orders">
          <h2 id="orders">{t.orders}</h2>
          <p className="muted" style={{ margin: 0 }}>{t.noOrders}</p>
        </section>
      </div>
    </>
  );
}
