import { expect, test } from "@playwright/test";
import photos from "../../src/data/photos.json";

const ids = Object.keys(photos);

test("product photos load from the shop's own storage", async ({ page }) => {
  test.skip(ids.length === 0, "no photos downloaded yet");
  await page.goto(`/en/product/${ids[0]}`);
  const img = page.locator("main img").first();
  await expect(img).toBeVisible();
  await expect(img).toHaveAttribute("src", new RegExp(`products%2F${ids[0]}\\.webp|/products/${ids[0]}\\.webp`));
  expect(await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
});
