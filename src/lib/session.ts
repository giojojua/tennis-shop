import "server-only";
import { cookies } from "next/headers";
import { createSession, deleteSession, userForSession } from "./accounts";
import { getDb } from "./db";
import type { Db } from "./db-types";

// The sign-in cookie: a random token, httpOnly so page scripts can't read it.
const COOKIE = "session";

export async function startSession(db: Db, userId: string) {
  const { token, expiresAt } = await createSession(db, userId);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
}

/** The signed-in user, or null. */
export async function currentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return userForSession(await getDb(), token);
}

export async function endSession() {
  const jar = await cookies();
  await deleteSession(await getDb(), jar.get(COOKIE)?.value);
  jar.delete(COOKIE);
}
