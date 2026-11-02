# Baseline — Tennis Shop

An online tennis shop storefront built with **Next.js (App Router)**, **TypeScript** and plain **CSS Modules**. It supports light and dark themes, has a client-side cart, and pre-renders every page statically.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest): catalogue, search, search API, cart, prices |
| `npm run test:e2e` | Browser tests (Playwright) on desktop and phone sizes; builds and starts the site itself |
| `npm run preview` | Build for Cloudflare and run it locally in the Workers runtime |
| `npm run deploy` | Build and deploy to Cloudflare Workers from your machine |

## Project structure

```
src/
  app/
    globals.css          # design tokens (light/dark) + shared utilities
    [lang]/              # every page, once per language: /ka (default) and /en
      layout.tsx         # fonts, <html lang>, theme bootstrap, header + footer
      page.tsx           # home: hero, ticker, bento, trending, surface picker, finder
      shop/              # /shop and /shop/[category]
      product/[slug]/    # product detail
      search/            # /search?q= results page
      cart/              # cart
    api/search/          # JSON suggestions for the header search box (?lang=en)
  components/            # Header, ProductCard, CartView, ThemeToggle, …
  data/
    rackets.json         # 370 rackets (Wilson, Head, Yonex, Babolat, Prince, Dunlop)
    shoes.json           # 350 shoes (Nike, Adidas, Asics, On), men's and women's
    balls.json           # 65 ball packs (Wilson, Head, Dunlop)
    bags.json            # 226 bags (Wilson, Head, Yonex, Babolat, Dunlop, Prince)
    strings.json         # 335 strings (Wilson, Head, Yonex, Babolat, Dunlop, Prince, Luxilon)
  lib/
    i18n.ts              # languages, links per language, every interface text in Georgian and English
    products.ts          # product catalogue and collections, built in each language
    search.ts            # search over every product (name, brand, line, spec)
    cart.ts              # tiny cart store (useSyncExternalStore + localStorage)
docs/
  DESIGN.md              # design system — colours, type, components, rules
```

## How it works

