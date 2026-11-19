import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import styles from "@/components/AuthForm.module.css";
import { dict, isLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/register">): Promise<Metadata> {
  const { lang } = await params;
  return { title: isLang(lang) ? dict[lang].account.registerTitle : undefined, robots: { index: false } };
}

export default async function Page({ params }: PageProps<"/[lang]/register">) {
  const { lang } = await params;
  const t = dict[isLang(lang) ? lang : "ka"].account;
  return (
    <main className={`container ${styles.page}`}>
      <div className={styles.head}>
        <h1 className="display h1">{t.registerTitle}</h1>
        <p>{t.registerLead}</p>
      </div>
      <AuthForm mode="register" />
    </main>
  );
}
