import Link from "next/link";
import { href, type Lang } from "@/lib/i18n";

export function Logo({ lang, size = 26 }: { lang: Lang; size?: number }) {
  return (
    <Link href={href(lang)} style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
        <circle cx="15" cy="15" r="14" fill="var(--accent)" />
        <path d="M5 7c7 4 7 12 0 16M25 7c-7 4-7 12 0 16" fill="none" stroke="var(--ink)" strokeWidth="2" />
      </svg>
      <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 18 }}>Baseline</span>
    </Link>
  );
}
