"use client";

import { createContext, useContext } from "react";
import { defaultLang, dict, type Lang } from "@/lib/i18n";

const LangContext = createContext<Lang>(defaultLang);

/** Makes the page's language available to client components. */
export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

/** The current language and its texts. */
export function useLang() {
  const lang = useContext(LangContext);
  return { lang, t: dict[lang] };
}
