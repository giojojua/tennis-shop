import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { ATTEMPT_WINDOW, MAX_ATTEMPTS, SESSION_DAYS, changePassword, checkLogin, createSession, createUser, deleteSession, updateDetails, userForSession, type User } from "@/lib/accounts";
import { SCHEMA, ensureSchema } from "@/lib/schema";
import type { Db } from "@/lib/db-types";
import { hashPassword, sha256, verifyPassword } from "@/lib/password";
import { validateDetails, validatePasswordChange, validateRegistration } from "@/lib/validate";
import { sqliteDb } from "./sqlite-d1";

let db: Db;
beforeEach(async () => {
  db = sqliteDb();
  await db.batch(SCHEMA.map((sql) => db.prepare(sql)));
});

const nino = { firstName: " Nino ", lastName: "Beridze", email: "Nino@Example.ge ", password: "forehand-2026" };
const register = async () => ((await createUser(db, nino)) as { user: User }).user;

describe("passwords", () => {
  it("are hashed with a salt and verified", async () => {
    const a = await hashPassword("secret-123");
    const b = await hashPassword("secret-123");
    expect(a).toMatch(/^pbkdf2\$100000\$[\w-]+\$[\w-]+$/);
    expect(a).not.toBe(b); // different salt each time
    expect(await verifyPassword("secret-123", a)).toBe(true);
    expect(await verifyPassword("secret-124", a)).toBe(false);
    expect(await verifyPassword("secret-123", "garbage")).toBe(false);
  });
});

describe("registration form", () => {
  const form = { ...nino, confirm: nino.password };
  it("needs a first name, a last name, a valid email and 8+ characters", () => {
    expect(validateRegistration({ firstName: " ", lastName: "", email: "nope", password: "short", confirm: "short" })).toEqual({
      firstName: "firstNameRequired",
      lastName: "lastNameRequired",
      email: "emailInvalid",
      password: "passwordShort",
    });
    expect(validateRegistration(form)).toEqual({});
    expect(validateRegistration({ ...form, firstName: "x".repeat(51) }).firstName).toBe("nameLong");
    expect(validateRegistration({ ...form, lastName: "x".repeat(51) }).lastName).toBe("nameLong");
  });

  it("needs the password typed twice, the same both times", () => {
    expect(validateRegistration({ ...form, confirm: "" })).toEqual({ confirm: "confirmRequired" });
    expect(validateRegistration({ ...form, confirm: "forehand-2025" })).toEqual({ confirm: "passwordsDiffer" });
    expect(validateRegistration({ ...form, confirm: "Forehand-2026" })).toEqual({ confirm: "passwordsDiffer" }); // case counts
  });
});

describe("profile forms", () => {
  it("check the same name and email rules", () => {
    expect(validateDetails({ firstName: "Nino", lastName: "Beridze", email: "nino@example.ge" })).toEqual({});
    expect(validateDetails({ firstName: "", lastName: " ", email: "x@" })).toEqual({ firstName: "firstNameRequired", lastName: "lastNameRequired", email: "emailInvalid" });
  });

  it("need the current password, then a new one twice", () => {
    expect(validatePasswordChange({ current: "", password: "short", confirm: "" })).toEqual({ current: "currentRequired", password: "passwordShort", confirm: "confirmRequired" });
    expect(validatePasswordChange({ current: "old-one-123", password: "new-one-123", confirm: "new-one-123" })).toEqual({});
  });
});

describe("accounts", () => {
  it("registers once per email, ignoring case and spaces", async () => {
    const first = await createUser(db, nino);
    expect("user" in first && first.user).toMatchObject({ firstName: "Nino", lastName: "Beridze", name: "Nino Beridze", email: "nino@example.ge" });
    expect(await createUser(db, { ...nino, email: "NINO@example.GE" })).toEqual({ error: "emailTaken" });
  });

  it("never stores the password itself", async () => {
    await createUser(db, nino);
    const row = await db.prepare("SELECT password_hash FROM users").first<{ password_hash: string }>();
    expect(row!.password_hash).not.toContain(nino.password);
  });

  it("signs in with the right password only, with the same answer for an unknown email", async () => {
    await createUser(db, nino);
    expect(await checkLogin(db, " nino@example.ge", nino.password)).toMatchObject({ user: { email: "nino@example.ge" } });
    expect(await checkLogin(db, "nino@example.ge", "wrong-password")).toEqual({ error: "wrongLogin" });
    expect(await checkLogin(db, "nobody@example.ge", nino.password)).toEqual({ error: "wrongLogin" });
  });

  it("locks an email after too many wrong passwords, then lets it in again later", async () => {
    await createUser(db, nino);
    const now = Date.now();
    for (let i = 0; i < MAX_ATTEMPTS; i++) await checkLogin(db, nino.email, "wrong", now);
    expect(await checkLogin(db, nino.email, nino.password, now)).toEqual({ error: "tooMany" });
    expect(await checkLogin(db, nino.email, nino.password, now + ATTEMPT_WINDOW + 1)).toHaveProperty("user");
  });
});

