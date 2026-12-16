# Design files

`design/canvas/` is a copy of the design canvas: https://claude.ai/artifact/EdqDRdm9DJakGEYdJq2zeS

The canvas is the source of truth. These files are a versioned snapshot, so design changes show up in pull requests next to the code they belong to. After changing the canvas, copy its files here in the same PR.

## Layout

`canvas.json` places the boards in six rows (Home, Category · Rackets, Product, Cart, Search, Help pages, Shoe sizes, Account · Sign in, Profile, Orders):

| Row | Width | Theme | Files |
|---|---|---|---|
| Desktop | 1440px | Light | `Main`, `Shop`, `Product`, `Cart`, `Search`, `Info` (help pages), `Shoe` (product with shoe sizes), `Account` (sign in, create account), `Profile` (edit details and password), `Orders` |
| Desktop | 1440px | Dark | `Desktop-Dark-*` |
| Laptop / tablet | 1024px | Light | `Tablet-*` |
| Laptop / tablet | 1024px | Dark | `Tablet-Dark-*` |
| Mobile | 390px | Light | `Mobile-Home`, `Mobile-Shop`, `Mobile-Product`, `Mobile-Cart`, `Mobile-Search`, `Mobile-Info`, `Mobile-Shoe`, `Mobile-Account`, `Mobile-Profile`, `Mobile-Orders` |
| Mobile | 390px | Dark | `Mobile-Dark-*` |

Plus `Tokens.dc.html`: colours, type and components in both themes.

The canvas has two **pages** with the same layout: **ქართული (Georgian)**, which opens first, holds the `Ka-*` boards; **English** holds the boards above. `Ka-Main`, `Ka-Shop`, … are the Georgian versions of the ten light boards; `Ka-Desktop-Dark-*`, `Ka-Tablet-*`, `Ka-Tablet-Dark-*` and `Ka-Mobile-Dark-*` are wrappers that import them. The language switch in each board's header links to the same board in the other language.

## How the boards fit together

- **The ten light boards hold the real designs:** the five desktop ones and the five mobile ones (and their ten `Ka-*` Georgian copies).
- **The other twenty boards are thin wrappers.** Each one imports a light board and either turns dark mode on (`dark="{{ true }}"`) or shows it at 1024px. Change a light board and every version of it updates; never edit the wrappers to change a design.
- **The tablet rows** reuse the desktop designs at 1024px. The header has the same two rows there as on desktop (navigation on a second row inside the pill); the boards show how the rest of the page reflows at 641–1240px.

## Regenerating the Georgian and help boards

`design/tools/ka_boards.py` builds the `Ka-*` boards from the English ones (translations, links, lari format), `design/tools/shoe_boards.py` builds the shoe boards from the Product boards (run it before `ka_boards.py`), `design/tools/info_boards.py` builds the help-page boards from the Cart boards' header and footer plus the page texts in `src/lib/pages.ts`, and `design/tools/auth_boards.py` builds the Account, Profile and Orders boards the same way from the `account` texts in `src/lib/i18n.ts`. `ka_boards.py` also adds the account icon (and the phone cart badge) to the English boards' headers. Edit the English boards, then run them on a copy of the canvas files (`python3 design/tools/ka_boards.py design/canvas`, then `info_boards.py design/canvas pages.json` and `auth_boards.py design/canvas account.json`). `node design/tools/account_texts.mjs > account.json` writes `account.json`. `pages.json` holds `{"en": …, "ka": …}`; the simplest source for it is the `const T = …` object inside the current `Info` and `Ka-Info` boards.

## File format

Each `*.dc.html` file is one artboard in the canvas's Design Component format: HTML with `{{holes}}`, `<sc-for>`/`<sc-if>`, and a small `Component` class that runs the interactions. The files render inside the canvas editor, not as standalone web pages; `support.js` is provided by the editor.
