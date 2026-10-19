# Design files

`design/canvas/` is a copy of the design canvas: https://claude.ai/artifact/EdqDRdm9DJakGEYdJq2zeS

The canvas is the source of truth. These files are a versioned snapshot, so design changes show up in pull requests next to the code they belong to. After changing the canvas, copy its files here in the same PR.

## Layout

`canvas.json` places the boards in six rows, five pages each (Home, Category · Rackets, Product, Cart, Search):

| Row | Width | Theme | Files |
|---|---|---|---|
| Desktop | 1440px | Light | `Main`, `Shop`, `Product`, `Cart`, `Search` |
| Desktop | 1440px | Dark | `Desktop-Dark-*` |
| Laptop / tablet | 1024px | Light | `Tablet-*` |
| Laptop / tablet | 1024px | Dark | `Tablet-Dark-*` |
| Mobile | 390px | Light | `Mobile-Home`, `Mobile-Shop`, `Mobile-Product`, `Mobile-Cart`, `Mobile-Search` |
| Mobile | 390px | Dark | `Mobile-Dark-*` |

Plus `Tokens.dc.html`: colours, type and components in both themes.

The canvas has two **pages** with the same layout: **ქართული (Georgian)**, which opens first, holds the `Ka-*` boards; **English** holds the boards above. `Ka-Main`, `Ka-Shop`, … are the Georgian versions of the ten light boards; `Ka-Desktop-Dark-*`, `Ka-Tablet-*`, `Ka-Tablet-Dark-*` and `Ka-Mobile-Dark-*` are wrappers that import them. The language switch in each board's header links to the same board in the other language.

## How the boards fit together

- **The ten light boards hold the real designs:** the five desktop ones and the five mobile ones (and their ten `Ka-*` Georgian copies).
- **The other twenty boards are thin wrappers.** Each one imports a light board and either turns dark mode on (`dark="{{ true }}"`) or shows it at 1024px. Change a light board and every version of it updates; never edit the wrappers to change a design.
- **The tablet rows** reuse the desktop designs at 1024px. That's where the site's laptop/tablet layout applies (641–1240px), with the navigation on a second row inside the header.

## File format

Each `*.dc.html` file is one artboard in the canvas's Design Component format: HTML with `{{holes}}`, `<sc-for>`/`<sc-if>`, and a small `Component` class that runs the interactions. The files render inside the canvas editor, not as standalone web pages; `support.js` is provided by the editor.
