// Checks for the account forms. Return error keys (see dict.account.errors).

export type Field = "firstName" | "lastName" | "email" | "password" | "confirm" | "current";
export type FieldError =
  | "firstNameRequired"
  | "lastNameRequired"
  | "nameLong"
  | "emailInvalid"
  | "passwordShort"
  | "passwordLong"
  | "confirmRequired"
  | "passwordsDiffer"
  | "currentRequired";
export type FieldErrors = Partial<Record<Field, FieldError>>;

export const normalizeEmail = (email: string) => email.trim().toLowerCase();
/** Trimmed, with runs of spaces made single. */
export const cleanName = (name: string) => name.trim().replace(/\s+/g, " ");

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const NAME_MAX = 50;

type Names = { firstName: string; lastName: string; email: string };

/** First name, last name and email: registration and the profile form. */
export function validateDetails(input: Names): FieldErrors {
  const errors: FieldErrors = {};
  const first = cleanName(input.firstName);
  const last = cleanName(input.lastName);
  if (!first) errors.firstName = "firstNameRequired";
  else if (first.length > NAME_MAX) errors.firstName = "nameLong";
  if (!last) errors.lastName = "lastNameRequired";
  else if (last.length > NAME_MAX) errors.lastName = "nameLong";
  const email = normalizeEmail(input.email);
  if (!EMAIL.test(email) || email.length > 254) errors.email = "emailInvalid";
  return errors;
}

/** A new password, typed twice (`confirm`). */
function validateNewPassword(password: string, confirm: string): FieldErrors {
  const errors: FieldErrors = {};
  if (password.length < 8) errors.password = "passwordShort";
  else if (password.length > 200) errors.password = "passwordLong";
  if (!confirm) errors.confirm = "confirmRequired";
  else if (confirm !== password) errors.confirm = "passwordsDiffer";
  return errors;
}

export function validateRegistration(input: Names & { password: string; confirm: string }): FieldErrors {
  return { ...validateDetails(input), ...validateNewPassword(input.password, input.confirm) };
}

/** Changing the password: the current one, then the new one twice. */
export function validatePasswordChange(input: { current: string; password: string; confirm: string }): FieldErrors {
  return { ...(input.current ? {} : { current: "currentRequired" as const }), ...validateNewPassword(input.password, input.confirm) };
}
