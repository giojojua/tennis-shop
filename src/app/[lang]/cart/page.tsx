import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { dict, isLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/cart">): Promise<Metadata> {
  const { lang } = await params;
  return { title: isLang(lang) ? dict[lang].meta.cart : undefined };
}

export default async function CartPage({ params }: PageProps<"/[lang]/cart">) {
  const { lang } = await params;
  const t = dict[isLang(lang) ? lang : "ka"].cart;
  return (
    <main className="container" style={{ paddingBlock: "clamp(16px, 4vw, 48px) clamp(40px, 8vw, 96px)" }}>
      <h1 className="display h1" style={{ marginBottom: "clamp(18px, 3vw, 32px)" }}>{t.title}</h1>
      <CartView />
    </main>
  );
}
