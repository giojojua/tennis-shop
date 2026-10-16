import type { Metadata } from "next";
import { CartView } from "@/components/CartView";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <main className="container" style={{ paddingBlock: "clamp(16px, 4vw, 48px) clamp(40px, 8vw, 96px)" }}>
      <h1 className="display h1" style={{ marginBottom: "clamp(18px, 3vw, 32px)" }}>Your cart</h1>
      <CartView />
    </main>
  );
}
