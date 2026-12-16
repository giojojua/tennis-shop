import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DetailsForm, PasswordForm } from "@/components/ProfileForms";
import { logout } from "@/lib/auth-actions";
import { dict, href, isLang, type Lang } from "@/lib/i18n";
import { currentUser } from "@/lib/session";
import styles from "./page.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/account">): Promise<Metadata> {
  const { lang } = await params;
  return { title: isLang(lang) ? dict[lang].account.profile : undefined, robots: { index: false } };
}

export default async function AccountPage({ params }: PageProps<"/[lang]/account">) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "ka";
  return (
    <main className={`container ${styles.page}`}>
      <Suspense fallback={<div className={styles.loading} aria-busy="true" />}>
        <Profile lang={lang} />
      </Suspense>
    </main>
  );
}

/** The profile: edit your name, email and password. Orders have their own page (account menu). */
async function Profile({ lang }: { lang: Lang }) {
  const user = await currentUser();
  if (!user) redirect(href(lang, "/login"));
  const t = dict[lang].account;
  const since = new Intl.DateTimeFormat(lang === "ka" ? "ka-GE" : "en-GB", { month: "long", year: "numeric" }).format(user.createdAt);

  return (
    <>
      <div className={styles.top}>
        <header className={styles.head}>
          <p className="muted">{t.title}</p>
          <h1 className="display h1">{t.hello(user.firstName || user.name)}</h1>
          <p className="muted">{t.memberSince(since)}</p>
        </header>
        <form action={logout}>
          <input type="hidden" name="lang" value={lang} />
          <button type="submit" className={`btn ${styles.signOut}`}>{t.signOut}</button>
        </form>
      </div>

      <div className={styles.grid}>
        <section className={`card ${styles.panel}`}>
          <DetailsForm user={{ firstName: user.firstName, lastName: user.lastName, email: user.email }} />
        </section>
        <section className={`card ${styles.panel}`}>
          <PasswordForm />
        </section>
      </div>
    </>
  );
}
