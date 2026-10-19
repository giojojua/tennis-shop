"use client";

import { useLang } from "./LangProvider";

const box = { display: "flex", alignItems: "center", height: 54, border: "1.5px solid var(--line)", borderRadius: 999 } as const;
const btn = { width: 48, height: "100%", border: 0, background: "none", fontSize: 20, fontWeight: 700, cursor: "pointer" } as const;

export function QtyStepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const { t } = useLang();
  return (
    <div role="group" aria-label={t.product.quantity} style={box}>
      <button type="button" style={btn} aria-label={t.product.decrease} onClick={() => onChange(Math.max(1, value - 1))}>−</button>
      <span aria-live="polite" style={{ minWidth: 24, textAlign: "center", fontWeight: 800 }}>{value}</span>
      <button type="button" style={btn} aria-label={t.product.increase} onClick={() => onChange(Math.min(9, value + 1))}>+</button>
    </div>
  );
}
