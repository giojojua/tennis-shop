import { expect, test } from "@playwright/test";

test("the site opens in Georgian", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/ka$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ka");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("დაეუფლე");
  await expect(page.getByRole("navigation", { name: "მთავარი მენიუ" }).getByRole("link", { name: "ჩოგნები" })).toBeVisible();
});

test("old English-less links open the Georgian page", async ({ page }) => {
  await page.goto("/shop/rackets");
  await expect(page).toHaveURL(/\/ka\/shop\/rackets$/);
  await expect(page.getByRole("heading", { level: 1, name: "ჩოგნები" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("370 პროდუქტი");
});

test("the header switch opens the same page in the other language and back", async ({ page }) => {
  await page.goto("/ka/product/wilson-team-6-pack-navy");
  await expect(page.getByRole("button", { name: /^კალათაში დამატება · / })).toBeVisible();

  await page.getByRole("link", { name: "Switch to English" }).click();
  await expect(page).toHaveURL(/\/en\/product\/wilson-team-6-pack-navy$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("button", { name: /Add to cart/ })).toBeVisible();

  await page.getByRole("link", { name: "ქართულად" }).click();
  await expect(page).toHaveURL(/\/ka\/product\/wilson-team-6-pack-navy$/);
  await expect(page.getByText("ფერი Navy")).toBeVisible();
});

test("searching in Georgian keeps you in Georgian", async ({ page }) => {
  await page.goto("/ka");
  const box = page.getByRole("banner").getByRole("combobox", { name: "პროდუქტების ძიება" });
  await box.fill("ჩოგნები wilson");
  await box.press("Enter");
  await expect(page).toHaveURL(/\/ka\/search\?q=/);
  await expect(page.getByRole("heading", { level: 2 })).toContainText("შედეგები");
  await page.locator("main article a").first().click();
  await expect(page).toHaveURL(/\/ka\/product\/wilson-/);
});

test("the Georgian cart", async ({ page }) => {
  await page.goto("/ka/product/dunlop-atp-4-ball-can");
  await page.getByRole("button", { name: /^კალათაში დამატება · / }).click();
  await page.getByRole("link", { name: "კალათის ნახვა →" }).click();
  await expect(page).toHaveURL(/\/ka\/cart$/);
  await expect(page.getByRole("heading", { level: 1, name: "შენი კალათა" })).toBeVisible();
  await expect(page.getByText("დღგ-ს ჩათვლით")).toBeVisible();
});

test("unknown pages say so in the page's language", async ({ page }) => {
  await page.goto("/ka/product/no-such-racket");
  await expect(page.getByText("გვერდი ვერ მოიძებნა.")).toBeVisible();
  await page.goto("/en/shop/no-such-category");
  await expect(page.getByText("This page could not be found.")).toBeVisible();
});

test("from 768px the header has two rows: logo, search and buttons, then the categories", async ({ page }) => {
  for (const width of [1440, 1280, 1024, 768]) {
    await page.setViewportSize({ width, height: 800 });
    for (const lang of ["ka", "en"]) {
      await page.goto(`/${lang}/shop/rackets`);
      await page.evaluate(() => document.fonts.ready);
      const banner = page.getByRole("banner");
      const box = async (l: ReturnType<typeof banner.locator>) => (await l.boundingBox())!;
      const logo = await box(banner.getByRole("link", { name: "Baseline" }).first());
      const cart = await box(banner.locator(`a[href="/${lang}/cart"]`));
      const nav = await box(banner.getByRole("navigation").first());
      const where = `${lang} at ${width}px`;
      expect(Math.abs(cart.y + cart.height / 2 - (logo.y + logo.height / 2)), where).toBeLessThan(6); // buttons beside the logo
      expect(nav.y, where).toBeGreaterThan(cart.y + cart.height - 2); // categories underneath
      expect((await box(banner.locator("> div").first())).height, where).toBeLessThan(130); // and nothing more
    }
  }
});

test("up to 767px the header uses the phone layout: buttons beside the logo, search below, category chips", async ({ page }) => {
  for (const width of [767, 700, 641]) {
    await page.setViewportSize({ width, height: 800 });
    for (const lang of ["ka", "en"]) {
      await page.goto(`/${lang}/shop/rackets`);
      await page.evaluate(() => document.fonts.ready);
      const banner = page.getByRole("banner");
      const box = async (l: ReturnType<typeof banner.locator>) => (await l.boundingBox())!;
      const logo = await box(banner.getByRole("link", { name: "Baseline" }).first());
      const cart = await box(banner.locator(`a[href="/${lang}/cart"]`));
      const search = await box(banner.getByRole("search"));
      const where = `${lang} at ${width}px`;
      expect(Math.abs(cart.y + cart.height / 2 - (logo.y + logo.height / 2)), where).toBeLessThan(6);
      expect(search.y, where).toBeGreaterThan(cart.y + cart.height - 2); // search on its own row
      const categories = lang === "en" ? "Categories" : "კატეგორიები";
      await expect(banner.getByRole("navigation", { name: categories }), where).toBeVisible(); // chips under the pill
      await expect(page.locator("main").getByRole("navigation", { name: categories }), where).toBeHidden(); // the page's own chips step aside
    }
  }
});

test("the cart button is a bag icon and the count, without the word", async ({ page }) => {
  await page.goto("/en");
  const cart = page.getByRole("banner").getByRole("link", { name: "Cart, 0 items" });
  await expect(cart.locator("svg")).toBeVisible();
  await expect(cart).toHaveText("0");
});

test("prices are in lari, written the way each language does", async ({ page }) => {
  await page.goto("/ka/product/wilson-defyer-100");
  await expect(page.locator("main").getByText(/^815\s₾/).first()).toBeVisible();
  await page.goto("/en/product/wilson-defyer-100");
  await expect(page.locator("main").getByText(/^₾815/).first()).toBeVisible();
  await expect(page.locator("body")).not.toContainText("€");
});
