import { expect, test } from "@playwright/test";

const shoe = "/en/product/nike-men-s-zoom-vapor-12-hc-magnolia";

test("a shoe needs a size before it goes in the cart", async ({ page }) => {
  await page.goto(shoe);
  const sizes = page.getByRole("group", { name: "Size (EU)" });
  await expect(sizes.getByRole("button")).toHaveCount(11);
  await expect(page.getByRole("link", { name: "Size guide" }).first()).toHaveAttribute("href", "/en/size-guide");

  await page.getByRole("button", { name: /^Add to cart · / }).click();
  await expect(page.locator("main").getByRole("alert")).toHaveText("Choose your size first.");
  await expect(page.getByRole("status")).toHaveCount(0);

  await sizes.getByRole("button", { name: "42.5", exact: true }).click();
  await expect(page.locator("main").getByRole("alert")).toHaveCount(0);
  await page.getByRole("button", { name: /^Add to cart · / }).click();
  await page.getByRole("link", { name: "View cart →" }).click();
  await expect(page.locator("main article").first()).toContainText("EU 42.5");
});

test("women's shoes have women's sizes", async ({ page }) => {
  await page.goto("/en/shop/shoes");
  await page.getByRole("group", { name: "Gender" }).getByRole("button", { name: "Women" }).click();
  await page.locator("main article a").first().click();
  const sizes = page.getByRole("group", { name: "Size (EU)" });
  await expect(sizes.getByRole("button").first()).toHaveText("36");
  await expect(sizes.getByRole("button").last()).toHaveText("42");
});

test("the + on a shoe card opens the product page to choose a size", async ({ page }) => {
  await page.goto("/en/shop/shoes");
  const plus = page.getByRole("link", { name: /^Choose a size: / }).first();
  await plus.click();
  await expect(page).toHaveURL(/\/en\/product\//);
  await expect(page.getByRole("group", { name: "Size (EU)" })).toBeVisible();
});

test("Georgian shoe page", async ({ page }) => {
  await page.goto("/ka/product/nike-men-s-zoom-vapor-12-hc-magnolia");
  await page.getByRole("button", { name: /^კალათაში დამატება · / }).click();
  await expect(page.locator("main").getByRole("alert")).toHaveText("ჯერ აირჩიე ზომა.");
  await page.getByRole("group", { name: "ზომა (EU)" }).getByRole("button", { name: "44", exact: true }).click();
  await page.getByRole("button", { name: /^კალათაში დამატება · / }).click();
  await expect(page.getByRole("status")).toContainText("დაემატა კალათაში.");
});
