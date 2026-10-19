import { expect, test } from "@playwright/test";

// Every important page loads, has a heading and doesn't scroll sideways.
const pages = [
  { path: "/", heading: /Own the/ },
  { path: "/shop", heading: "Shop all" },
  { path: "/shop/rackets", heading: "Rackets" },
  { path: "/shop/shoes", heading: "Shoes" },
  { path: "/shop/nike", heading: "Nike" },
  { path: "/product/wilson-defyer-100", heading: "Defyer 100" },
  { path: "/search?q=pure%20aero", heading: "Search" },
  { path: "/cart", heading: "Your cart" },
];

for (const { path, heading } of pages) {
  test(`${path} loads`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await expect(page).toHaveTitle(/Baseline/);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test("unknown pages show the not-found page", async ({ page }) => {
  await page.goto("/shop/no-such-category");
  await expect(page.getByText(/could not be found/i)).toBeVisible();
  await page.goto("/product/no-such-racket");
  await expect(page.getByText(/could not be found/i)).toBeVisible();
});

test("nothing on the site is free or mentions a test drive", async ({ page }) => {
  for (const path of ["/", "/shop/rackets", "/product/wilson-defyer-100", "/cart"]) {
    await page.goto(path);
    await expect(page.locator("body")).not.toContainText(/test.?drive|30.?day|\bfree\b/i);
  }
});

test("the tab icon is the logo's tennis ball", async ({ page, request }) => {
  await page.goto("/");
  const svg = page.locator('head link[rel="icon"][type="image/svg+xml"]');
  await expect(svg).toHaveAttribute("href", /\/icon\.svg/);
  const icon = await request.get((await svg.getAttribute("href"))!);
  expect(icon.ok()).toBe(true);
  expect(await icon.text()).toContain("#D7FF3A");
  await expect(page.locator('head link[rel="apple-touch-icon"]')).toHaveAttribute("href", /apple-icon/);
  const ico = await request.get("/favicon.ico");
  expect(ico.ok()).toBe(true);
});
