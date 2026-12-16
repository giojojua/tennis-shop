"use client";

import { useActionState, useState } from "react";
import { saveDetails, savePassword, type ProfileState } from "@/lib/profile-actions";
import { NAME_MAX, normalizeEmail, type Field } from "@/lib/validate";
import { useLang } from "./LangProvider";
import { TextField } from "./TextField";
import styles from "./AuthForm.module.css";
import page from "@/app/[lang]/account/page.module.css";

type Details = { firstName: string; lastName: string; email: string };

const Check = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

/** Errors for a field, including "current password is wrong", which the server reports for the whole form. */
function useErrors(state: ProfileState) {
  const { t } = useLang();
  return (field: Field) => {
    if (field === "current" && state.error === "currentWrong") return t.account.errors.currentWrong;
    const key = state.errors?.[field];
    return key ? t.account.errors[key] : undefined;
  };
}

function Banner({ state }: { state: ProfileState }) {
  const { t } = useLang();
  if (!state.error || state.error === "currentWrong") return null;
  return <p role="alert" className={styles.banner}>{t.account.errors[state.error]}</p>;
}

/** First name, last name and email. Changing the email asks for the current password. */
export function DetailsForm({ user }: { user: Details }) {
  const { t: all } = useLang();
  const t = all.account;
  const [state, action, pending] = useActionState<ProfileState, FormData>(saveDetails, {});
  const err = useErrors(state);
  const values = state.values ?? user;
  // What's typed in the email field; forgotten after each save, when the form resets
  const [typed, setTyped] = useState<{ after: ProfileState; email: string } | null>(null);
  const email = typed?.after === state ? typed.email : values.email;
  const emailChanged = normalizeEmail(email) !== user.email;

  return (
    <form action={action} className={page.form} noValidate aria-labelledby="details">
      <h2 id="details">{t.details}</h2>
      <Banner state={state} />
      <div className={styles.pair}>
        <TextField id="d-firstName" name="firstName" label={t.firstName} error={err("firstName")} autoComplete="given-name" required maxLength={NAME_MAX} defaultValue={values.firstName} />
        <TextField id="d-lastName" name="lastName" label={t.lastName} error={err("lastName")} autoComplete="family-name" required maxLength={NAME_MAX} defaultValue={values.lastName} />
      </div>
      <TextField
        id="d-email"
        name="email"
        label={t.email}
        error={err("email")}
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        defaultValue={values.email}
        onChange={(e) => setTyped({ after: state, email: e.target.value })}
      />
      {emailChanged && (
        <TextField id="d-current" name="current" label={t.current} hint={t.currentForEmail} error={err("current")} type="password" autoComplete="current-password" required />
      )}
      {state.saved && (
        <p role="status" className={styles.status}>
          <Check />
          {t.saved}
        </p>
      )}
      <div>
        <button type="submit" className="btn btn-solid" disabled={pending} aria-busy={pending || undefined}>
          {pending ? t.working : t.save}
        </button>
      </div>
    </form>
  );
}

/** Current password, then the new one twice. Other devices are signed out afterwards. */
export function PasswordForm() {
  const { t: all } = useLang();
  const t = all.account;
  const [state, action, pending] = useActionState<ProfileState, FormData>(savePassword, {});
  const err = useErrors(state);
  const [show, setShow] = useState(false);
  const type = show ? "text" : "password";

  return (
    <form action={action} className={page.form} noValidate aria-labelledby="password-title">
      <h2 id="password-title">{t.passwordTitle}</h2>
      <Banner state={state} />
      <TextField
        id="p-current"
        name="current"
        label={t.current}
        error={err("current")}
        type={type}
        autoComplete="current-password"
        required
        reveal={{ shown: show, toggle: () => setShow(!show), show: t.showPassword, hide: t.hidePassword }}
      />
      <TextField id="p-password" name="password" label={t.newPassword} hint={t.passwordHint} error={err("password")} type={type} autoComplete="new-password" required minLength={8} />
      <TextField id="p-confirm" name="confirm" label={t.confirm} error={err("confirm")} type={type} autoComplete="new-password" required />
      {state.saved && (
        <p role="status" className={styles.status}>
          <Check />
          {t.passwordChanged}
        </p>
      )}
      <div>
        <button type="submit" className="btn btn-solid" disabled={pending} aria-busy={pending || undefined}>
          {pending ? t.working : t.changePassword}
        </button>
      </div>
    </form>
  );
}
