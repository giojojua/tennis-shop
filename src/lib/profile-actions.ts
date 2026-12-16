"use server";

import { refresh } from "next/cache";
import { changePassword, updateDetails } from "./accounts";
import { getDb } from "./db";
import { currentUser, sessionToken } from "./session";
import { validateDetails, validatePasswordChange, type FieldErrors } from "./validate";

export type ProfileState = {
  errors?: FieldErrors;
  error?: "emailTaken" | "currentWrong" | "tooMany" | "signedOut" | "server";
  values?: { firstName: string; lastName: string; email: string };
  /** Bumped on every successful save, so the form can say "Saved." again after a second save. */
  saved?: number;
};

const text = (form: FormData, key: string) => String(form.get(key) ?? "");

/** First name, last name and email. A new email also needs the current password. */
export async function saveDetails(prev: ProfileState, form: FormData): Promise<ProfileState> {
  const values = { firstName: text(form, "firstName"), lastName: text(form, "lastName"), email: text(form, "email") };
  const errors = validateDetails(values);
  if (Object.keys(errors).length) return { errors, values };
  try {
    const user = await currentUser();
    if (!user) return { error: "signedOut", values };
    const result = await updateDetails(await getDb(), user, { ...values, current: text(form, "current") });
    if ("error" in result) {
      if (result.error === "currentRequired") return { errors: { current: "currentRequired" }, values };
      return { error: result.error, values };
    }
  } catch (e) {
    console.error("saving details failed", e);
    return { error: "server", values };
  }
  refresh(); // the page shows the new name
  return { saved: (prev.saved ?? 0) + 1 };
}

/** A new password; signs out every other device. */
export async function savePassword(prev: ProfileState, form: FormData): Promise<ProfileState> {
  const input = { current: text(form, "current"), password: text(form, "password"), confirm: text(form, "confirm") };
  const errors = validatePasswordChange(input);
  if (Object.keys(errors).length) return { errors };
  try {
    const user = await currentUser();
    if (!user) return { error: "signedOut" };
    const result = await changePassword(await getDb(), user, input.current, input.password, await sessionToken());
    if ("error" in result) return { error: result.error };
  } catch (e) {
    console.error("changing password failed", e);
    return { error: "server" };
  }
  return { saved: (prev.saved ?? 0) + 1 };
}
