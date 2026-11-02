import ballData from "@/data/balls.json";
import photoData from "@/data/photos.json";
import bagData from "@/data/bags.json";
import racketData from "@/data/rackets.json";
import shoeData from "@/data/shoes.json";
import stringData from "@/data/strings.json";
import { swatch, trailingColour } from "./colours";
import { toGel } from "./format";
import { shoeSizes } from "./pages";
import { defaultLang, type Lang } from "./i18n";

// Server-side catalogue, built once per language. Client components should only
// `import type` from here so the product JSON never ships to the browser.
// Product names, brands and colour names are the brands' own and stay as they are;
// everything we write (specs, descriptions, categories) is translated.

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
  /** Filter key; shown translated. */
  gender?: "Men" | "Women";
  /** First photo, used on cards and in the cart. */
  image?: string;
  /** Every photo of this colourway (empty when there's none). */
  images: string[];
  /** Colour name, e.g. "White/Volt Energy", and its swatch colours. */
  colour?: string;
  swatch?: string[];
  /** The same model in each colour it comes in (this one included). */
  colours?: ColourOption[];
  specs?: Record<string, string>;
  /** Shoes: the EU sizes it comes in. */
  sizes?: string[];
};

export type ColourOption = { slug: string; name: string; swatch: string[]; image?: string };

/** The fields a product card needs — what list pages send to the browser. */
export type CardProduct = Omit<Product, "description" | "specs" | "line" | "images" | "colour" | "colours" | "sizes">;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const toCard = ({ description, specs, line, images, colour, colours, sizes, ...card }: Product): CardProduct => card;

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
const photos: Record<string, { images: string[] }> = photoData;
const photo = (id: string) => photos[id]?.images[0];
const gallery = (id: string) => photos[id]?.images ?? [];
const tone = (brand: string, id: string): Tone => (photo(id) ? "photo" : (brandTone[brand] ?? "soft"));
const spec = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" · ");
const reelRackets: Record<string, number> = { "Reel 100m": 8, "Reel 120m": 10, "Reel 200m": 16, "Reel 220m": 18 };

