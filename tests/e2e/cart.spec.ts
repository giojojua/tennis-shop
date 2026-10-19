import { expect, test } from "@playwright/test";

test("add a racket with a grip size, then change and remove it in the cart", async ({ page }) => {
  await page.goto("/en/product/wilson-defyer-100");
  await page.getByRole("group", { name: "Grip size" }).getByRole("button", { name: "L3" }).click();
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await page.getByRole("button", { name: "Add to cart · €560" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added to your cart" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Cart, 2 items" })).toBeVisible();

  await page.getByRole("link", { name: "View cart →" }).click();
  await expect(page).toHaveURL(/\/cart$/);
  const line = page.getByRole("region", { name: "Items" }).locator("article").filter({ has: page.getByRole("link", { name: "Defyer 100", exact: true }) });
  await expect(line).toContainText("Grip L3");
  await expect(line).toContainText("€560");
  await expect(page.getByRole("complementary", { name: "Order summary" })).toContainText("€565.90");

  await line.getByRole("button", { name: "Decrease quantity" }).click();
  await expect(line).toContainText("€280");

  await line.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText("Your cart is empty")).toBeVisible();
});

test("every order pays €5.90 shipping and nothing is free", async ({ page }) => {
  await page.goto("/en/product/dunlop-atp-4-ball-can");
  await page.getByRole("button", { name: /Add to cart/ }).click();
  await page.goto("/en/cart");

  const summary = page.getByRole("complementary", { name: "Order summary" });
  await expect(summary).toContainText("€12.99");
  await expect(summary).toContainText("€5.90");
  await expect(summary).toContainText("€18.89");
  await expect(summary).not.toContainText(/free/i);
  await expect(page.locator("body")).not.toContainText("30-day");
});

test("quick add from a product card and the cart survives a reload", async ({ page }) => {
  await page.goto("/en/shop/bags");
  await page.getByRole("button", { name: /^Add .* to cart$/ }).first().click();
  await expect(page.getByRole("link", { name: "Cart, 1 items" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("link", { name: "Cart, 1 items" })).toBeVisible();
});
