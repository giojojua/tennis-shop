import { useSyncExternalStore } from "react";
import type { CartItem } from "./cart-item";

export type { CartItem };
export type CartLine = CartItem & { qty: number; option?: string };

// v2: prices are in lari now; carts saved with euro prices are dropped.
const KEY = "baseline-cart-v2";
const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let lines: CartLine[] | null = null;

function read(): CartLine[] {
  if (lines === null) {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]") as CartLine[];
      lines = saved.filter((l) => l.name && typeof l.price === "number"); // drop lines from older cart formats
    } catch {
      lines = [];
    }
  }
  return lines;
}

function write(next: CartLine[]) {
  lines = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => void listeners.delete(notify);
}

export const cart = {
  add(item: CartItem, qty = 1, option?: string) {
    const current = read();
    const hit = current.find((l) => l.slug === item.slug && l.option === option);
    write(hit ? current.map((l) => (l === hit ? { ...l, qty: l.qty + qty } : l)) : [...current, { ...item, qty, option }]);
  },
  setQty(index: number, qty: number) {
    write(read().map((l, i) => (i === index ? { ...l, qty: Math.min(9, Math.max(1, qty)) } : l)));
  },
  remove(index: number) {
    write(read().filter((_, i) => i !== index));
  },
};

/** Cart lines, persisted in localStorage and shared across components. */
export function useCart() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
