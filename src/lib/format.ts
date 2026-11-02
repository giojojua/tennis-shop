import type { Lang } from "./i18n";

/**
 * The catalogue's source prices are Tennis Warehouse Europe's, in euros.
 * The shop sells in Georgian lari: each price is converted at this rate and
 * rounded to a whole lari. Update the rate here to reprice the whole shop.
 */
export const EUR_TO_GEL = 2.91; // National Bank of Georgia, 3 Nov 2026: 2.9108
export const toGel = (eur: number) => Math.round(eur * EUR_TO_GEL);

/** Flat delivery charge on every order, in lari. */
export const SHIPPING_GEL = 17;

/** Lari, the way each language writes it: Georgian "1 299 ₾", English "₾1,299". */
export const gel = (n: number, lang: Lang) => {
  const digits = new Intl.NumberFormat(lang === "ka" ? "ka-GE" : "en-GB", {
    minimumFractionDigits: n % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(n);
  return lang === "ka" ? `${digits} ₾` : `₾${digits}`;
};
