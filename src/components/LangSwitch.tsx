"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { dict, switchLang } from "@/lib/i18n";
import { useLang } from "./LangProvider";
import styles from "./Header.module.css";

/** Two-letter switch to the same page in the other language (ქა ↔ EN). */
function Switch() {
  const { lang } = useLang();
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const other = lang === "ka" ? "en" : "ka";
  const t = dict[other];
  return (
    <Link
      href={switchLang(pathname, other) + (query ? `?${query}` : "")}
      className={styles.lang}
      hrefLang={other}
      lang={other}
      aria-label={t.switchTo}
      title={t.langName}
      scroll={false}
    >
      {t.langShort}
    </Link>
  );
}

export function LangSwitch() {
  // Search params are only known in the browser on static pages
  return (
    <Suspense fallback={<Fallback />}>
      <Switch />
    </Suspense>
  );
}

function Fallback() {
  const { lang } = useLang();
  const other = lang === "ka" ? "en" : "ka";
  return <span className={styles.lang} lang={other}>{dict[other].langShort}</span>;
}
