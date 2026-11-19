"use client";

import Link from "next/link";
import { href } from "@/lib/i18n";
import { useLang } from "./LangProvider";
import styles from "./Header.module.css";

/** Person icon in the header: the account page (which sends you to sign in when you aren't). */
export function AccountLink() {
  const { lang, t } = useLang();
  return (
    <Link href={href(lang, "/account")} className={styles.icon} aria-label={t.account.link} title={t.account.link}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
      </svg>
    </Link>
  );
}
