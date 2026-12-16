import "server-only";
import { cookies } from "next/headers";
import { createSession, deleteSession, userForSession } from "./accounts";
import { getDb } from "./db";
import type { Db } from "./db-types";

// The sign-in cookie: a random token, httpOnly so page scripts can't read it.
const COOKIE = "session";
// A second cookie with no secret in it, "1" while signed in, so the header (prerendered, served from
// cache) can show the account menu in the browser without asking the server on every page.
export const SIGNED_IN = "signed_in";

export async function startSession(db: Db, userId: string) {
  const { token, expiresAt } = await createSession(db, userId);
  const jar = await cookies();
  const options = { secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: new Date(expiresAt) } as const;
  jar.set(COOKIE, token, { ...options, httpOnly: true });
  jar.set(SIGNED_IN, "1", options);
}

/** The session token from the cookie (to keep this sign-in when ending the others). */
export async function sessionToken() {
  return (await cookies()).get(COOKIE)?.value;
}

/** The signed-in user, or null. */
export async function currentUser() {
  const token = await sessionToken();
  if (!token) return null;
  return userForSession(await getDb(), token);
}

export async function endSession() {
  const jar = await cookies();
  await deleteSession(await getDb(), jar.get(COOKIE)?.value);
  jar.delete(COOKIE);
  jar.delete(SIGNED_IN);
}
