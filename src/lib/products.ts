import ballData from "@/data/balls.json";
import photoData from "@/data/photos.json";
import bagData from "@/data/bags.json";
import racketData from "@/data/rackets.json";
import shoeData from "@/data/shoes.json";
import stringData from "@/data/strings.json";

// Server-side catalogue. Client components should only `import type` from here
// so the product JSON never ships to the browser.

export type Kind = "racket" | "shoe" | "ball" | "string" | "bag";
export type Tone = "court" | "clay" | "ink" | "soft" | "blue" | "photo";

export type Product = {
  slug: string;
  name: string;
  kind: Kind;
  spec: string;
  price: number;
  was?: number;
  badge?: string;
  tone: Tone;
  colors: string[];
  description: string;
  brand?: string;
  line?: string;
  junior?: boolean;
  gender?: "Men" | "Women";
  image?: string;
  specs?: Record<string, string>;
};

/** The fields a product card needs — what list pages send to the browser. */
export type CardProduct = Omit<Product, "description" | "specs" | "line">;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const toCard = ({ description, specs, line, ...card }: Product): CardProduct => card;

export type Collection = {
  slug: string;
  name: string;
  note: string;
  match: (p: Product) => boolean;
};

const brandTone: Record<string, Tone> = {
  Wilson: "ink", Head: "court", Yonex: "blue", Babolat: "clay", Prince: "soft", Dunlop: "ink",
  Luxilon: "clay", Nike: "ink", Adidas: "soft", Asics: "blue", On: "court",
};
// Photos are files in public/products/, listed in src/data/photos.json (see scripts/photos).
const photos: Record<string, { src: string }> = photoData;
const photo = (id: string) => photos[id]?.src;
const tone = (brand: string, id: string): Tone => (photo(id) ? "photo" : (brandTone[brand] ?? "soft"));
const spec = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" · ");

const rackets = racketData.rackets.map((r): Product => ({
  slug: r.id,
  name: r.name,
  kind: "racket",
  brand: r.brand,
  line: r.line,
  junior: r.category === "junior",
  spec: spec(r.brand, r.category === "junior" && "Junior", r.preStrung && "Pre-strung"),
  price: r.price,
  image: photo(r.id),
  tone: tone(r.brand, r.id),
  colors: [],
  description: r.category === "junior"
    ? "A junior racket sized for young players, light and easy to swing."
    : r.preStrung
      ? "Comes pre-strung and ready to play straight out of the box."
      : "Strung to your chosen string and tension.",
  specs: {
    Brand: r.brand,
    Line: r.line,
    Category: r.category === "junior" ? "Junior" : "Adult",
    Strung: r.preStrung ? "Pre-strung" : "Strung to order",
  },
}));

const shoes = shoeData.shoes.map((s): Product => ({
  slug: s.id,
  name: s.name,
  kind: "shoe",
  brand: s.brand,
  line: s.line,
  gender: s.gender as Product["gender"],
  spec: spec(s.brand, s.surface),
  price: s.price,
  image: photo(s.id),
  tone: tone(s.brand, s.id),
  colors: [],
  description: `${s.brand} ${s.line} for ${s.gender.toLowerCase()}${s.surface ? `, with a ${s.surface.toLowerCase()} outsole` : ""}. Colour: ${s.colour}.`,
  specs: { Brand: s.brand, Model: s.line, For: s.gender, Court: s.surface ?? "Lifestyle", Colour: s.colour },
}));

const ballCount = (name: string) => {
  const crate = name.match(/(\d+) x (\d+) Ball/);
  if (crate) return +crate[1] * +crate[2];
  const n = +(name.match(/(\d+) Balls?/)?.[1] ?? 0);
  const packs = name.includes("Bi-Pack") ? 2 : +(name.match(/Ball (\d+)-Pack/)?.[1] ?? 1);
  return n * packs;
};

const balls = ballData.balls.map((b): Product => {
  const count = ballCount(b.name);
  return {
    slug: b.id,
    name: b.name,
    kind: "ball",
    brand: b.brand,
    line: b.line,
    junior: b.junior,
    spec: spec(b.brand, count > 0 && `${count} balls`, b.junior && "Junior"),
    price: b.price,
    image: photo(b.id),
    tone: tone(b.brand, b.id),
    colors: [],
    description: b.junior
      ? "Low-compression balls that bounce slower and lower, for young players on smaller courts."
      : "Pressurised tennis balls with a consistent bounce, match after match.",
    specs: { Brand: b.brand, ...(count > 0 && { Balls: String(count) }), Player: b.junior ? "Junior" : "Adult" },
  };
});

const bags = bagData.bags.map((b): Product => {
  const holds = b.name.match(/(\d+)\s?(?:R\b|Pack\b)/)?.[1];
  return {
    slug: b.id,
    name: b.name,
    kind: "bag",
    brand: b.brand,
    line: b.line,
    junior: b.junior,
    spec: spec(b.brand, holds ? `Holds ${holds} rackets` : /backpack|racqpack/i.test(b.name) && "Backpack"),
    price: b.price,
    image: photo(b.id),
    tone: tone(b.brand, b.id),
    colors: [],
    description: holds
      ? `Carries up to ${holds} rackets, with room for shoes, balls and the rest of your kit.`
      : "Built for the trip to the court, with space for a racket and your essentials.",
    specs: { Brand: b.brand, ...(holds && { Rackets: holds }) },
  };
});

const reelRackets: Record<string, number> = { "Reel 100m": 8, "Reel 120m": 10, "Reel 200m": 16, "Reel 220m": 18 };

const strings = stringData.strings.map((s): Product => ({
  slug: s.id,
  name: s.name,
  kind: "string",
  brand: s.brand,
  line: s.line,
  spec: spec(s.brand, s.gauge, s.pack),
  price: s.price,
  image: photo(s.id),
  tone: tone(s.brand, s.id),
  colors: [],
  description: s.pack === "Set"
    ? "One set — enough to string a single racket."
    : `A ${s.pack.replace("Reel ", "")} reel — enough for about ${reelRackets[s.pack] ?? 16} rackets.`,
  specs: { Brand: s.brand, Family: s.line, ...(s.gauge && { Gauge: s.gauge }), Length: s.pack },
}));

export const products: Product[] = [...rackets, ...shoes, ...balls, ...strings, ...bags];

const brandsOf = (list: Product[]) => [...new Set(list.map((p) => p.brand!))];
const note = (list: Product[], noun: string) => `${list.length} ${noun} from ${brandsOf(list).length} brands`;

export const collections: Collection[] = [
  { slug: "rackets", name: "Rackets", note: note(rackets, "rackets"), match: (p) => p.kind === "racket" },
  { slug: "shoes", name: "Shoes", note: note(shoes, "shoes"), match: (p) => p.kind === "shoe" },
  { slug: "balls", name: "Balls", note: note(balls, "ball packs"), match: (p) => p.kind === "ball" },
  { slug: "strings", name: "Strings", note: note(strings, "strings"), match: (p) => p.kind === "string" },
  { slug: "bags", name: "Bags", note: note(bags, "bags"), match: (p) => p.kind === "bag" },
  { slug: "sale", name: "Sale", note: "Last season, less", match: (p) => p.was !== undefined },
];

export const brandCollections: Collection[] = brandsOf(products).map((brand) => ({
  slug: brand.toLowerCase(),
  name: brand,
  note: `${products.filter((p) => p.brand === brand).length} products`,
  match: (p) => p.brand === brand,
}));

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getCollection = (slug: string) => [...collections, ...brandCollections].find((c) => c.slug === slug);
