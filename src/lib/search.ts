import { products, type Kind, type Product } from "./products";

const words: Record<Kind, string> = {
  racket: "racket rackets racquet racquets frame",
  shoe: "shoe shoes sneaker sneakers trainers footwear",
  ball: "ball balls can tube",
  string: "string strings strung gut",
  bag: "bag bags backpack",
};

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ'’]/g, "") // accents and apostrophes: "Men's" → "mens"
    .replace(/[^a-z0-9.+]+/g, " ")
    .trim();

// Built once per server: one lowercase string per product.
const index = products.map((p) => ({
  p,
  title: ` ${normalize(`${p.brand ?? ""} ${p.name}`)} `,
  text: ` ${normalize([p.brand, p.name, p.line, p.spec, words[p.kind], p.gender && `${p.gender} ${p.gender}s`].join(" "))} `,
}));

/** Every query word must start a word in the product. Whole-word hits in the brand or name rank first. */
export function search(query: string): Product[] {
  const terms = normalize(query).split(" ").filter(Boolean);
  if (!terms.length) return [];

  return index
    .filter(({ text }) => terms.every((t) => text.includes(` ${t}`)))
    .map(({ p, title }) => ({ p, score: terms.reduce((s, t) => s + (title.includes(` ${t} `) ? 2 : title.includes(` ${t}`) ? 1 : 0), 0) }))
    .sort((a, b) => b.score - a.score)
    .map(({ p }) => p);
}
