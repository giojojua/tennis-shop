import type { Metadata } from "next";
import { CartView } from "@/components/CartView";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <main className="container" style={{ paddingBlock: "48px 96px" }}>
      <h1 className="display h1" style={{ marginBottom: 32 }}>Your cart</h1>
      <CartView />
    </main>
  );
}