- **Help pages:** Shipping & returns, Size guide, Contact, Privacy and Terms (`/[lang]/[info]`, texts in `src/lib/pages.ts`). Before launch, fill in the shop's real details in `src/lib/shop.ts` (company name, ID number, address, email, phone) and have a lawyer read the Privacy and Terms drafts.
- **Languages:** Georgian is the default (`/ka/…`) and English is at `/en/…`; `/` and old links without a language redirect to Georgian (`next.config.ts`). Server components get the language from the URL, client components from `LangProvider`/`useLang()`. To add or change a text, edit both languages in `src/lib/i18n.ts` (a unit test fails if a Georgian text is missing or left in English). Product names and brand colour names stay as the brands write them.
- **Theme:** colours are CSS variables. `[data-theme="dark"]` on `<html>` switches them. On a first visit the theme follows the OS; after that the header toggle saves the choice in `localStorage`.
- **Products:** 1,346 products in `src/data/*.json`, priced in Georgian lari: the original (non-sale) Tennis Warehouse Europe euro prices × `EUR_TO_GEL` in `src/lib/format.ts`, rounded to a whole lari (change the rate there to reprice the shop); products have an official brand photo where we've found the exact colourway. Each file's `priceNote` explains how prices were read. Each product gets a static page, and each brand a page at `/shop/<brand>`. The catalogue stays on the server — browser code only imports its types.
- **Photos:** stored in the repo as `public/products/<id>.webp`, `<id>-2.webp`, … (up to 6 per product) and listed in `src/data/photos.json`; `next/image` serves them from the site itself. Product pages show them in a gallery with a zooming viewer, and a colour picker links the colourways of one model (`src/lib/colours.ts` holds the colour swatches). A product without a photo shows the drawn illustration. See [Product photos](#product-photos).
- **Search:** works in both languages (Georgian category words like „ჩოგანი“ too). `lib/search.ts` matches every query word against the start of words in the brand, name, model line, spec and category synonyms ("racquet", "sneakers"…), and ranks whole-word name hits first. The header box asks `/api/search` for the top 6 as you type; Enter goes to `/search?q=`, which shows every match with the usual filters.
- **Cart:** stored in the browser (`localStorage`) and shared across components without a context provider.

## Tests

- **Unit tests** (`tests/unit`, Vitest) check the logic without a browser: the catalogue (counts, brands, unique slugs, prices, spec lines), search (every word must match, word starts, accents/apostrophes, men vs women, synonyms), the `/api/search` route, the cart store (add, merge, 1–9 quantities, remove, saved cart, broken saved data) and price formatting. They run in about 2 seconds.
- **Browser tests** (`tests/e2e`, Playwright) click through the real site at desktop size (1440px) and phone size (390px): every main page loads without errors or sideways scrolling, header navigation and the current-page highlight, filters, sorting, "Show more", search suggestions with the keyboard, the results page, adding to the cart, quantities, shipping costs, the dark-mode toggle, the phone filter sheet and the pinned bars.
- **First run:** `npx playwright install chromium` downloads the test browser.
- **On GitHub:** `.github/workflows/tests.yml` runs lint, unit tests and browser tests on every pull request and on `main`. If browser tests fail, the run has a downloadable report.

## Hosting (Cloudflare Workers)

The site runs on Cloudflare Workers through the [OpenNext adapter](https://opennext.js.org/cloudflare). Config lives in `wrangler.jsonc` (Worker name `tennis-shop`, Cloudflare Images binding for `next/image`) and `open-next.config.ts`.

- **Caching:** every page is prerendered at build time and never revalidated, so the read-only static-assets cache serves it. No R2 bucket is needed. If pages ever need revalidation (ISR), switch to the R2 cache.
- **Auto-deploy from GitHub (recommended):** in the Cloudflare dashboard go to **Workers & Pages → Create application → Import a repository** and pick `tennis-shop`. Then set:
  - Worker name: `tennis-shop` (it must match `wrangler.jsonc`)
  - Build command: `npx opennextjs-cloudflare build`
  - Deploy command: `npx opennextjs-cloudflare deploy`
  - Preview command (non-production branches): `npx opennextjs-cloudflare upload`

  Each merge to `main` then goes live, and every PR branch gets its own preview URL.
- **Limits on the free plan:** 100,000 requests a day, and the Worker must be under 3 MiB gzipped (it's about 1.3 MiB).

## Product photos

Every photo is an official brand photo of the **exact colourway** we sell. If the brand doesn't show that colourway, the product has no photo rather than a different one.

- `scripts/photos/matches/<brand>.json` — hand-checked list: our product id → the brand's product (and colour, when the brand sells several).
- `scripts/photos/fetch.mjs` — saves each brand site's catalogue to `scripts/photos/cache/`.
- `scripts/photos/match.mjs` — turns matches into photo URLs (`sources.json`) and writes the coverage report, [`scripts/photos/REPORT.md`](scripts/photos/REPORT.md).
- `scripts/photos/download.mjs` — downloads each photo, converts it to WebP (max 1200px, white background) into `public/products/`, and updates `src/data/photos.json`.

The **Product photos** GitHub Action runs all of these and commits the result when anything under `scripts/photos/` changes on any branch except `main` (or when run by hand), because brand sites can't be reached from every machine. Locally: `node scripts/photos/fetch.mjs && node scripts/photos/match.mjs && node scripts/photos/download.mjs`.

## Design

See [`docs/DESIGN.md`](docs/DESIGN.md) and the design canvas linked there; a copy of the canvas files lives in [`design/canvas/`](design/canvas) ([how it's organised](design/README.md)). Update all three whenever the UI changes.

## Not built yet

- Checkout and payments (for example Stripe), orders and accounts
- A real product database or CMS, and inventory
- Photos for the rest of the catalogue (see `scripts/photos/REPORT.md`); confirm usage rights through each brand's dealer programme
- Prices, product names, specs and policies in the code are placeholders
