# Baseline — Design System

The single source of truth for how the shop looks. **Update this file whenever the UI changes** (see `CLAUDE.md`).

- **Design canvas:** https://claude.ai/artifact/EdqDRdm9DJakGEYdJq2zeS. It has Home, Category, Product, Cart, Search, Help pages, Shoe sizes and Account in six rows: desktop (1440px), laptop/tablet (1024px) and mobile (390px), each in light and dark, plus a *Design system · light & dark* board. A copy of its files lives in [`design/canvas/`](../design/canvas) (see [`design/README.md`](../design/README.md)).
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

`.tone-court`, `.tone-clay`, `.tone-ink`, `.tone-soft`, `.tone-blue` set the background and illustration colour of product media. `.tone-photo` is plain white in **both** themes, so brand product photos (shot on white) never sit on a dark box. Any product with a photo uses `photo`; products without one fall back to a brand tone (Wilson/Dunlop ink, Head court, Yonex blue, Babolat clay, Prince soft) and the drawn illustration.

## Typography

| Role | Font | Weight | Size |
|---|---|---|---|
| Display / H1 | Unbounded | 900 | `clamp(40px, 6vw, 80px)`, tracking −0.04em, line-height 1 |
| Hero | Unbounded | 900 | `clamp(56px, 8.4vw, 124px)`, line-height 0.92 |
| H2 | Unbounded | 800 | `clamp(32px, 4.4vw, 60px)` |
| Body / UI | DM Sans | 400–800 | 15–20px |

Headings use sentence or lower case, never all caps. The wordmark is capitalised: **Baseline**.

