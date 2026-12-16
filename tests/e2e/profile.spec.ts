import { expect, test, type Page } from "@playwright/test";

const t = {
  en: {
    first: "First name", last: "Last name", email: "Email", password: "Password", confirm: "Repeat password", create: "Create account",
    current: "Current password", newPassword: "New password", save: "Save changes", saved: "Saved.", change: "Change password",
    changed: "Password changed.", details: "Personal details", passwordTitle: "Password", orders: "Orders", hello: "Hello",
    menu: "Account menu", signIn: "Sign in", signOut: "Sign out", wrong: "The email or password is wrong.",
    currentWrong: "The current password is wrong.", currentRequired: "Enter your current password.", firstRequired: "Enter your first name.",
  },
  ka: {
    first: "სახელი", last: "გვარი", email: "ელფოსტა", password: "პაროლი", confirm: "გაიმეორე პაროლი", create: "ანგარიშის შექმნა",
    current: "მიმდინარე პაროლი", newPassword: "ახალი პაროლი", save: "ცვლილებების შენახვა", saved: "შენახულია.", change: "პაროლის შეცვლა",
    changed: "პაროლი შეიცვალა.", details: "პირადი მონაცემები", passwordTitle: "პაროლი", orders: "შეკვეთები", hello: "გამარჯობა",
    menu: "ანგარიშის მენიუ", signIn: "შესვლა", signOut: "გასვლა", wrong: "ელფოსტა ან პაროლი არასწორია.",
    currentWrong: "მიმდინარე პაროლი არასწორია.", currentRequired: "შეიყვანე მიმდინარე პაროლი.", firstRequired: "შეიყვანე სახელი.",
  },
};

const newEmail = () => `profile-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.ge`;
const PASSWORD = "forehand-2026";

