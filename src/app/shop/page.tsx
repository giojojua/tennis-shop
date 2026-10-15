import type { Metadata } from "next";
import { Catalog } from "@/components/Catalog";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage() {
  return <Catalog />;
}
