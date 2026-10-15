import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Catalog } from "@/components/Catalog";
import { brandCollections, collections, getCollection } from "@/lib/products";

export const generateStaticParams = () => [...collections, ...brandCollections].map((c) => ({ category: c.slug }));

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  return { title: getCollection((await params).category)?.name };
}

export default async function CategoryPage({ params }: PageProps<"/shop/[category]">) {
  const collection = getCollection((await params).category);
  if (!collection) notFound();
  return <Catalog collection={collection} />;
}
