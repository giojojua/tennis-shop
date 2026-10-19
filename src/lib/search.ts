import { defaultLang, type Lang } from "./i18n";
import { catalogue, getProduct, type Kind, type Product } from "./products";

// Words people type for each kind of product, in both languages.
const words: Record<Kind, string> = {
  racket: "racket rackets racquet racquets frame ჩოგანი ჩოგნები ჩოგნის",
  shoe: "shoe shoes sneaker sneakers trainers footwear ფეხსაცმელი ბოტასი კედები",
  ball: "ball balls can tube ბურთი ბურთები",
  string: "string strings strung gut სიმი სიმები",
  bag: "bag bags backpack ჩანთა ჩანთები ზურგჩანთა",
};
const genders = { Men: "men mens man მამაკაცი მამაკაცის კაცი", Women: "women womens woman ქალი ქალის" };

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ'’]/g, "") // accents and apostrophes: "Men's" → "mens"
    .replace(/[^a-z0-9.+ა-ჿ]+/g, " ") // keep Latin, digits and Georgian letters
    .trim();

// Built once per server: one lowercase string per product, with the specs in both languages.
const index = catalogue("en").products.map((p) => {
  const ka = getProduct(p.slug, "ka")!;
  return {
    slug: p.slug,
    title: ` ${normalize(`${p.brand ?? ""} ${p.name}`)} `,
    text: ` ${normalize([p.brand, p.name, p.line, p.spec, ka.spec, words[p.kind], p.gender && genders[p.gender]].join(" "))} `,
  };
});

/** Every query word must start a word in the product. Whole-word hits in the brand or name rank first. */
export function search(query: string, lang: Lang = defaultLang): Product[] {
  const terms = normalize(query).split(" ").filter(Boolean);
  if (!terms.length) return [];

  return index
    .filter(({ text }) => terms.every((t) => text.includes(` ${t}`)))
    .map(({ slug, title }) => ({ slug, score: terms.reduce((s, t) => s + (title.includes(` ${t} `) ? 2 : title.includes(` ${t}`) ? 1 : 0), 0) }))
    .sort((a, b) => b.score - a.score)
    .map(({ slug }) => getProduct(slug, lang)!);
}
