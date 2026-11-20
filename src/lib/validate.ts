// Checks for the sign-in and registration forms. Returns error keys (see dict.account.errors).

export type FieldErrors = Partial<
  Record<"name" | "email" | "password" | "confirm", "nameRequired" | "nameLong" | "emailInvalid" | "passwordShort" | "passwordLong" | "confirmRequired" | "passwordsDiffer">
>;

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** `confirm` is the password typed a second time. */
export function validateRegistration(input: { name: string; email: string; password: string; confirm: string }): FieldErrors {
  const errors: FieldErrors = {};
  const name = input.name.trim();
  if (!name) errors.name = "nameRequired";
  else if (name.length > 80) errors.name = "nameLong";
  const email = normalizeEmail(input.email);
  if (!EMAIL.test(email) || email.length > 254) errors.email = "emailInvalid";
  if (input.password.length < 8) errors.password = "passwordShort";
  else if (input.password.length > 200) errors.password = "passwordLong";
  if (!input.confirm) errors.confirm = "confirmRequired";
  else if (input.confirm !== input.password) errors.confirm = "passwordsDiffer";
  return errors;
}
