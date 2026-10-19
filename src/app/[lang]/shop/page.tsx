import type { Metadata } from "next";
import { Catalog } from "@/components/Catalog";
import { dict, isLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/shop">): Promise<Metadata> {
  const { lang } = await params;
  return { title: isLang(lang) ? dict[lang].meta.shop : undefined };
}

export default async function ShopPage({ params }: PageProps<"/[lang]/shop">) {
  const { lang } = await params;
  return <Catalog lang={isLang(lang) ? lang : "ka"} />;
}
