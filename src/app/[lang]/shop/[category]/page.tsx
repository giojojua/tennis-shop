import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Catalog } from "@/components/Catalog";
import { isLang } from "@/lib/i18n";
import { catalogue, getCollection } from "@/lib/products";

export const generateStaticParams = () => {
  const { collections, brandCollections } = catalogue();
  return [...collections, ...brandCollections].map((c) => ({ category: c.slug }));
};

export async function generateMetadata({ params }: PageProps<"/[lang]/shop/[category]">): Promise<Metadata> {
  const { lang, category } = await params;
  return { title: isLang(lang) ? getCollection(category, lang)?.name : undefined };
}

export default async function CategoryPage({ params }: PageProps<"/[lang]/shop/[category]">) {
  const { lang, category } = await params;
  if (!isLang(lang)) notFound();
  const collection = getCollection(category, lang);
  if (!collection) notFound();
  return <Catalog lang={lang} collection={collection} />;
}
