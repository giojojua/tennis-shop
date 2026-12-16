// Accounts and sessions on top of the database. Every function takes the database,
// so the same code runs on Cloudflare D1 and in the unit tests.
import type { Db } from "./db-types";
import { hashPassword, newToken, sha256, verifyPassword } from "./password";
import { cleanName, normalizeEmail } from "./validate";

export type User = { id: string; email: string; firstName: string; lastName: string; name: string; createdAt: number };

/** How long a sign-in lasts. */
export const SESSION_DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;

/** Too many wrong passwords for one email in this window locks sign-in for that email. */
export const MAX_ATTEMPTS = 10;
export const ATTEMPT_WINDOW = 15 * 60 * 1000;

let dummy: Promise<string> | undefined;

type Row = { id: string; email: string; name: string; first_name: string; last_name: string; password_hash: string; created_at: number };
const toUser = (r: Row): User => ({
  id: r.id,
  email: r.email,
  firstName: r.first_name,
  lastName: r.last_name,
  name: [r.first_name, r.last_name].filter(Boolean).join(" ") || r.name,
  createdAt: r.created_at,
});

const isUniqueError = (e: unknown) => String(e).includes("UNIQUE");

export async function createUser(db: Db, input: { firstName: string; lastName: string; email: string; password: string }, now = Date.now()) {
  const email = normalizeEmail(input.email);
  const taken = await db.prepare("SELECT 1 FROM users WHERE email = ?").bind(email).first();
  if (taken) return { error: "emailTaken" as const };
  const firstName = cleanName(input.firstName);
  const lastName = cleanName(input.lastName);
  const user: User = { id: crypto.randomUUID(), email, firstName, lastName, name: `${firstName} ${lastName}`, createdAt: now };
  try {
    await db
      .prepare("INSERT INTO users (id, email, name, first_name, last_name, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .bind(user.id, user.email, user.name, firstName, lastName, await hashPassword(input.password), now)
      .run();
  } catch (e) {
    // Two sign-ups with the same email at once: the UNIQUE index catches the second
    if (isUniqueError(e)) return { error: "emailTaken" as const };
    throw e;
  }
  return { user };
}

export async function checkLogin(db: Db, emailInput: string, password: string, now = Date.now()) {
  const email = normalizeEmail(emailInput);
  const recent = await db
    .prepare("SELECT COUNT(*) AS n FROM login_attempts WHERE email = ? AND at > ?")
    .bind(email, now - ATTEMPT_WINDOW)
    .first<{ n: number }>();
  if ((recent?.n ?? 0) >= MAX_ATTEMPTS) return { error: "tooMany" as const };

  const row = await db.prepare("SELECT * FROM users WHERE email = ?").bind(email).first<Row>();
  // Hash anyway when there's no such user, so both cases take the same time
  dummy ??= hashPassword("not a real password");
  const ok = await verifyPassword(password, row?.password_hash ?? (await dummy));
  if (!row || !ok) {
    await db.batch([
      db.prepare("INSERT INTO login_attempts (email, at) VALUES (?, ?)").bind(email, now),
      db.prepare("DELETE FROM login_attempts WHERE at < ?").bind(now - ATTEMPT_WINDOW),
    ]);
    return { error: "wrongLogin" as const };
  }
  await db.prepare("DELETE FROM login_attempts WHERE email = ?").bind(email).run();
  return { user: toUser(row) };
}

/** The current password of a signed-in user, with the same lockout as signing in. */
async function checkCurrent(db: Db, user: User, password: string, now: number) {
  const result = await checkLogin(db, user.email, password, now);
  if ("error" in result) return result.error === "tooMany" ? ("tooMany" as const) : ("currentWrong" as const);
  return null;
}

/**
 * Name and email from the profile form. A new email needs the current password,
 * so someone at an unlocked computer can't take the account over.
 */
export async function updateDetails(
  db: Db,
  user: User,
  input: { firstName: string; lastName: string; email: string; current?: string },
  now = Date.now(),
) {
  const email = normalizeEmail(input.email);
  if (email !== user.email) {
    if (!input.current) return { error: "currentRequired" as const };
    const problem = await checkCurrent(db, user, input.current, now);
    if (problem) return { error: problem };
    if (await db.prepare("SELECT 1 FROM users WHERE email = ? AND id != ?").bind(email, user.id).first()) return { error: "emailTaken" as const };
  }
  const firstName = cleanName(input.firstName);
  const lastName = cleanName(input.lastName);
  try {
    await db
      .prepare("UPDATE users SET first_name = ?, last_name = ?, name = ?, email = ? WHERE id = ?")
      .bind(firstName, lastName, `${firstName} ${lastName}`, email, user.id)
      .run();
  } catch (e) {
    if (isUniqueError(e)) return { error: "emailTaken" as const };
    throw e;
  }
  return { user: { ...user, firstName, lastName, name: `${firstName} ${lastName}`, email } };
}

/** A new password. Every other sign-in of this account ends; `keepToken`'s session stays. */
export async function changePassword(db: Db, user: User, current: string, password: string, keepToken: string | undefined, now = Date.now()) {
  const problem = await checkCurrent(db, user, current, now);
  if (problem) return { error: problem };
  await db.batch([
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").bind(await hashPassword(password), user.id),
    db.prepare("DELETE FROM sessions WHERE user_id = ? AND id != ?").bind(user.id, keepToken ? await sha256(keepToken) : ""),
  ]);
  return { ok: true as const };
}

/** Starts a session and returns the token for the cookie. Only its hash is stored. */
export async function createSession(db: Db, userId: string, now = Date.now()) {
  const token = newToken();
  const expiresAt = now + SESSION_DAYS * DAY;
  await db.batch([
    db.prepare("INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)").bind(await sha256(token), userId, now, expiresAt),
    db.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(now),
  ]);
  return { token, expiresAt };
}

export async function userForSession(db: Db, token: string | undefined, now = Date.now()) {
  if (!token) return null;
  const row = await db
    .prepare("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ? AND s.expires_at > ?")
    .bind(await sha256(token), now)
    .first<Row>();
  return row ? toUser(row) : null;
}

export async function deleteSession(db: Db, token: string | undefined) {
  if (token) await db.prepare("DELETE FROM sessions WHERE id = ?").bind(await sha256(token)).run();
}
