"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { login, register, type AuthState } from "@/lib/auth-actions";
import { href } from "@/lib/i18n";
import { NAME_MAX, type Field } from "@/lib/validate";
import { useLang } from "./LangProvider";
import { TextField } from "./TextField";
import styles from "./AuthForm.module.css";

/** Sign-in or registration form. Errors show under their field; a form-wide error shows on top. */
export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { lang, t: all } = useLang();
  const t = all.account;
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? login : register, {});
  const [show, setShow] = useState(false);
  const err = (field: Field) => (state.errors?.[field] ? t.errors[state.errors[field]] : undefined);
  const reveal = { shown: show, toggle: () => setShow(!show), show: t.showPassword, hide: t.hidePassword };

  return (
    <form action={action} className={`card ${styles.form}`} noValidate>
      <input type="hidden" name="lang" value={lang} />
      {state.error && (
        <p role="alert" className={styles.banner}>
          {t.errors[state.error]}{" "}
          {state.error === "emailTaken" && <Link href={href(lang, "/login")}>{t.submitLogin} →</Link>}
        </p>
      )}
      {mode === "register" && (
        <div className={styles.pair}>
          <TextField name="firstName" label={t.firstName} error={err("firstName")} autoComplete="given-name" required maxLength={NAME_MAX} defaultValue={state.values?.firstName} />
          <TextField name="lastName" label={t.lastName} error={err("lastName")} autoComplete="family-name" required maxLength={NAME_MAX} defaultValue={state.values?.lastName} />
        </div>
      )}
      <TextField name="email" label={t.email} error={err("email")} type="email" autoComplete="email" required inputMode="email" defaultValue={state.values?.email} />
      <TextField
        name="password"
        label={t.password}
        error={err("password")}
        hint={mode === "register" ? t.passwordHint : undefined}
        reveal={reveal}
        type={show ? "text" : "password"}
        autoComplete={mode === "login" ? "current-password" : "new-password"}
        required
        minLength={mode === "register" ? 8 : undefined}
      />
      {/* Typed twice when registering; "Show password" reveals both */}
      {mode === "register" && <TextField name="confirm" label={t.confirm} error={err("confirm")} type={show ? "text" : "password"} autoComplete="new-password" required />}
      <button type="submit" className="btn btn-solid" disabled={pending} aria-busy={pending || undefined}>
        {pending ? t.working : mode === "login" ? t.submitLogin : t.submitRegister}
      </button>
      <p className={styles.switch}>
        {mode === "login" ? t.noAccount : t.haveAccount}{" "}
        <Link href={href(lang, mode === "login" ? "/register" : "/login")}>{mode === "login" ? t.registerTitle : t.submitLogin}</Link>
      </p>
    </form>
  );
}
