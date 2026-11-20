import { beforeEach, describe, expect, it } from "vitest";
import { ATTEMPT_WINDOW, MAX_ATTEMPTS, SESSION_DAYS, checkLogin, createSession, createUser, deleteSession, userForSession } from "@/lib/accounts";
import { SCHEMA } from "@/lib/schema";
import type { Db } from "@/lib/db-types";
import { hashPassword, sha256, verifyPassword } from "@/lib/password";
import { validateRegistration } from "@/lib/validate";
import { sqliteDb } from "./sqlite-d1";

let db: Db;
beforeEach(async () => {
  db = sqliteDb();
  await db.batch(SCHEMA.map((sql) => db.prepare(sql)));
});

const nino = { name: "Nino Beridze", email: "Nino@Example.ge ", password: "forehand-2026" };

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
  it("needs a name, a valid email and 8+ characters", () => {
    expect(validateRegistration({ name: " ", email: "nope", password: "short", confirm: "short" })).toEqual({ name: "nameRequired", email: "emailInvalid", password: "passwordShort" });
    expect(validateRegistration(form)).toEqual({});
    expect(validateRegistration({ ...form, name: "x".repeat(81) }).name).toBe("nameLong");
  });

  it("needs the password typed twice, the same both times", () => {
    expect(validateRegistration({ ...form, confirm: "" })).toEqual({ confirm: "confirmRequired" });
    expect(validateRegistration({ ...form, confirm: "forehand-2025" })).toEqual({ confirm: "passwordsDiffer" });
    expect(validateRegistration({ ...form, confirm: "Forehand-2026" })).toEqual({ confirm: "passwordsDiffer" }); // case counts
  });
});

describe("accounts", () => {
  it("registers once per email, ignoring case and spaces", async () => {
    const first = await createUser(db, nino);
    expect("user" in first && first.user).toMatchObject({ name: "Nino Beridze", email: "nino@example.ge" });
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

describe("migration file", () => {
  it("matches the schema the app creates at runtime", async () => {
    const { readFileSync } = await import("node:fs");
    const squash = (sql: string) => sql.replace(/--.*$/gm, "").replace(/\s+/g, "");
    const file = squash(readFileSync("migrations/0001_accounts.sql", "utf8"));
    for (const sql of SCHEMA) expect(file).toContain(squash(sql));
  });
});
