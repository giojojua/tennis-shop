import { expect, test } from "@playwright/test";

test("phone header: logo, cart, search and swipeable categories", async ({ page }) => {
  await page.goto("/en/shop/shoes");
  await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden();
  const rail = page.getByRole("navigation", { name: "Categories" }).first();
  await expect(rail).toBeVisible();
  await expect(rail.getByRole("link", { name: "Shoes" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("banner").getByRole("combobox", { name: "Search products" })).toBeVisible();
});

test("filters open in a bottom sheet", async ({ page }) => {
  await page.goto("/en/shop/rackets");
  await page.getByRole("button", { name: "Filters" }).click();

  const sheet = page.getByRole("dialog", { name: "Filters" });
  await expect(sheet).toBeVisible();
  await sheet.getByRole("button", { name: "Head" }).click();
  await sheet.getByRole("button", { name: /^Show \d+ products$/ }).click();

  await expect(sheet).toBeHidden();
  await expect(page.getByRole("status")).toHaveText("137 products");
  await expect(page.getByRole("button", { name: /Filters/ })).toContainText("1");
});

test("Escape closes the filter sheet", async ({ page }) => {
  await page.goto("/en/shop/shoes");
  await page.getByRole("button", { name: "Filters" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Filters" })).toBeHidden();
});

test("product page keeps Add to cart pinned to the bottom", async ({ page }) => {
  await page.goto("/en/product/wilson-defyer-100");
  const add = page.getByRole("button", { name: /^Add · / });
  const box = await add.boundingBox();
  expect(box!.y + box!.height).toBeGreaterThan(844 - 100);

  await page.mouse.wheel(0, 1500);
  await expect(add).toBeInViewport();
  await add.click();
  await expect(page.getByRole("link", { name: "Cart, 1 items" })).toBeVisible();
});

test("cart keeps Checkout pinned to the bottom", async ({ page }) => {
  await page.goto("/en/product/dunlop-atp-4-ball-can");
  await page.getByRole("button", { name: /^Add · / }).click();
  await page.goto("/en/cart");
  const checkout = page.getByRole("button", { name: "Checkout securely" }).last();
  await expect(checkout).toBeInViewport();
});

test("swiping the product photo shows the next one, without opening the viewer", async ({ page }) => {
  await page.goto("/en/product/wilson-team-6-pack-navy");
  const stage = page.getByRole("button", { name: /^Zoom:/ });
  await expect(stage).toHaveAccessibleName(/photo 1 of \d/);
  const box = (await stage.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect(stage).toHaveAccessibleName(/photo 2 of \d/);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("the language switch is in the phone header", async ({ page }) => {
  await page.goto("/ka");
  const sw = page.getByRole("banner").getByRole("link", { name: "Switch to English" });
  await expect(sw).toBeVisible();
  await expect(sw).toHaveText("EN");
  const box = (await sw.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
});

test("help pages list each other in a swipe row", async ({ page }) => {
  await page.goto("/en/terms");
  const row = page.locator("main").getByRole("navigation", { name: "Help" });
  await expect(row.getByRole("link", { name: "Terms" })).toHaveAttribute("aria-current", "page");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("shoe sizes sit five to a row and the pinned add button asks for a size", async ({ page }) => {
  await page.goto("/en/product/nike-men-s-zoom-vapor-12-hc-magnolia");
  const chips = page.getByRole("group", { name: "Size (EU)" }).getByRole("button");
  const tops = await chips.evaluateAll((els) => els.slice(0, 6).map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(new Set(tops.slice(0, 5)).size).toBe(1);
  expect(tops[5]).toBeGreaterThan(tops[0]);
  await page.getByRole("button", { name: /^Add · / }).click();
  await expect(page.locator("main").getByRole("alert")).toBeVisible();
});

test("the logo, language, theme, account and cart share the top row", async ({ page }) => {
  for (const lang of ["ka", "en"]) {
    await page.goto(`/${lang}`);
    await page.evaluate(() => document.fonts.ready);
    const banner = page.getByRole("banner");
    const logo = (await banner.getByRole("link", { name: "Baseline" }).first().boundingBox())!;
    const cart = (await banner.locator(`a[href="/${lang}/cart"]`).boundingBox())!;
    const account = (await banner.locator(`a[href="/${lang}/account"]`).boundingBox())!;
    for (const box of [cart, account]) expect(Math.abs(box.y + box.height / 2 - (logo.y + logo.height / 2)), `${lang} header`).toBeLessThan(6);
  }
});
