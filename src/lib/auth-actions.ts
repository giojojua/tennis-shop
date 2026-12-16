"use server";

import { redirect } from "next/navigation";
import { checkLogin, createUser } from "./accounts";
import { getDb } from "./db";
import { href, isLang, type Lang } from "./i18n";
import { endSession, startSession } from "./session";
import { validateRegistration, type FieldErrors } from "./validate";

export type AuthState = {
  errors?: FieldErrors;
  error?: "emailTaken" | "wrongLogin" | "tooMany" | "server";
  values?: { firstName?: string; lastName?: string; email?: string };
};

const text = (form: FormData, key: string) => String(form.get(key) ?? "");
const langOf = (form: FormData): Lang => {
  const lang = text(form, "lang");
  return isLang(lang) ? lang : "ka";
};

export async function register(_: AuthState, form: FormData): Promise<AuthState> {
  const lang = langOf(form);
  const input = { firstName: text(form, "firstName"), lastName: text(form, "lastName"), email: text(form, "email"), password: text(form, "password") };
  const values = { firstName: input.firstName, lastName: input.lastName, email: input.email };
  const errors = validateRegistration({ ...input, confirm: text(form, "confirm") });
  if (Object.keys(errors).length) return { errors, values };
  try {
    const db = await getDb();
    const result = await createUser(db, input);
    if ("error" in result) return { error: result.error, values };
    await startSession(db, result.user.id);
  } catch (e) {
    console.error("register failed", e);
    return { error: "server", values };
  }
  redirect(href(lang, "/account"));
}

export async function login(_: AuthState, form: FormData): Promise<AuthState> {
  const lang = langOf(form);
  const email = text(form, "email");
  try {
    const db = await getDb();
    const result = await checkLogin(db, email, text(form, "password"));
    if ("error" in result) return { error: result.error, values: { email } };
    await startSession(db, result.user.id);
  } catch (e) {
    console.error("login failed", e);
    return { error: "server", values: { email } };
  }
  redirect(href(lang, "/account"));
}

export async function logout(form: FormData) {
  await endSession();
  redirect(href(langOf(form), "/"));
}
