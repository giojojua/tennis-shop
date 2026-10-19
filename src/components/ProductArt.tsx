import type { Kind } from "@/lib/products";

const STRINGS = "M30 36v72M45 22v100M60 18v108M75 22v100M90 36v72M33 32h54M23 52h74M20 72h80M23 92h74M33 112h54";

/** Drawn illustration for products without a photo. `paint` fills shoes and bags with the product's colour. */
export function ProductArt({ kind, className, paint }: { kind: Kind; className?: string; paint?: string }) {
  const common = { className, "aria-hidden": true, fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;

  switch (kind) {
    case "racket":
      return (
        <svg viewBox="0 0 120 240" {...common} style={{ height: "70%", rotate: "-22deg" }}>
          <ellipse cx="60" cy="72" rx="46" ry="60" strokeWidth="7" />
          <path d={STRINGS} strokeWidth="2" opacity="0.6" />
          <path d="M40 124l16 36M80 124l-16 36" strokeWidth="7" />
          <rect x="53" y="160" width="14" height="72" rx="5" strokeWidth="7" />
        </svg>
      );
    case "shoe":
      return (
        <svg viewBox="0 0 160 100" {...common} strokeWidth="4.5" style={{ width: "72%", rotate: "-10deg" }}>
          <path d="M12 72c0-18 16-28 36-32l24-10c12 16 34 22 60 26 14 2 18 10 16 20H12z" fill={paint ?? "var(--bg)"} />
          <path d="M12 76h136l-2 10H14z" fill="currentColor" />
          <path d="M66 38l8 12M76 34l8 14M86 36l6 14" strokeWidth="3.5" />
        </svg>
      );
    case "ball":
      return (
        <svg viewBox="0 0 180 120" aria-hidden="true" className={className} style={{ width: "72%" }}>
          {[52, 128].map((cx, i) => (
            <g key={cx} transform={`translate(${cx} ${i ? 58 : 66})`}>
              <circle r="40" fill="var(--accent)" />
              <path d="M-32-26c22 14 22 38 0 52M32-26c-22 14-22 38 0 52" fill="none" stroke="#fff" strokeWidth="4" />
            </g>
          ))}
        </svg>
      );
    case "string":
      return (
        <svg viewBox="0 0 120 120" {...common} strokeWidth="4" style={{ width: "55%" }}>
          <circle cx="60" cy="60" r="48" />
          <circle cx="60" cy="60" r="38" />
          <circle cx="60" cy="60" r="28" />
          <circle cx="60" cy="60" r="12" strokeWidth="6" />
        </svg>
      );
    case "bag":
      return (
        <svg viewBox="0 0 160 100" {...common} strokeWidth="4.5" style={{ width: "70%" }}>
          <rect x="14" y="30" width="132" height="60" rx="28" fill={paint ?? "none"} />
          <path d="M54 30c0-18 52-18 52 0M40 60h80" />
        </svg>
      );
  }
}
