// Wilson and Luxilon: wilson.com is a Shopify store with a public products feed.
import { get } from "../lib.mjs";

export const brands = ["Wilson", "Luxilon"];
export const source = "wilson.com";

/** Every product on wilson.com, trimmed to what matching needs. */
export async function fetchCatalogue() {
  const all = [];
  for (let page = 1; page < 80; page++) {
    const { products } = await get(`https://www.wilson.com/products.json?limit=250&page=${page}`);
    if (!products?.length) break;
    for (const p of products) {
      if (!p.images?.length || !p.product_type?.startsWith("Racquet Sports")) continue;
      all.push({
        title: p.title,
        type: p.product_type,
        page: `https://www.wilson.com/products/${p.handle}`,
        options: (p.options ?? []).map((o) => o.name),
        variants: p.variants.map((v) => ({ id: v.id, title: v.title, sku: v.sku, options: [v.option1, v.option2, v.option3].filter(Boolean) })),
        images: p.images.map((im) => ({ src: im.src.split("?")[0], alt: im.alt ?? "", variants: im.variant_ids ?? [] })),
      });
    }
  }
  return all;
}
