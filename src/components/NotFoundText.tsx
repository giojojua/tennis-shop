"use client";

import Link from "next/link";
import { href } from "@/lib/i18n";
import { useLang } from "./LangProvider";

const texts = {
  ka: { title: "გვერდი ვერ მოიძებნა.", back: "მაღაზიაში დაბრუნება" },
  en: { title: "This page could not be found.", back: "Back to the shop" },
};

/** 404 message in the page's language. */
export function NotFoundText() {
  const { lang } = useLang();
  const t = texts[lang];
  return (
    <>
      <h1 className="display h1">404</h1>
      <p style={{ margin: 0, fontSize: 20 }}>{t.title}</p>
      <Link href={href(lang, "/shop")} className="btn btn-solid">{t.back}</Link>
    </>
  );
}
