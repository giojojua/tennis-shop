import { expect, test } from "@playwright/test";

test("header nav opens each category and marks the current one", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });

  for (const name of ["Rackets", "Shoes", "Balls", "Strings", "Bags"]) {
    await nav.getByRole("link", { name, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    await expect(nav.getByRole("link", { name, exact: true })).toHaveAttribute("aria-current", "page");
  }
});

test("hero button goes to rackets", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Shop rackets →" }).click();
  await expect(page).toHaveURL(/\/shop\/rackets$/);
});

test("logo goes home", async ({ page }) => {
  await page.goto("/shop/bags");
  await page.getByRole("banner").getByRole("link", { name: "Baseline" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("brand tiles open the brand page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /^Luxilon/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Luxilon" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("42 products");
});

test("theme toggle switches to dark mode and remembers it", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "light");

  await page.getByRole("button", { name: "Toggle dark mode" }).click();
  await expect(html).toHaveAttribute("data-theme", "dark");

  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "dark");
});
