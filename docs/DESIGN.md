# Baseline — Design System

The single source of truth for how the shop looks. **Update this file whenever the UI changes** (see `CLAUDE.md`).

- **Design canvas:** https://claude.ai/artifact/EdqDRdm9DJakGEYdJq2zeS — Home, Category, Product, Cart and a *Design system · light & dark* board.
- **Code tokens:** `src/app/globals.css` (`:root` = light, `[data-theme="dark"]` = dark).

## Direction

Modern, energetic sport retail. A dark hero with motion, an optic-yellow accent, a bold wide display font, rounded "bento" tiles and cards that lift on hover. It should feel like match day, not a catalogue.

## Color

### Brand (same in both themes)

| Token | Hex | Use |
|---|---|---|
| `--accent` | `#D7FF3A` | Primary CTA, cart pill, ticker, highlights. Text on it is always `--ink`. |
| `--ink` | `#0B0F0D` | Hero, footer, header pill, text on accent |
| `--court` | `#1F5C45` | Racket tiles, progress bars |
| `--clay` | `#E2643B` | Shoe tiles, clay surface. Text on it is `--ink`. |
| `--hard` | `#2F5FD0` | Hard-court surface, blue product tone. Text is white. |
| `--grass` | `#2E7A4E` | Grass surface. Text is white. |

### Theme tokens

| Token | Light | Dark |
|---|---|---|
| `--bg` | `#F4F4EF` | `#0B0F0D` |
| `--surface` | `#FFFFFF` | `#161C19` |
| `--surface-2` | `#ECEEE6` | `#1E2622` |
| `--text` | `#0B0F0D` | `#F1F3EE` |
| `--muted` | `#4D5A52` | `#A3AEA7` |
| `--line` | `#E2E4DC` | `#26302B` |
| `--panel` | `#0B0F0D` | `#161C19` |
| `--sale` | `#C24A1F` | `#FF8A5C` |

**Theme behaviour:** the first visit follows the OS setting (`prefers-color-scheme`). The toggle in the header saves the choice to `localStorage.theme`. An inline script in `layout.tsx` applies it before first paint, so there's no flash of the wrong theme. The hero, header pill and footer are dark in both themes.

### Product tones

`.tone-court`, `.tone-clay`, `.tone-ink`, `.tone-soft`, `.tone-blue` set the background and illustration colour of product media. `.tone-photo` is plain white in **both** themes, so brand product photos (shot on white) never sit on a dark box. Rackets with a photo use `photo`; rackets without one fall back to a brand tone (Wilson/Dunlop ink, Head court, Yonex blue, Babolat clay, Prince soft) and the drawn illustration.

## Typography

| Role | Font | Weight | Size |
|---|---|---|---|
| Display / H1 | Unbounded | 900 | `clamp(40px, 6vw, 80px)`, tracking −0.04em, line-height 1 |
| Hero | Unbounded | 900 | `clamp(56px, 8.4vw, 124px)`, line-height 0.92 |
| H2 | Unbounded | 800 | `clamp(32px, 4.4vw, 60px)` |
| Body / UI | DM Sans | 400–800 | 15–20px |

Headings use sentence or lower case, never all caps. The wordmark is lowercase **baseline**.

## Shape, space and motion

- **Radius:** 999 pills and buttons · 40 panels · 32 tiles · 28 cards · 20 media · 14 inputs
- **Spacing scale:** 4 · 8 · 12 · 16 · 24 · 40 · 64 · 112. Max content width is 1320px with a 24px gutter.
- **Motion:**
  - `.lift` hover: −6px with a soft shadow, 0.35s `--ease`
  - Ticker marquee: 30s
  - Hero: ball spins (24s), racket floats (6s), cards bob (4s)
  - All motion turns off under `prefers-reduced-motion`.

## Components (code ↔ design)

| Component | File | Notes |
|---|---|---|
| Header | `components/Header.tsx` | Frosted dark pill, sticky: logo · nav · search · theme · cart. Nav wraps into a scroll row below 1240px; search takes its own row below 640px. |
| Search box | `components/SearchBox.tsx` | Translucent pill in the header, big bordered field on `/search`. Accent focus ring. Instant suggestions (top 6, brand · kind, price) in a surface panel; ↑/↓ to move, Enter opens the product or the results page, Esc closes |
| Theme toggle | `components/ThemeToggle.tsx` | Moon/sun icon, swapped with CSS only (no hydration mismatch) |
| Product card | `components/ProductCard.tsx` | Tone media (brand tone when there's no photo), badge, quick-add "+" (`QuickAdd.tsx`), colour swatches (hidden when a product has none). Spec line: brand · then court (shoes), gauge · set/reel (strings), ball count (balls), rackets held (bags) |
| Product media | `components/ProductMedia.tsx` | `next/image` brand photo, `object-fit: contain`, 8% padding; falls back to `ProductArt` if missing or broken |
| Product browser | `components/ProductBrowser.tsx` | Brand chips (when >1 brand), Men/Women chips (shoes), Adult/Junior chips, sort select, 24 per page with "Show more" |
| Brand strip | `app/page.tsx` | "Shop by brand" cards linking to `/shop/[brand]` |
| Bento tiles | `app/page.tsx` | 4-column grid: `big` = 2×2, `wide` = 2×1; 2 columns below 820px |
| Surface picker | `components/SurfacePicker.tsx` | Clay / Hard / Grass segmented control that recolours the panel |
| Racket finder | `components/RacketFinder.tsx` | Dark panel, level options |
| Buttons | `globals.css` | `.btn` + `.btn-accent` / `.btn-solid`; `.chip` for pills (`aria-pressed` / `aria-current` = selected) |
| Cart | `components/CartView.tsx` | Free-shipping progress (€100), quantity steppers, summary |

## Pages

`/` home · `/shop` and `/shop/[category]` (rackets, shoes, balls, strings, bags, sale, plus one page per brand: wilson, head, yonex, babolat, prince, dunlop, luxilon, nike, adidas, asics, on) · `/product/[slug]` · `/search?q=` · `/cart`

## Accessibility rules

- Body text contrast is at least 4.5:1 in both themes, and text on accent or clay is always ink.
- Real `<button>` and `<a>` elements everywhere. Icon-only buttons get an `aria-label`.
- Touch targets are at least 44px.
- Focus ring: `2px solid var(--text)` with a 3px offset.

## Changelog

- **v1.5 (2026-10-15):** Removed the 30-day racket test drive everywhere (hero copy and floating card, ticker, racket finder, product perks, product descriptions, site description). The hero's second floating card now says "Free delivery · On orders over €100".
- **v1.4 (2026-10-15):** Full catalogue — 350 shoes (Nike, Adidas, Asics, On), 65 ball packs (Wilson, Head, Dunlop), 226 bags and 335 strings (incl. Luxilon). Search: header search box with instant suggestions and a `/search` results page that reuses the product browser. Men/Women filter; brand pages cover every brand.
- **v1.3 (2026-10-15):** Canvas rebuilt to mirror the code.
- **v1.2 (2026-10-15):** Real racket catalogue (370 rackets, `src/data/rackets.json`), brand photos on white `tone-photo`, catalogue filters and sorting, brand pages and "Shop by brand" strip.
- **v1.1 (2026-10-15):** Light and dark themes, Next.js implementation.
- **v1.0 (2026-10-15):** Modern redesign: dark hero, ticker, bento grid, Unbounded + DM Sans, optic-yellow accent.
