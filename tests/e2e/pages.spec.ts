import { expect, test } from "@playwright/test";

const pages = [
  { en: "Shipping & returns", ka: "მიწოდება და დაბრუნება", path: "/shipping" },
  { en: "Size guide", ka: "ზომების გზამკვლევი", path: "/size-guide" },
  { en: "Contact us", ka: "კონტაქტი", path: "/contact" },
  { en: "Privacy", ka: "კონფიდენციალურობა", path: "/privacy" },
  { en: "Terms", ka: "წესები და პირობები", path: "/terms" },
];

for (const lang of ["en", "ka"] as const) {
  test(`footer links open every help page (${lang})`, async ({ page }) => {
    for (const p of pages) {
      await page.goto(`/${lang}`);
      await page.getByRole("contentinfo").getByRole("link", { name: p[lang], exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/${lang}${p.path}$`));
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator("main").getByRole("navigation", { name: lang === "en" ? "Help" : "დახმარება" }).getByRole("link", { name: p[lang] })).toHaveAttribute("aria-current", "page");
    }
  });
}

test("the size guide has grip and shoe size tables", async ({ page }) => {
  await page.goto("/en/size-guide");
  await expect(page.getByRole("table", { name: "Racket grip sizes" })).toContainText("4 1/4″");
  await expect(page.getByRole("table", { name: "Men's shoes", exact: true }).getByRole("row")).toHaveCount(12);
  await expect(page.getByRole("table", { name: "Women's shoes" })).toContainText("38.5");
});

test("shipping page states the delivery charge in lari", async ({ page }) => {
  await page.goto("/ka/shipping");
  await expect(page.locator("main")).toContainText(/17\s₾/);
  await page.goto("/en/shipping");
  await expect(page.locator("main")).toContainText("₾17");
});
