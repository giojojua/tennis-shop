import { expect, test } from "@playwright/test";
import photos from "../../src/data/photos.json";

const navy = "/en/product/wilson-team-6-pack-navy";
const count = photos["wilson-team-6-pack-navy"].images.length;

test("thumbnails switch the photo", async ({ page }) => {
  await page.goto(navy);
  const thumbs = page.getByRole("group", { name: "Photos" }).getByRole("button");
  expect(count).toBeGreaterThan(1);
  await expect(thumbs).toHaveCount(count);
  await expect(thumbs.first()).toHaveAttribute("aria-pressed", "true");
  await thumbs.nth(1).click();
  await expect(thumbs.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: new RegExp(`^Zoom:.*photo 2 of ${count}`) })).toBeVisible();
});

test("the viewer opens, zooms, pages and closes", async ({ page }) => {
  await page.goto(navy);
  await page.getByRole("button", { name: /^Zoom:/ }).click();
  const viewer = page.getByRole("dialog", { name: /photos/ });
  await expect(viewer).toBeVisible();
  await expect(viewer.getByText(`1 / ${count}`)).toBeVisible();

  const zoomed = viewer.locator("[data-zoomed]");
  await expect(zoomed).toHaveCount(0);
  await viewer.getByRole("button", { name: "Zoom in" }).click();
  await expect(zoomed).toHaveCount(1);
  await expect(viewer.getByRole("button", { name: "Zoom out" })).toHaveAttribute("aria-pressed", "true");

  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByText(`2 / ${count}`)).toBeVisible();
  await expect(zoomed).toHaveCount(0); // a new photo starts unzoomed

  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
});

test("choosing a colour shows that colour's photos", async ({ page }) => {
  await page.goto(navy);
  const colours = page.getByRole("list", { name: "Colours" });
  await expect(colours.getByRole("link", { name: "Navy" })).toHaveAttribute("aria-current", "true");
  const before = await page.getByRole("button", { name: /^Zoom:/ }).locator("img").getAttribute("src");

  await colours.getByRole("link", { name: "Oatmilk" }).click();
  await expect(page).toHaveURL(/wilson-team-6-pack-oatmilk$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Team 6 Pack Oatmilk");
  await expect(page.getByText("Colour Oatmilk")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Zoom:/ }).locator("img")).not.toHaveAttribute("src", before!);
  expect(await page.getByRole("button", { name: /^Zoom:/ }).locator("img").getAttribute("src")).toContain("oatmilk");
});

test("shoes list every colourway, without a photo the drawing takes the colour", async ({ page }) => {
  await page.goto("/en/product/nike-men-s-zoom-vapor-12-hc-magnolia");
  const colours = page.getByRole("list", { name: "Colours" }).getByRole("link");
  expect(await colours.count()).toBeGreaterThan(1);
  await expect(page.getByRole("link", { name: "Magnolia" })).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("button", { name: /^Zoom:/ })).toHaveCount(0);
  await expect(page.locator("main svg path[fill='#f1e9dc']").first()).toBeVisible();
});

test("products in a single colour have no colour choice", async ({ page }) => {
  await page.goto("/en/product/wilson-blade-98-16x19-v10");
  await expect(page.getByRole("list", { name: "Colours" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Zoom:/ })).toBeVisible();
});
