import { expect, test, type Page } from "@playwright/test";

const t = {
  en: { account: "Account", menu: "Account menu", profile: "Profile", orders: "Orders", first: "First name", last: "Last name", email: "Email", password: "Password", confirm: "Repeat password", differ: "The passwords don't match.", create: "Create account", signIn: "Sign in", signOut: "Sign out", hello: "Hello", taken: "There's already an account", wrong: "The email or password is wrong." },
  ka: { account: "ანგარიში", menu: "ანგარიშის მენიუ", profile: "პროფილი", orders: "შეკვეთები", first: "სახელი", last: "გვარი", email: "ელფოსტა", password: "პაროლი", confirm: "გაიმეორე პაროლი", differ: "პაროლები ერთმანეთს არ ემთხვევა.", create: "ანგარიშის შექმნა", signIn: "შესვლა", signOut: "გასვლა", hello: "გამარჯობა", taken: "ამ ელფოსტით ანგარიში უკვე არსებობს", wrong: "ელფოსტა ან პაროლი არასწორია." },
};

// A fresh email per test, so runs never collide in the shared local database
const newEmail = () => `player-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.ge`;

for (const lang of ["en", "ka"] as const) {
  const s = t[lang];
  const main = (page: Page) => page.getByRole("main"); // only the visible page (Next keeps the last one hidden)

  async function register(page: Page, email: string, first = "Nino", last = "Beridze") {
    await page.goto(`/${lang}/register`);
    await main(page).getByLabel(s.first).fill(first);
    await main(page).getByLabel(s.last).fill(last);
    await main(page).getByLabel(s.email).fill(email);
    await main(page).getByLabel(s.password, { exact: true }).fill("forehand-2026");
    await main(page).getByLabel(s.confirm).fill("forehand-2026");
    await main(page).getByRole("button", { name: s.create }).click();
  }

  test(`register, sign out and sign back in (${lang})`, async ({ page }) => {
    const email = newEmail();
    await register(page, email);
    await expect(page).toHaveURL(new RegExp(`/${lang}/account$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`${s.hello}, Nino`);
    await expect(main(page).getByLabel(s.email)).toHaveValue(email); // in the profile form

    await main(page).getByRole("button", { name: s.signOut }).click();
    await expect(page).toHaveURL(new RegExp(`/${lang}$`));

    await page.goto(`/${lang}/login`);
    await main(page).getByLabel(s.email).fill(email.toUpperCase());
    await main(page).getByLabel(s.password, { exact: true }).fill("wrong-password");
    await main(page).getByRole("button", { name: s.signIn, exact: true }).click();
    await expect(main(page).getByRole("alert")).toHaveText(s.wrong);
    await expect(main(page).getByLabel(s.email)).toHaveValue(email.toUpperCase()); // kept after an error

    await main(page).getByLabel(s.password, { exact: true }).fill("forehand-2026");
    await main(page).getByRole("button", { name: s.signIn, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/${lang}/account$`));
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Nino");
  });

  test(`one account per email (${lang})`, async ({ page, context }) => {
    const email = newEmail();
    await register(page, email);
    await expect(page).toHaveURL(new RegExp(`/${lang}/account$`));
    await context.clearCookies();
    await register(page, email, "Someone", "Else");
    await expect(main(page).getByRole("alert")).toContainText(s.taken);
    await expect(page).toHaveURL(new RegExp(`/${lang}/register$`));
  });

  test(`the form explains what's missing (${lang})`, async ({ page }) => {
    await page.goto(`/${lang}/register`);
    await main(page).getByLabel(s.email).fill("not-an-email");
    await main(page).getByLabel(s.password, { exact: true }).fill("short");
    // Skip the browser's own checks to reach the server's messages
    await main(page).locator("form").evaluate((f) => ((f as HTMLFormElement).noValidate = true));
    await main(page).getByRole("button", { name: s.create }).click();
    for (const label of [s.first, s.last, s.email]) await expect(main(page).getByLabel(label)).toHaveAttribute("aria-invalid", "true");
    await expect(main(page).getByLabel(s.password, { exact: true })).toHaveAttribute("aria-invalid", "true");
    await expect(main(page).getByLabel(s.confirm)).toHaveAttribute("aria-invalid", "true");
  });

  test(`the password must be typed the same twice (${lang})`, async ({ page }) => {
    await page.goto(`/${lang}/register`);
    await main(page).getByLabel(s.first).fill("Nino");
    await main(page).getByLabel(s.last).fill("Beridze");
    await main(page).getByLabel(s.email).fill(newEmail());
    await main(page).getByLabel(s.password, { exact: true }).fill("forehand-2026");
    await main(page).getByLabel(s.confirm).fill("forehand-2025");
    await main(page).getByRole("button", { name: s.create }).click();
    await expect(main(page).getByLabel(s.confirm)).toHaveAttribute("aria-invalid", "true");
    await expect(main(page).getByText(s.differ)).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`/${lang}/register$`));
  });

  test(`the account page needs a sign-in (${lang})`, async ({ page }) => {
    await page.goto(`/${lang}/account`);
    await expect(page).toHaveURL(new RegExp(`/${lang}/login$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(s.signIn);
  });

  test(`signed in, the header's account button opens a menu (${lang})`, async ({ page }) => {
    const email = newEmail();
    await register(page, email);
    await expect(page).toHaveURL(new RegExp(`/${lang}/account$`));
    const banner = page.getByRole("banner");
    const button = banner.getByRole("button", { name: s.menu });
    await expect(banner.getByRole("link", { name: s.account, exact: true })).toHaveCount(0);

    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    const menu = banner.locator("#account-menu");
    await expect(menu).toContainText("Nino Beridze");
    await expect(menu).toContainText(email);
    await expect(menu.getByRole("link", { name: s.profile })).toHaveAttribute("aria-current", "page");
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();

    await button.click();
    await menu.getByRole("link", { name: s.orders }).click();
    await expect(page).toHaveURL(new RegExp(`/${lang}/account/orders$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(s.orders);
    await expect(menu).toBeHidden(); // closes after following a link

    await button.click();
    await page.getByRole("heading", { level: 1 }).click(); // a click outside closes it
    await expect(menu).toBeHidden();

    await button.click();
    await menu.getByRole("button", { name: s.signOut }).click();
    await expect(page).toHaveURL(new RegExp(`/${lang}$`));
    await expect(banner.getByRole("link", { name: s.account, exact: true })).toBeVisible();
    await page.goto(`/${lang}/account/orders`);
    await expect(page).toHaveURL(new RegExp(`/${lang}/login$`)); // orders need a sign-in too
  });

  test(`the header links to the account (${lang})`, async ({ page }) => {
    await page.goto(`/${lang}`);
    await page.getByRole("banner").getByRole("link", { name: s.account }).click();
    await expect(page).toHaveURL(new RegExp(`/${lang}/login$`));
  });
}

test("showing the password on Create account shows both fields", async ({ page }) => {
  await page.goto("/en/register");
  const fields = [page.getByRole("main").getByLabel("Password", { exact: true }), page.getByRole("main").getByLabel("Repeat password")];
  for (const f of fields) await expect(f).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Show password" }).click();
  for (const f of fields) await expect(f).toHaveAttribute("type", "text");
});

test("the password can be shown while typing", async ({ page }) => {
  await page.goto("/en/login");
  const password = page.getByRole("main").getByLabel("Password", { exact: true });
  await expect(password).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");
});

test("a stale signed-in cookie without a session falls back to the plain account link", async ({ page, context }) => {
  await context.addCookies([{ name: "signed_in", value: "1", url: "http://localhost:3100" }]);
  await page.goto("/en");
  const banner = page.getByRole("banner");
  await banner.getByRole("button", { name: "Account menu" }).click();
  await expect(banner.getByRole("link", { name: "Account", exact: true })).toBeVisible();
  expect((await context.cookies()).some((c) => c.name === "signed_in")).toBe(false);
});
