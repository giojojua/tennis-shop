import { expect, test } from "@playwright/test";

test("typing shows suggestions and Enter opens the highlighted product", async ({ page }) => {
  await page.goto("/en");
  const box = page.getByRole("banner").getByRole("combobox", { name: "Search products" });
  await box.fill("pure aero");

  const list = page.getByRole("listbox", { name: "Suggestions" });
  await expect(list.getByRole("option")).toHaveCount(6);
  await expect(list).toContainText("Pure Aero 98");

  await box.press("ArrowDown");
  await box.press("Enter");
  await expect(page).toHaveURL(/\/product\/babolat-pure-aero/);
});

test("Enter without a highlight opens all results", async ({ page }) => {
  await page.goto("/en");
  const box = page.getByRole("banner").getByRole("combobox", { name: "Search products" });
  await box.fill("rpm blast");
  await expect(page.getByRole("listbox", { name: "Suggestions" })).toBeVisible();
  await box.press("Enter");

  await expect(page).toHaveURL(/\/search\?q=rpm(\+|%20)blast/);
  await expect(page.getByRole("heading", { name: "Results for “rpm blast”" })).toBeVisible();
  await expect(page.locator("article").first()).toContainText("RPM Blast");
});

test("Escape closes the suggestions", async ({ page }) => {
  await page.goto("/en");
  const box = page.getByRole("banner").getByRole("combobox", { name: "Search products" });
  await box.fill("wilson");
  await expect(page.getByRole("listbox", { name: "Suggestions" })).toBeVisible();
  await box.press("Escape");
  await expect(page.getByRole("listbox", { name: "Suggestions" })).toBeHidden();
});

test("no matches suggests popular searches", async ({ page }) => {
  await page.goto("/en/search?q=xyzzy");
  await expect(page.getByRole("heading", { name: "Nothing matches “xyzzy”" })).toBeVisible();
  await page.getByRole("navigation", { name: "Popular searches" }).getByRole("link", { name: "Pro Staff" }).click();
  await expect(page.getByRole("heading", { name: "Results for “Pro Staff”" })).toBeVisible();
});