for (const lang of ["en", "ka"] as const) {
  const s = t[lang];
  const main = (page: Page) => page.getByRole("main");
  const details = (page: Page) => main(page).getByRole("form", { name: s.details });
  const passwordForm = (page: Page) => main(page).getByRole("form", { name: s.passwordTitle });

  async function register(page: Page, email: string) {
    await page.goto(`/${lang}/register`);
    await main(page).getByLabel(s.first).fill("Nino");
    await main(page).getByLabel(s.last).fill("Beridze");
    await main(page).getByLabel(s.email).fill(email);
    await main(page).getByLabel(s.password, { exact: true }).fill(PASSWORD);
    await main(page).getByLabel(s.confirm).fill(PASSWORD);
    await main(page).getByRole("button", { name: s.create }).click();
    await expect(page).toHaveURL(new RegExp(`/${lang}/account$`));
  }

  async function signIn(page: Page, email: string, password: string) {
    await page.goto(`/${lang}/login`);
    await main(page).getByLabel(s.email).fill(email);
    await main(page).getByLabel(s.password, { exact: true }).fill(password);
    await main(page).getByRole("button", { name: s.signIn, exact: true }).click();
  }

  test(`the profile shows your details to edit, and no orders (${lang})`, async ({ page }) => {
    const email = newEmail();
    await register(page, email);
    await expect(details(page).getByLabel(s.first)).toHaveValue("Nino");
    await expect(details(page).getByLabel(s.last)).toHaveValue("Beridze");
    await expect(details(page).getByLabel(s.email)).toHaveValue(email);
    await expect(main(page).getByRole("heading", { name: s.orders })).toHaveCount(0);
    await expect(details(page).getByLabel(s.current)).toHaveCount(0); // only when the email changes
  });

  test(`changing your name (${lang})`, async ({ page }) => {
    await register(page, newEmail());
    const menuButton = page.getByRole("banner").getByRole("button", { name: s.menu });
    await menuButton.click(); // seen once with the old name
    await expect(page.locator("#account-menu")).toContainText("Nino Beridze");
    await page.keyboard.press("Escape");
    await details(page).getByLabel(s.first).fill("");
    await details(page).getByRole("button", { name: s.save }).click();
    await expect(details(page).getByText(s.firstRequired)).toBeVisible();

    await details(page).getByLabel(s.first).fill("Nina");
    await details(page).getByLabel(s.last).fill("Abashidze");
    await details(page).getByRole("button", { name: s.save }).click();
    await expect(details(page).getByRole("status")).toHaveText(s.saved);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`${s.hello}, Nina`);
    await expect(details(page).getByLabel(s.last)).toHaveValue("Abashidze");

    await menuButton.click();
    await expect(page.locator("#account-menu")).toContainText("Nina Abashidze"); // and fresh after the change
    await page.reload();
    await expect(details(page).getByLabel(s.first)).toHaveValue("Nina");
  });

  test(`changing your email needs your current password (${lang})`, async ({ page, context }) => {
    const email = newEmail();
    const moved = newEmail();
    await register(page, email);
    await details(page).getByLabel(s.email).fill(moved);
    const current = details(page).getByLabel(s.current);
    await expect(current).toBeVisible();
    await details(page).getByRole("button", { name: s.save }).click();
    await expect(details(page).getByText(s.currentRequired)).toBeVisible();

    await details(page).getByLabel(s.current).fill("wrong-password");
    await details(page).getByRole("button", { name: s.save }).click();
    await expect(details(page).getByText(s.currentWrong)).toBeVisible();

    await details(page).getByLabel(s.current).fill(PASSWORD);
    await details(page).getByRole("button", { name: s.save }).click();
    await expect(details(page).getByRole("status")).toHaveText(s.saved);
    await expect(details(page).getByLabel(s.email)).toHaveValue(moved);
    await expect(details(page).getByLabel(s.current)).toHaveCount(0);

    await context.clearCookies();
    await signIn(page, email, PASSWORD);
    await expect(main(page).getByRole("alert")).toHaveText(s.wrong);
    await signIn(page, moved, PASSWORD);
    await expect(page).toHaveURL(new RegExp(`/${lang}/account$`));
  });

  test(`changing your password signs out your other devices (${lang})`, async ({ page, browser }) => {
    const email = newEmail();
    await register(page, email);
    const other = await browser.newPage();
    await other.goto(`/${lang}/login`);
    await other.getByRole("main").getByLabel(s.email).fill(email);
    await other.getByRole("main").getByLabel(s.password, { exact: true }).fill(PASSWORD);
    await other.getByRole("main").getByRole("button", { name: s.signIn, exact: true }).click();
    await expect(other).toHaveURL(new RegExp(`/${lang}/account$`));

    const form = passwordForm(page);
    await form.getByLabel(s.current).fill("wrong-password");
    await form.getByLabel(s.newPassword).fill("backhand-2026");
    await form.getByLabel(s.confirm).fill("backhand-2026");
    await form.getByRole("button", { name: s.change }).click();
    await expect(form.getByText(s.currentWrong)).toBeVisible();

    await form.getByLabel(s.current).fill(PASSWORD);
    await form.getByLabel(s.newPassword).fill("backhand-2026");
    await form.getByLabel(s.confirm).fill("backhand-2026");
    await form.getByRole("button", { name: s.change }).click();
    await expect(form.getByRole("status")).toContainText(s.changed);
    await expect(form.getByLabel(s.current)).toHaveValue(""); // the form clears

    await page.reload();
    await expect(page).toHaveURL(new RegExp(`/${lang}/account$`)); // still signed in here
    await other.reload();
    await expect(other).toHaveURL(new RegExp(`/${lang}/login$`)); // but not there
    await other.close();

    await page.getByRole("main").getByRole("button", { name: s.signOut }).click();
    await signIn(page, email, PASSWORD);
    await expect(main(page).getByRole("alert")).toHaveText(s.wrong);
    await signIn(page, email, "backhand-2026");
    await expect(page).toHaveURL(new RegExp(`/${lang}/account$`));
  });
}