**Georgian:** Unbounded and DM Sans have no Georgian letters, so **Noto Sans Georgian** (400–900) follows them in both stacks (`--font-display`, `--font-body`): Georgian text uses Noto at the same weights, Latin text (brands, product names, prices) keeps Unbounded / DM Sans. Georgian display text opens up to −0.01em tracking and 1.12 line-height (`:lang(ka) .display`), since Georgian has no capitals and longer words. That keeps the desktop header on one row at every width above 1240px, the same as English.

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
| Header | `components/Header.tsx` | Frosted dark pill (28px radius), sticky, **two rows from 768px up**: logo · search (grows to 480px) · language · theme · account · cart on top, then the categories (15px, same in both languages) on a second row, scrolling sideways when they don't fit; about 113px tall. The cart is an accent pill with a bag icon and the count (no word; the link's `aria-label` says "Cart, 2 items"). The current category is marked (`aria-current`, translucent white pill) by `NavLinks.tsx`. **Phone (up to 767px, a wider breakpoint than the rest of the site, because from 641–767px the logo, search and buttons don't fit on one row):** darker pill (92%); logo + language + theme + account + cart on one row (6px gap after the logo, 2px between the 44px controls), where the cart is a 44px accent circle with a bag icon and its count as a 20px ink badge on the top-right corner (2px accent ring), so the row fits down to 375px; search across the pill's full width, and the categories move out of the pill into a swipe row of 15px chips (current one solid); over the home hero the header turns ink (`main[data-dark-top]`) and the chips go dark. |
| Favicon | `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png` | The logo's ball on its own: accent `#D7FF3A` circle with ink `#0B0F0D` seams (same drawing as `Logo.tsx`). Apple icon: the ball on an ink square. Brand constants, so the same in both themes |
| Language switch | `components/LangSwitch.tsx` | In the header before the theme toggle: the other language's two letters (**EN** on Georgian pages, **ქა** on English ones) in a 44px outlined pill (1.5px white at 22%, 14px/800). Opens the same page in that language, keeping the search query and scroll position. Same on phones |
| Help page | `components/InfoPageView.tsx`, texts in `lib/pages.ts` | Shipping & returns, Size guide, Contact, Privacy, Terms share one layout: breadcrumb, then a 240px column listing the five pages (current one solid `--text` pill, 16px radius) beside the page: display H1, 19px muted lead, optional "Last updated", then sections. Section heads 24px/800 display, body 17px/1.65, bullet lists, and tables in a surface card (dashed row lines, first column bold, sideways scroll when too wide). **Phone:** the five pages become a swipe row of 44px chips above the title; 16px body, 21px section heads |
| Account menu | `components/AccountMenu.tsx` | 44px person icon (20px, 2.2 stroke) between the theme toggle and the cart. **Signed out:** a link to `/account`, which sends you to `/login` (`aria-label` "Account" / "ანგარიში"). **Signed in:** a button with an 8px accent dot (2px ink ring) top-right, `aria-label` "Account menu", `aria-expanded`; it opens a 248px `--surface` panel under it, right-aligned (1px `--line` border, 20px radius, 8px padding, soft shadow): your name (800) and email (14px muted) above a line, then **Profile** (`/account`) and **Orders** (`/account/orders`) as 44px rows (700, 12px radius, `--surface-2` on hover and for the current page), and **Sign out** below another line. Esc (focus back to the button), a click outside, or following a link closes it. Works the same on phones. The header is prerendered, so it knows you're signed in from a `signed_in=1` cookie set beside the session (no secret in it) and asks `/api/me` for your name when the menu opens; if the session has ended, it goes back to the plain link |
| Sign-in and register forms | `components/AuthForm.tsx`, fields in `components/TextField.tsx` | Centred page: display H1 and a 17px muted lead (max 480px), then a 460px surface card (28px radius, 28px padding) with 18px between fields. Fields: 700 label, 48px `.field` input; the password has "Show password" / "Hide password" (14px/700 muted, `aria-pressed`) inside the field on the right, and on Create account the placeholder "Minimum 8 symbols" in the empty password field Create account starts with **First name** and **Last name**, each on its own full-width row, and asks for the password twice (**Repeat password**, below it); "Show password" reveals both fields Errors: under the field in `--sale` 700 14px (Repeat password: "Type your password again." / "The passwords don't match."), the field border turns `--sale` (`aria-invalid`); form-wide errors (wrong email or password, email already used with a "Sign in →" link, too many tries) in a `--surface-2` banner, `--sale` 700, `role="alert"`. Full-width `.btn-solid` submit ("One moment…" while sending), then "New here? **Create an account**" / "Already have an account? **Sign in**". **Phone:** card 20px padding, 22px radius, 16px lead |
| Orders page | `app/[lang]/account/orders/page.tsx` | "Your account" (muted link back), display H1 "Orders", then one surface card (max 640px): "No orders yet…" and a `.btn-solid` **Start shopping** to `/shop`. Signed-out visitors go to `/login` |
| Profile page | `app/[lang]/account/page.tsx`, forms in `components/ProfileForms.tsx` | The account menu's **Profile**. Muted "Your account", display H1 "Hello, {first name}", muted "Member since November 2026", and an outlined **Sign out** button (transparent, 1.5px `--line` border, `--text` on hover) on the right of the greeting (under it on phones). Then two surface cards side by side (stack below 664px; one column on phones), heads 24px/800 display, fields as on Create account: **Personal details** (First name, Last name, Email, one per row; when the email is changed a **Current password** field appears under it with the hint "Your current password, to change your email.") with a `.btn-solid` **Save changes**; and **Password** (Current password with Show password, which reveals all three, New password with the placeholder "Minimum 8 symbols", Repeat password) with **Change password**. After saving, a `--surface-2` note with an accent check circle (`role="status"`): "Saved." / "Password changed. Any other devices you were signed in on have been signed out." Orders are not on this page: they have their own (account menu → Orders) |
| Search box | `components/SearchBox.tsx` | Translucent pill in the header, big bordered field on `/search`. Accent focus ring. Instant suggestions (top 6, brand · kind, price) in a surface panel; ↑/↓ to move, Enter opens the product or the results page, Esc closes |
| Theme toggle | `components/ThemeToggle.tsx` | Moon/sun icon, swapped with CSS only (no hydration mismatch) |
| Product card | `components/ProductCard.tsx` | Tone media (brand tone when there's no photo), badge, quick-add "+" (`QuickAdd.tsx`), colour swatches: the colours the model comes in, up to 5 (hidden when there's only one). **Phone:** compact 2-up card, square media, name (2 lines) · spec · price stacked, 44px quick-add. Spec line: brand · then court (shoes), gauge · set/reel (strings), ball count (balls), rackets held (bags) |
| Product media | `components/ProductMedia.tsx` | `next/image` of the product's own photo file (`/products/<id>.webp`), `object-fit: contain`, 8% padding; falls back to `ProductArt` if there's no photo or it fails to load; the drawing's shoe upper or bag body takes the product's colour. Photos are official brand shots of the exact colourway sold — never another colourway |
| Product gallery | `components/ProductGallery.tsx` | Product page photos: square stage (white `tone-photo` when there's a photo, 32px radius), 76px thumbnails (2px border, current one `--text`), previous/next arrows on hover, magnifier badge bottom-right. Click or Enter opens the **viewer**: a full-screen white `<dialog>` with a count ("2 / 4"), zoom and close buttons (44px round, white; zoom is ink when on) and previous/next. Click or tap the photo to zoom 2.5x at that point; the mouse pans, a finger drags; arrow keys change photo, Esc closes. **Phone:** swipe the stage sideways to change photo, dots instead of arrows, 64px thumbnails, viewer arrows at the bottom |
| Colour picker | `components/ColourPicker.tsx` | "Colour" + the colour name, then one 60px tile per colourway (its photo on white, or a round swatch, two colours split diagonally, when there's no photo); the current one has a `--text` border. Each colourway is its own product page, so choosing one swaps the photos, name, price and cart line without scrolling. Shoes always show it; bags and strings only when the model comes in more than one colour. **Phone:** 52px tiles in one swipe row |
| Product browser | `components/ProductBrowser.tsx` | Brand chips (when >1 brand), Men/Women chips (shoes), Adult/Junior chips, sort select, 24 per page with "Show more". The filter chips get the full width; below them, the product count ("370 products") on the left and the sort select on the right share one line, just above the grid. **Phone:** a Filters button (with active-filter count) + full-width sort on one row, the count under them; the chip groups open in a bottom sheet with Clear and "Show N products"; Esc or the backdrop closes it, and the page doesn't scroll behind it. |
| Brand strip | `app/page.tsx` | "Shop by brand" cards linking to `/shop/[brand]` |
| Bento tiles | `app/page.tsx` | 4-column grid: `big` = 2×2, `wide` = 2×1; 2 columns below 820px. **Phone:** 150px rows, Rackets 2×2, the rest 1×1, Sale across the bottom |
| Add to cart | `components/AddToCart.tsx` | Grip chips (rackets) or **shoe sizes**, quantity, solid add button. Shoe sizes: "Size (EU)" with a "Size guide" link (to `/size-guide`) on the right, then the EU sizes for the shoe's gender as equal chips in a grid (72px minimum, 8px gap; men 40–47, women 36–42, half sizes included). Nothing is preselected: adding without a size turns the chips' borders `--sale`, shows "Choose your size first." in `--sale` 700 (`role="alert"`) and scrolls to the sizes; the cart line reads "EU 42.5". On shoe cards the "+" opens the product page instead ("Choose a size: …"). The "Strung by hand" perk shows on rackets only. **Phone:** grips are four equal buttons, shoe sizes five to a row; quantity + add are a bar pinned to the bottom of the screen (safe-area aware) |
| Surface picker | `components/SurfacePicker.tsx` | Clay / Hard / Grass segmented control that recolours the panel |
| Racket finder | `components/RacketFinder.tsx` | Dark panel, level options |
| Buttons | `globals.css` | `.btn` + `.btn-accent` / `.btn-solid`; `.chip` for pills (`aria-pressed` / `aria-current` = selected) |
| Cart | `components/CartView.tsx` | Quantity steppers and a summary (subtotal, flat 17 ₾ shipping, total). **Phone:** compact rows (84px thumb · name/total · spec · qty/remove) and the total + Checkout pinned to the bottom |

## Phone layout (≤640px)

One breakpoint, `max-width: 640px`, in each component's CSS module, except the header: its phone layout (and the search box's and `.hide-phone`, which go with it) runs to `max-width: 767px`. Page gutter 16px. Inputs and selects are 16px so iOS doesn't zoom. `.hide-phone` hides a block on phones (used for the category chips on shop pages, which the header row replaces, and for the second search field on `/search`). Sideways rows (header categories, Trending, related products) scroll-snap and hide their scrollbar. Pinned bottom bars add 96px of page padding so they never cover the footer. Every tap target stays ≥44px. The product photo swipes sideways.

Design boards: the two **Mobile** rows on the canvas (light and dark: Home, Category + filter sheet, Product, Cart, Search, Help pages, Shoe sizes and Account at 390px).

## Pages

**Prices are in Georgian lari**, in whole lari, written the way each language does: Georgian **815 ₾** (sign after, a space before it, `ka-GE` grouping such as 12 345 ₾), English **₾815** (sign first, `en-GB` grouping such as ₾1,630). One helper does it: `gel()` in `src/lib/format.ts`.

Every page exists in **Georgian at `/ka/…` (the default)** and **English at `/en/…`**; `/` opens `/ka`, and the old paths without a language (`/shop/rackets`) redirect to Georgian. Brand and product names, colour names and prices are the same in both; everything the shop writes is translated (`src/lib/i18n.ts` for the interface, `src/lib/products.ts` for specs, descriptions and categories).

`/` home · `/shipping`, `/size-guide`, `/contact`, `/privacy`, `/terms` (help pages, linked from the footer) · `/shop` and `/shop/[category]` (rackets, shoes, balls, strings, bags, sale, plus one page per brand: wilson, head, yonex, babolat, prince, dunlop, luxilon, nike, adidas, asics, on) · `/product/[slug]` · `/search?q=` · `/cart` · `/login`, `/register`, `/account`, `/account/orders` (accounts; not indexed by search engines)

## Accessibility rules

- Body text contrast is at least 4.5:1 in both themes, and text on accent or clay is always ink.
- Real `<button>` and `<a>` elements everywhere. Icon-only buttons get an `aria-label`.
- Touch targets are at least 44px.
- Focus ring: `2px solid var(--text)` with a 3px offset.

## Changelog

- **v1.22.4 (2026-12-16):** Shop and search pages: the sort select moved down to the product-count line (count on the left, sort on the right), so the filter chips get the full width above. Phones unchanged. Canvas: Shop and Search boards, both languages.
- **v1.22.3 (2026-12-16):** Shop and search pages: the sort select stays in the top-right corner of the filter row. When the brand and other chips don't fit, they wrap onto more rows to its left, instead of the sort dropping below them. Phones are unchanged (Filters button + sort). Canvas: the Shop and Search boards, both languages.
- **v1.22.2 (2026-12-16):** "Minimum 8 symbols" / „მინიმუმ 8 სიმბოლო" is now the placeholder inside the new-password field (Create account, and New password on the Profile) instead of a hint line under it. Canvas updated.
- **v1.22.1 (2026-12-16):** First name and Last name are on two rows, one under the other, on Create account and on the Profile (they were side by side). Canvas updated.
- **v1.22 (2026-12-16):** Profile editing, and first and last names. Create account asks for **First name** and **Last name** (side by side) instead of one full-name field. The account page is now the **Profile**: edit your first name, last name and email (a new email needs your current password), and change your password (current one, then the new one twice; other devices are signed out). The Orders card is gone from it, since Orders has its own page in the account menu, and Sign out moved next to the greeting. Existing accounts get their name split at the first space, and can correct it here. Canvas: new **Profile** and **Orders** boards next to **Account · Sign in** in every row (desktop, tablet, mobile; light and dark) and both languages. Profile and Orders open signed in as the sample customer Nino Beridze, whose board password is `forehand-2026`; the profile forms work (a new email or password needs that password), and the account menu moves between Profile and Orders. Account · Sign in has the two name fields on Create account.
- **v1.21.1 (2026-11-20):** Fixed the header at 641–767px: the logo, search and buttons didn't fit on the top row, so the buttons wrapped onto a row of their own. The phone header (buttons beside the logo, search below, category chips under the pill) now runs up to 767px, and the two-row header starts at 768px. The shop's own category chips and the results page's second search box hide up to 767px too, since the phone header replaces them. No canvas change: its boards are 390px and 1024px wide.
- **v1.21 (2026-11-20):** Account menu. Signed in, the header's person icon gets an accent dot and opens a menu with your name and email, **Profile**, **Orders** and **Sign out**; signed out it's still a plain link. New **Orders** page (`/account/orders`), empty until checkout exists. Canvas: on the Account boards, once you sign in or create an account the header icon becomes the menu, and Orders opens its own screen.
- **v1.20 (2026-11-20):** Two-row header everywhere above phone size, like the tablet layout: logo, search, language, theme, account and cart on top, the categories on a second row. The search box can grow to 480px. The cart button shows a bag icon and the count instead of the word "Cart". Georgian no longer needs a smaller menu or a narrower search (v1.14.1), so both languages use the same sizes. Phones are unchanged. Canvas: every desktop board (and so the tablet and dark ones) has the two-row header and the bag icon.
- **v1.19 (2026-11-20):** Create account asks for the password twice: a **Repeat password** field under Password, with its own errors ("Type your password again.", "The passwords don't match."). "Show password" shows both. Canvas: the Account boards' Create account form has the new field and its errors.
- **v1.18 (2026-11-19):** Accounts. Sign in (`/login`), Create an account (`/register`) and an Account page (`/account`: your details, sign out, and an Orders card that's empty until checkout exists), in both languages. A person icon in the header opens it. On phones the cart becomes a 44px lime circle with its count as a corner badge, and the gaps tighten, so logo, language, theme, account and cart stay on one row down to 375px (before this, the row already broke at 375px). Canvas: an interactive **Account** board in every row and both languages (Sign in ⇄ Create account with the field errors → the account page → Sign out; `taken@example.ge` shows the "already have an account" error), and the account icon and new phone cart on every board.
- **v1.17 (2026-11-02):** Shoe sizes. Every shoe has its EU sizes (men 40–47, women 36–42), chosen on the product page before adding to the cart; the size goes on the cart line ("EU 42.5"). Shoe cards' "+" opens the product page, and the stringing perk only shows on rackets. Canvas: a **Product · Shoe sizes** board (Nike Zoom Vapor 12 in seven colourways) in every row and both languages; the bag Product boards lose the stringing perk.
- **v1.16 (2026-11-02):** Help pages: Shipping & returns, Size guide (grip and shoe size tables), Contact, Privacy and Terms, in Georgian and English. The footer's Help links and the Privacy · Terms row now open them ("Grip size guide" is now "Size guide"). Contact details and company name come from `src/lib/shop.ts` and are placeholders until filled in. Canvas: a **Help pages** board in every row, light and dark, desktop, tablet and mobile, in both languages (its page list switches between the five pages). The board footers link to it. Fixed: the **EN** button on the Georgian boards opened the same Georgian board.
- **v1.15 (2026-11-02):** Prices in Georgian lari. Every price is the euro source price × 2.91 (National Bank of Georgia rate, 3 Nov 2026), rounded to a whole lari: Georgian pages write **815 ₾**, English pages **₾815**. Shipping is a flat 17 ₾. Carts saved with euro prices are cleared. On the canvas, every board shows lari: both languages, and the Tokens board.
- **v1.14.1 (2026-10-19):** Georgian header fixed: the menu was about 220px wider than in English and pushed the language, theme and cart buttons onto a second row. Georgian menu links are now 14px with 10px side padding, and the header search can shrink (`min-width: 0`) and starts at 140px. The header stays on one row at 1241–1440px+ in both languages, on the site and on the canvas's Georgian boards. Shorter Georgian search placeholder: „მოძებნე პროდუქტი…“.
- **v1.14 (2026-10-19):** Two languages: Georgian (default, `/ka`) and English (`/en`), with a language switch in the header (**EN** / **ქა**) and Noto Sans Georgian for Georgian text. On phones the pinned add button reads "Add · €75" / "დამატება · €75" so long Georgian labels fit. Canvas: a **ქართული (Georgian)** page (opens first) has the full set of Georgian boards, desktop, laptop/tablet and mobile, light and dark (`Ka-*`), and the **English** page has the original boards; every board's header has the switch, which links to the same board in the other language.
- **v1.13 (2026-10-19):** New favicon: the logo's tennis ball (accent `#D7FF3A` ball, ink seams). `app/icon.svg` for modern browsers, `app/favicon.ico` (16/32/48px) as the fallback, and `app/apple-icon.png` (180px, ball on ink) for home screens. No board changes on the canvas.
- **v1.12 (2026-10-19):** Product pages now have a photo gallery: every photo of the product (up to 6, 1200px), thumbnails, swipe on phones, and a full-screen viewer that zooms where you click and pans. Colourways of one model are linked by a colour picker (photo tiles or swatches), and choosing a colour changes the photos. Cards show the colours a model comes in, and drawn shoes and bags take the product's colour. Canvas: the Product boards (desktop, tablet, mobile; light and dark) now show Wilson Team 6 Pack in Navy and Oatmilk with its gallery, viewer and colour picker; the racket grip picker is unchanged in code (see Add to cart).
- **v1.11 (2026-10-19):** Product photos are now stored with the site (`public/products/<id>.webp`, max 900px, white background) instead of loaded from brand websites, and only show the exact colourway we sell. Photos now cover rackets, strings, bags and balls (160 products so far; see `scripts/photos/REPORT.md`). No visual change to cards or pages, so the canvas is unchanged.
- **v1.10 (2026-10-18):** Canvas now shows every page in light and dark at desktop (1440px), laptop/tablet (1024px) and mobile (390px). The dark and tablet boards import the light designs, so they stay in sync. The canvas files are saved in `design/canvas/`.
- **v1.9.1 (2026-10-18):** Fixed a light strip behind the header on the home page in light mode (2px on wide screens, about 50px from 641–1240px where the nav wraps). The hero now slides 240px up under the sticky header and pads back down by the same amount, so its dark background always reaches the top, however tall the header is.
- **v1.9 (2026-10-18):** Nothing is free. Removed free shipping (now a flat €5.90 on every order), the free-shipping progress bar, "Stringing: Free", and "free" from the ticker, hero, floating cards, product perks and racket descriptions. Ticker: Strung to order · Next-day dispatch · Grip size help · 11 top brands. Hero cards: "Strung to order · Any tension" and "Order today · Next-day dispatch".
- **v1.8 (2026-10-18):** Removed the big wordmark at the bottom of the footer; the footer now ends with the copyright and legal row. The header logo is the only wordmark.
- **v1.7 (2026-10-18):** The wordmark is now capitalised, **Baseline**, in the header logo and the footer, on the site and the canvas.
- **v1.6.1 (2026-10-16):** The cart summary note is now just "Including VAT", on the site and the canvas.
- **v1.6 (2026-10-16):** Navigation matched between site and canvas at every width (current category highlighted, 15px nav, tablet nav row on the canvas, bag icon on phones only). Mobile layout from the canvas's Mobile boards: phone header with category swipe row, compact 2-up product cards, filters in a bottom sheet, pinned add-to-cart and checkout bars, swipe rows for Trending and related products, 3-column brand tiles, full-width hero buttons, tighter spacing.
- **v1.5 (2026-10-15):** Copy clean-up: the hero, its second floating card, the ticker, racket finder intro, product perks, racket descriptions and the site description were trimmed.
- **v1.4 (2026-10-15):** Full catalogue — 350 shoes (Nike, Adidas, Asics, On), 65 ball packs (Wilson, Head, Dunlop), 226 bags and 335 strings (incl. Luxilon). Search: header search box with instant suggestions and a `/search` results page that reuses the product browser. Men/Women filter; brand pages cover every brand.
- **v1.3 (2026-10-15):** Canvas rebuilt to mirror the code.
- **v1.2 (2026-10-15):** Real racket catalogue (370 rackets, `src/data/rackets.json`), brand photos on white `tone-photo`, catalogue filters and sorting, brand pages and "Shop by brand" strip.
- **v1.1 (2026-10-15):** Light and dark themes, Next.js implementation.
- **v1.0 (2026-10-15):** Modern redesign: dark hero, ticker, bento grid, Unbounded + DM Sans, optic-yellow accent.