/** Catalogue texts in each language. */
const texts = {
  en: {
    junior: "Junior", adult: "Adult", preStrung: "Pre-strung", strungToOrder: "Strung to order",
    brand: "Brand", line: "Line", category: "Category", strung: "Strung", model: "Model", for: "For", court: "Court", colour: "Colour",
    balls: "Balls", player: "Player", rackets: "Rackets", family: "Family", gauge: "Gauge", length: "Length",
    lifestyle: "Lifestyle", backpack: "Backpack",
    genders: { Men: "Men", Women: "Women" },
    surfaces: { "Hard court": "Hard court", Clay: "Clay", "All court": "All court", Grass: "Grass", Carpet: "Carpet" } as Record<string, string>,
    outsoles: { "Hard court": "a hard court", Clay: "a clay", "All court": "an all court", Grass: "a grass", Carpet: "a carpet" } as Record<string, string>,
    pack: (p: string) => p,
    ballCount: (n: number) => `${n} balls`,
    holds: (n: string) => `Holds ${n} rackets`,
    racketJunior: "A junior racket sized for young players, light and easy to swing.",
    racketPreStrung: "Comes pre-strung and ready to play straight out of the box.",
    racketStrung: "Strung to your chosen string and tension.",
    shoe: (brand: string, line: string, gender: "Men" | "Women", surface: string | null, colour: string) =>
      `${brand} ${line} for ${gender.toLowerCase()}${surface ? `, with ${texts.en.outsoles[surface] ?? "an"} outsole` : ""}. Colour: ${colour}.`,
    ballJunior: "Low-compression balls that bounce slower and lower, for young players on smaller courts.",
    ballAdult: "Pressurised tennis balls with a consistent bounce, match after match.",
    bagHolds: (n: string) => `Carries up to ${n} rackets, with room for shoes, balls and the rest of your kit.`,
    bag: "Built for the trip to the court, with space for a racket and your essentials.",
    stringSet: "One set — enough to string a single racket.",
    stringReel: (pack: string, n: number) => `A ${pack.replace("Reel ", "")} reel — enough for about ${n} rackets.`,
    collections: {
      rackets: "Rackets", shoes: "Shoes", balls: "Balls", strings: "Strings", bags: "Bags", sale: "Sale",
      racketsNote: (n: number, b: number) => `${n} rackets from ${b} brands`,
      shoesNote: (n: number, b: number) => `${n} shoes from ${b} brands`,
      ballsNote: (n: number, b: number) => `${n} ball packs from ${b} brands`,
      stringsNote: (n: number, b: number) => `${n} strings from ${b} brands`,
      bagsNote: (n: number, b: number) => `${n} bags from ${b} brands`,
      saleNote: "Last season, less",
      brandNote: (n: number) => `${n} products`,
    },
  },
  ka: {
    junior: "იუნიორი", adult: "ზრდასრული", preStrung: "დაჭიმული", strungToOrder: "იჭიმება შეკვეთით",
    brand: "ბრენდი", line: "სერია", category: "კატეგორია", strung: "სიმები", model: "მოდელი", for: "ვისთვის", court: "კორტი", colour: "ფერი",
    balls: "ბურთები", player: "მოთამაშე", rackets: "ჩოგნები", family: "სერია", gauge: "სისქე", length: "სიგრძე",
    lifestyle: "ყოველდღიური", backpack: "ზურგჩანთა",
    genders: { Men: "მამაკაცი", Women: "ქალი" },
    surfaces: { "Hard court": "მყარი კორტი", Clay: "გრუნტი", "All court": "ყველა საფარი", Grass: "ბალახი", Carpet: "ხალიჩა" } as Record<string, string>,
    outsoles: { "Hard court": "მყარი კორტის", Clay: "გრუნტის", "All court": "უნივერსალური", Grass: "ბალახის", Carpet: "ხალიჩის" } as Record<string, string>,
    pack: (p: string) => (p === "Set" ? "კომპლექტი" : p.replace("Reel", "კოჭა").replace(/(\d+)m$/, "$1 მ")),
    ballCount: (n: number) => `${n} ბურთი`,
    holds: (n: string) => `ეტევა ${n} ჩოგანი`,
    racketJunior: "საბავშვო ჩოგანი ახალგაზრდა მოთამაშეებისთვის — მსუბუქი და ადვილად სამართავი.",
    racketPreStrung: "მოდის დაჭიმული სიმებით — სათამაშოდ მზადაა შეფუთვიდანვე.",
    racketStrung: "იჭიმება შენ მიერ არჩეული სიმითა და დაჭიმულობით.",
    shoe: (brand: string, line: string, gender: "Men" | "Women", surface: string | null, colour: string) =>
      `${brand} ${line} ${gender === "Men" ? "მამაკაცებისთვის" : "ქალებისთვის"}${surface ? `, ${texts.ka.outsoles[surface] ?? ""} ძირით` : ""}. ფერი: ${colour}.`,
    ballJunior: "დაბალი წნევის ბურთები, რომლებიც ნელა და დაბლა ხტება — პატარა კორტებზე მოთამაშე ბავშვებისთვის.",
    ballAdult: "წნევიანი ჩოგბურთის ბურთები სტაბილური ასხლეტით, მატჩიდან მატჩამდე.",
    bagHolds: (n: string) => `ეტევა ${n}-მდე ჩოგანი, ადგილით ფეხსაცმლის, ბურთებისა და დანარჩენი აღჭურვილობისთვის.`,
    bag: "კორტზე წასასვლელად — ადგილით ჩოგნისა და აუცილებელი ნივთებისთვის.",
    stringSet: "ერთი კომპლექტი — საკმარისია ერთი ჩოგნის დასაჭიმად.",
    stringReel: (pack: string, n: number) => `${pack.replace("Reel ", "").replace(/(\d+)m$/, "$1 მეტრიანი")} კოჭა — საკმარისია დაახლოებით ${n} ჩოგნისთვის.`,
    collections: {
      rackets: "ჩოგნები", shoes: "ფეხსაცმელი", balls: "ბურთები", strings: "სიმები", bags: "ჩანთები", sale: "ფასდაკლება",
      racketsNote: (n: number, b: number) => `${n} ჩოგანი ${b} ბრენდისგან`,
      shoesNote: (n: number, b: number) => `${n} წყვილი ფეხსაცმელი ${b} ბრენდისგან`,
      ballsNote: (n: number, b: number) => `${n} შეკვრა ბურთი ${b} ბრენდისგან`,
      stringsNote: (n: number, b: number) => `${n} სიმი ${b} ბრენდისგან`,
      bagsNote: (n: number, b: number) => `${n} ჩანთა ${b} ბრენდისგან`,
      saleNote: "გასული სეზონი, ნაკლებ ფასად",
      brandNote: (n: number) => `${n} პროდუქტი`,
    },
  },
};

