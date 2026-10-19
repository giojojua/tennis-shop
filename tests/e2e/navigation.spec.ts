import { expect, test } from "@playwright/test";

test("header nav opens each category and marks the current one", async ({ page }) => {
  await page.goto("/en");
  const nav = page.getByRole("navigation", { name: "Main" });

  for (const name of ["Rackets", "Shoes", "Balls", "Strings", "Bags"]) {
    await nav.getByRole("link", { name, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    await expect(nav.getByRole("link", { name, exact: true })).toHaveAttribute("aria-current", "page");
  }
});

test("hero button goes to rackets", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("link", { name: "Shop rackets →" }).click();
  await expect(page).toHaveURL(/\/shop\/rackets$/);
});

test("logo goes home", async ({ page }) => {
  await page.goto("/en/shop/bags");
  await page.getByRole("banner").getByRole("link", { name: "Baseline" }).click();
  await expect(page).toHaveURL(/\/en$/);
});

test("brand tiles open the brand page", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("link", { name: /^Luxilon/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Luxilon" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("42 products");
});

test("in light mode the dark hero fills the area behind the header at every width", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  // 1440/1280: one-row header · 1100/900/700: nav wraps to a second row, so the header is taller
  for (const width of [1440, 1280, 1100, 900, 700]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/en");
    const heroTop = await page.locator("main > section").first().evaluate((el) => el.getBoundingClientRect().top);
    expect(heroTop, `hero top at ${width}px`).toBeLessThanOrEqual(0);
  }
});

test("theme toggle switches to dark mode and remembers it", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/en");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "light");

  await page.getByRole("button", { name: "Toggle dark mode" }).click();
  await expect(html).toHaveAttribute("data-theme", "dark");

  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "dark");
});
