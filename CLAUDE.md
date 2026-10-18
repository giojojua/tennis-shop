# Project notes for Claude

Next.js (App Router) + TypeScript tennis shop. CSS Modules + global design tokens. No UI or state libraries.

## Rules

- **The design system lives in `docs/DESIGN.md`. Keep it current.** Any change to colors, type, spacing, components or pages must update `docs/DESIGN.md` (and its changelog) in the same change, and the design canvas linked there. Then copy the canvas files into `design/canvas/` in the same PR.
- Use the tokens in `src/app/globals.css`. No hard-coded colours in components except the brand constants listed in DESIGN.md.
- Every new UI must work in both `[data-theme="light"]` and `[data-theme="dark"]`.
- Keep code minimal: server components by default, and `"use client"` only for interactive leaves. Product data is in `src/lib/products.ts` and cart state in `src/lib/cart.ts`.
- Before finishing, run `npm run lint`, `npm test` and `npm run build`; run `npm run test:e2e` for UI changes. Add or update tests in `tests/unit` (logic) or `tests/e2e` (pages) with every change.
