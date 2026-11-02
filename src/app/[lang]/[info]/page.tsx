import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InfoPageView } from "@/components/InfoPageView";
import { isLang } from "@/lib/i18n";
import { infoPage, infoSlugs, isInfoSlug } from "@/lib/pages";

// Shipping & returns, Size guide, Contact, Privacy and Terms
export const generateStaticParams = () => infoSlugs.map((info) => ({ info }));

export async function generateMetadata({ params }: PageProps<"/[lang]/[info]">): Promise<Metadata> {
  const { lang, info } = await params;
  if (!isLang(lang) || !isInfoSlug(info)) return {};
  const page = infoPage(info, lang);
  return { title: page.title, description: page.lead };
}

export default async function InfoRoute({ params }: PageProps<"/[lang]/[info]">) {
  const { lang, info } = await params;
  if (!isLang(lang) || !isInfoSlug(info)) notFound();
  return <InfoPageView lang={lang} slug={info} />;
}
