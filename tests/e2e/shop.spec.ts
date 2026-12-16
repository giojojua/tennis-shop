import { expect, test } from "@playwright/test";

const prices = (page: import("@playwright/test").Page) =>
  page.locator("article").evaluateAll((cards) =>
    cards.map((c) => Number(c.querySelector('[class*="price"]')?.textContent?.replace(/[^\d.]/g, ""))),
  );

test("brand filter narrows the list", async ({ page }) => {
  await page.goto("/en/shop/rackets");
  await expect(page.getByRole("status")).toHaveText("370 products");

  await page.getByRole("group", { name: "Brand" }).getByRole("button", { name: "Prince" }).click();
  await expect(page.getByRole("status")).toHaveText("36 products");
  await expect(page.locator("article")).toHaveCount(24);

  await page.getByRole("group", { name: "Brand" }).getByRole("button", { name: "All brands" }).click();
  await expect(page.getByRole("status")).toHaveText("370 products");
});

test("junior filter and men/women filter", async ({ page }) => {
  await page.goto("/en/shop/rackets");
  await page.getByRole("group", { name: "Age" }).getByRole("button", { name: "Junior" }).click();
  await expect(page.getByRole("status")).toHaveText("106 products");

  await page.goto("/en/shop/shoes");
  await page.getByRole("group", { name: "Gender" }).getByRole("button", { name: "Women" }).click();
  const names = await page.locator("article").evaluateAll((cards) => cards.map((c) => c.textContent ?? ""));
  expect(names.every((n) => n.includes("Women's"))).toBe(true);
});

test("sorting by price works both ways", async ({ page }) => {
  await page.goto("/en/shop/balls");
  await page.getByLabel("Sort").selectOption("priceAsc");
  const up = await prices(page);
  expect(up).toEqual([...up].sort((a, b) => a - b));

  await page.getByLabel("Sort").selectOption("priceDesc");
  const down = await prices(page);
  expect(down).toEqual([...down].sort((a, b) => b - a));
});

test("show more loads the next 24", async ({ page }) => {
  await page.goto("/en/shop/strings");
  await expect(page.locator("article")).toHaveCount(24);
  await page.getByRole("button", { name: /Show more/ }).click();
  await expect(page.locator("article")).toHaveCount(48);
});

test("the sort box sits on the product-count line, at the right, below all the filter chips", async ({ page }) => {
  for (const width of [1440, 1024, 800]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [lang, label] of [["ka", "დალაგება"], ["en", "Sort"]] as const) {
      await page.goto(`/${lang}/shop/rackets`);
      await page.evaluate(() => document.fonts.ready);
      const main = page.getByRole("main");
      const sort = (await main.getByRole("combobox", { name: label }).boundingBox())!;
      const count = (await main.getByRole("status").boundingBox())!;
      const chips = main.getByRole("group").last().getByRole("button");
      const lastChip = (await chips.last().boundingBox())!;
      const box = (await main.boundingBox())!;
      const where = `${lang} at ${width}px`;
      expect(Math.abs(sort.y + sort.height / 2 - (count.y + count.height / 2)), where).toBeLessThan(8); // same line as "370 products"
      expect(count.x, where).toBeLessThan(sort.x); // count on the left, sort on the right
      expect(box.x + box.width - (sort.x + sort.width), where).toBeLessThan(40);
      expect(sort.y, where).toBeGreaterThan(lastChip.y + lastChip.height); // under every chip
    }
  }
});
