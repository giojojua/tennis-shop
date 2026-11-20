import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { dict, href, isLang, type Lang } from "@/lib/i18n";
import { currentUser } from "@/lib/session";
import styles from "../page.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/account/orders">): Promise<Metadata> {
  const { lang } = await params;
  return { title: isLang(lang) ? dict[lang].account.orders : undefined, robots: { index: false } };
}

export default async function OrdersPage({ params }: PageProps<"/[lang]/account/orders">) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "ka";
  return (
    <main className={`container ${styles.page}`}>
      <Suspense fallback={<div className={styles.loading} aria-busy="true" />}>
        <Orders lang={lang} />
      </Suspense>
    </main>
  );
}

/** Orders will be listed here once there's a checkout; for now it's the empty state. */
async function Orders({ lang }: { lang: Lang }) {
  if (!(await currentUser())) redirect(href(lang, "/login"));
  const t = dict[lang];
  return (
    <>
      <header className={styles.head}>
        <p className="muted">
          <Link href={href(lang, "/account")}>{t.account.title}</Link>
        </p>
        <h1 className="display h1">{t.account.orders}</h1>
      </header>
      <section className={`card ${styles.panel} ${styles.empty}`}>
        <p className="muted" style={{ margin: 0 }}>{t.account.noOrders}</p>
        <div>
          <Link href={href(lang, "/shop")} className="btn btn-solid">{t.cart.start}</Link>
        </div>
      </section>
    </>
  );
}