const ballCount = (name: string) => {
  const crate = name.match(/(\d+) x (\d+) Ball/);
  if (crate) return +crate[1] * +crate[2];
  const n = +(name.match(/(\d+) Balls?/)?.[1] ?? 0);
  const packs = name.includes("Bi-Pack") ? 2 : +(name.match(/Ball (\d+)-Pack/)?.[1] ?? 1);
  return n * packs;
};

function build(lang: Lang) {
  const t = texts[lang];

  const rackets = racketData.rackets.map((r): Product => ({
    slug: r.id,
    name: r.name,
    kind: "racket",
    brand: r.brand,
    line: r.line,
    junior: r.category === "junior",
    spec: spec(r.brand, r.category === "junior" && t.junior, r.preStrung && t.preStrung),
    price: toGel(r.price),
    image: photo(r.id),
    images: gallery(r.id),
    tone: tone(r.brand, r.id),
    colors: [],
    description: r.category === "junior" ? t.racketJunior : r.preStrung ? t.racketPreStrung : t.racketStrung,
    specs: {
      [t.brand]: r.brand,
      [t.line]: r.line,
      [t.category]: r.category === "junior" ? t.junior : t.adult,
      [t.strung]: r.preStrung ? t.preStrung : t.strungToOrder,
    },
  }));

  const shoes = shoeData.shoes.map((s): Product => {
    const gender = s.gender as "Men" | "Women";
    return {
      slug: s.id,
      name: s.name,
      kind: "shoe",
      brand: s.brand,
      line: s.line,
      gender,
      spec: spec(s.brand, s.surface && t.surfaces[s.surface]),
      price: toGel(s.price),
      image: photo(s.id),
      images: gallery(s.id),
      tone: tone(s.brand, s.id),
      colors: [],
      colour: s.colour,
      sizes: shoeSizes[gender].map((r) => r[0]),
      description: t.shoe(s.brand, s.line, gender, s.surface ?? null, s.colour),
      specs: {
        [t.brand]: s.brand,
        [t.model]: s.line,
        [t.for]: t.genders[gender],
        [t.court]: s.surface ? t.surfaces[s.surface] : t.lifestyle,
        [t.colour]: s.colour,
      },
    };
  });

  const balls = ballData.balls.map((b): Product => {
    const count = ballCount(b.name);
    return {
      slug: b.id,
      name: b.name,
      kind: "ball",
      brand: b.brand,
      line: b.line,
      junior: b.junior,
      spec: spec(b.brand, count > 0 && t.ballCount(count), b.junior && t.junior),
      price: toGel(b.price),
      image: photo(b.id),
      images: gallery(b.id),
      tone: tone(b.brand, b.id),
      colors: [],
      description: b.junior ? t.ballJunior : t.ballAdult,
      specs: { [t.brand]: b.brand, ...(count > 0 && { [t.balls]: String(count) }), [t.player]: b.junior ? t.junior : t.adult },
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
      spec: spec(b.brand, holds ? t.holds(holds) : /backpack|racqpack/i.test(b.name) && t.backpack),
      price: toGel(b.price),
      image: photo(b.id),
      images: gallery(b.id),
      tone: tone(b.brand, b.id),
      colors: [],
      description: holds ? t.bagHolds(holds) : t.bag,
      specs: { [t.brand]: b.brand, ...(holds && { [t.rackets]: holds }) },
    };
  });

  const strings = stringData.strings.map((s): Product => ({
    slug: s.id,
    name: s.name,
    kind: "string",
    brand: s.brand,
    line: s.line,
    spec: spec(s.brand, s.gauge, t.pack(s.pack)),
    price: toGel(s.price),
    image: photo(s.id),
    images: gallery(s.id),
    tone: tone(s.brand, s.id),
    colors: [],
    description: s.pack === "Set" ? t.stringSet : t.stringReel(s.pack, reelRackets[s.pack] ?? 16),
    specs: { [t.brand]: s.brand, [t.family]: s.line, ...(s.gauge && { [t.gauge]: s.gauge }), [t.length]: t.pack(s.pack) },
  }));

  const products: Product[] = [...rackets, ...shoes, ...balls, ...strings, ...bags];

  // Colourways of the same model become one set of colour options.
  // Shoes carry their colour; bags and strings only when it ends the name ("Team 6 Pack Navy").
  const families = new Map<string, Product[]>();
  for (const p of products) {
    let key: string | undefined;
    if (p.kind === "shoe") key = `shoe|${p.brand}|${p.line}|${p.gender}|${p.spec}`;
    else if (p.kind === "bag" || p.kind === "string") {
      const split = trailingColour(p.name);
      if (split) {
        p.colour = split.colour;
        key = `${p.kind}|${p.brand}|${split.base}`;
      }
    }
    if (p.colour) p.swatch = swatch(p.colour);
    if (key) families.set(key, [...(families.get(key) ?? []), p]);
  }
  for (const family of families.values()) {
    if (family.length < 2 && family[0].kind !== "shoe") {
      delete family[0].colour; // a lone "Black" set isn't a colour choice
      delete family[0].swatch;
      continue;
    }
    const options = family.map((p): ColourOption => ({ slug: p.slug, name: p.colour!, swatch: p.swatch!, image: p.image }));
    for (const p of family) {
      p.colours = options;
      if (options.length > 1) p.colors = options.slice(0, 5).map((o) => o.swatch[0]);
    }
  }

  const c = t.collections;
  const brandsOf = (list: Product[]) => [...new Set(list.map((p) => p.brand!))];
  const brands = (list: Product[]) => brandsOf(list).length;

  const collections: Collection[] = [
    { slug: "rackets", name: c.rackets, note: c.racketsNote(rackets.length, brands(rackets)), match: (p) => p.kind === "racket" },
    { slug: "shoes", name: c.shoes, note: c.shoesNote(shoes.length, brands(shoes)), match: (p) => p.kind === "shoe" },
    { slug: "balls", name: c.balls, note: c.ballsNote(balls.length, brands(balls)), match: (p) => p.kind === "ball" },
    { slug: "strings", name: c.strings, note: c.stringsNote(strings.length, brands(strings)), match: (p) => p.kind === "string" },
    { slug: "bags", name: c.bags, note: c.bagsNote(bags.length, brands(bags)), match: (p) => p.kind === "bag" },
    { slug: "sale", name: c.sale, note: c.saleNote, match: (p) => p.was !== undefined },
  ];

  const brandCollections: Collection[] = brandsOf(products).map((brand) => ({
    slug: brand.toLowerCase(),
    name: brand,
    note: c.brandNote(products.filter((p) => p.brand === brand).length),
    match: (p) => p.brand === brand,
  }));

  const bySlug = new Map(products.map((p) => [p.slug, p]));
  return { products, collections, brandCollections, bySlug };
}

const catalogues = { ka: build("ka"), en: build("en") };

/** Everything the shop sells, in one language. */
export const catalogue = (lang: Lang = defaultLang) => catalogues[lang];
export const getProduct = (slug: string, lang: Lang = defaultLang) => catalogues[lang].bySlug.get(slug);
export const getCollection = (slug: string, lang: Lang = defaultLang) =>
  [...catalogues[lang].collections, ...catalogues[lang].brandCollections].find((c) => c.slug === slug);