describe("sessions", () => {
  it("find the user by the cookie token, which is stored only as a hash", async () => {
    const { user } = (await createUser(db, nino)) as { user: { id: string } };
    const { token, expiresAt } = await createSession(db, user.id);
    expect(expiresAt - Date.now()).toBeGreaterThan((SESSION_DAYS - 1) * 864e5);
    expect(await userForSession(db, token)).toMatchObject({ id: user.id, name: "Nino Beridze" });
    expect(await db.prepare("SELECT 1 FROM sessions WHERE id = ?").bind(token).first()).toBeNull();
    expect(await db.prepare("SELECT 1 FROM sessions WHERE id = ?").bind(await sha256(token)).first()).not.toBeNull();
    expect(await userForSession(db, "made-up-token")).toBeNull();
    expect(await userForSession(db, undefined)).toBeNull();
  });

  it("expire, and end on sign-out", async () => {
    const { user } = (await createUser(db, nino)) as { user: { id: string } };
    const { token, expiresAt } = await createSession(db, user.id);
    expect(await userForSession(db, token, expiresAt + 1)).toBeNull();
    await deleteSession(db, token);
    expect(await userForSession(db, token)).toBeNull();
  });
});

describe("profile edits", () => {
  it("change the name, and the email only with the current password", async () => {
    const user = await register();
    expect(await updateDetails(db, user, { firstName: "  Nina ", lastName: "Beridze  Jr", email: "nino@example.ge" })).toMatchObject({
      user: { firstName: "Nina", lastName: "Beridze Jr", name: "Nina Beridze Jr" },
    });
    const moved = { firstName: "Nina", lastName: "Beridze", email: "nina@example.ge" };
    expect(await updateDetails(db, user, moved)).toEqual({ error: "currentRequired" });
    expect(await updateDetails(db, user, { ...moved, current: "wrong-password" })).toEqual({ error: "currentWrong" });
    expect(await updateDetails(db, user, { ...moved, current: nino.password })).toMatchObject({ user: { email: "nina@example.ge" } });
    expect(await checkLogin(db, "nina@example.ge", nino.password)).toMatchObject({ user: { firstName: "Nina" } });
    expect(await checkLogin(db, "nino@example.ge", nino.password)).toEqual({ error: "wrongLogin" });
  });

  it("can't take another account's email", async () => {
    const user = await register();
    await createUser(db, { ...nino, email: "giorgi@example.ge" });
    expect(await updateDetails(db, user, { firstName: "Nino", lastName: "Beridze", email: "Giorgi@example.ge", current: nino.password })).toEqual({ error: "emailTaken" });
  });

  it("count wrong current passwords towards the sign-in lockout", async () => {
    const user = await register();
    const now = Date.now();
    for (let i = 0; i < MAX_ATTEMPTS; i++) await changePassword(db, user, "wrong", "new-password-1", undefined, now);
    expect(await changePassword(db, user, nino.password, "new-password-1", undefined, now)).toEqual({ error: "tooMany" });
  });
});

describe("changing the password", () => {
  it("needs the current one, then signs out every other device but this one", async () => {
    const user = await register();
    const here = await createSession(db, user.id);
    const elsewhere = await createSession(db, user.id);
    expect(await changePassword(db, user, "wrong", "new-password-1", here.token)).toEqual({ error: "currentWrong" });
    expect(await userForSession(db, elsewhere.token)).not.toBeNull();

    expect(await changePassword(db, user, nino.password, "new-password-1", here.token)).toEqual({ ok: true });
    expect(await userForSession(db, here.token)).toMatchObject({ id: user.id });
    expect(await userForSession(db, elsewhere.token)).toBeNull();
    expect(await checkLogin(db, nino.email, nino.password)).toEqual({ error: "wrongLogin" });
    expect(await checkLogin(db, nino.email, "new-password-1")).toHaveProperty("user");
  });
});

describe("database", () => {
  const columns = async (d: Db) => (await d.prepare("SELECT name, type, \"notnull\", dflt_value FROM pragma_table_info('users') ORDER BY name").all()).results;

  it("built from the migration files matches the one the app builds by itself", async () => {
    const fromFiles = sqliteDb();
    for (const file of ["0001_accounts.sql", "0002_names.sql"]) {
      const sql = readFileSync(`migrations/${file}`, "utf8").replace(/--.*$/gm, "");
      for (const statement of sql.split(";").map((x) => x.trim()).filter(Boolean)) await fromFiles.prepare(statement).run();
    }
    const fresh = sqliteDb();
    await ensureSchema(fresh);
    expect(await columns(fromFiles)).toEqual(await columns(fresh));
  });

  it("made before first and last names gets them, split from the full name", async () => {
    const old = sqliteDb();
    await old.prepare("CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT NOT NULL, created_at INTEGER NOT NULL)").run();
    for (const [id, name] of [["1", "Nino Beridze"], ["2", " Giorgi  de  Tbilisi "], ["3", "Madonna"]])
      await old.prepare("INSERT INTO users VALUES (?, ?, ?, 'x', 0)").bind(id, `${id}@example.ge`, name).run();
    await ensureSchema(old);
    await ensureSchema(old); // and again, harmlessly
    const rows = (await old.prepare("SELECT first_name, last_name FROM users ORDER BY id").all()).results;
    expect(rows).toEqual([
      { first_name: "Nino", last_name: "Beridze" },
      { first_name: "Giorgi", last_name: "de  Tbilisi" },
      { first_name: "Madonna", last_name: "" },
    ]);
  });
});
