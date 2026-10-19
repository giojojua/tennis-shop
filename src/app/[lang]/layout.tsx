import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DM_Sans, Noto_Sans_Georgian, Unbounded } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LangProvider } from "@/components/LangProvider";
import { dict, href, isLang, langs } from "@/lib/i18n";
import "../globals.css";

const display = Unbounded({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--font-unbounded" });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
// Unbounded and DM Sans have no Georgian letters; these fill in for them.
const georgian = Noto_Sans_Georgian({ subsets: ["georgian"], variable: "--font-georgian" });

export const generateStaticParams = () => langs.map((lang) => ({ lang }));

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = dict[lang].meta;
  return {
    title: { default: t.title, template: "%s · Baseline" },
    description: t.description,
    alternates: { languages: { ka: href("ka"), en: href("en"), "x-default": href("ka") } },
  };
}

// Sets the theme before first paint to avoid a flash of the wrong mode.
const themeScript = `try{document.documentElement.dataset.theme=localStorage.theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch(e){}`;

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} className={`${display.variable} ${body.variable} ${georgian.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <LangProvider lang={lang}>
          <Header lang={lang} />
          {children}
          <Footer lang={lang} />
        </LangProvider>
      </body>
    </html>
  );
}
