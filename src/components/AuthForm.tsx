"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { login, register, type AuthState } from "@/lib/auth-actions";
import { href } from "@/lib/i18n";
import { useLang } from "./LangProvider";
import styles from "./AuthForm.module.css";

/** Sign-in or registration form. Errors show under their field; a form-wide error shows on top. */
export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { lang, t: all } = useLang();
  const t = all.account;
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? login : register, {});
  const [show, setShow] = useState(false);
  const err = (field: "name" | "email" | "password" | "confirm") => state.errors?.[field] && t.errors[state.errors[field]!];

  const field = (name: "name" | "email" | "password" | "confirm", props: React.InputHTMLAttributes<HTMLInputElement>) => {
    const error = err(name);
    const hint = name === "password" && mode === "register" ? t.passwordHint : undefined;
    const described = [error && `${name}-error`, hint && `${name}-hint`].filter(Boolean).join(" ") || undefined;
    return (
      <div className={styles.field}>
        <label htmlFor={name}>{t[name]}</label>
        <div className={styles.inputWrap}>
          <input id={name} name={name} className="field" aria-invalid={error ? true : undefined} aria-describedby={described} {...props} />
          {name === "password" && (
            <button type="button" className={styles.reveal} aria-pressed={show} onClick={() => setShow(!show)}>
              {show ? t.hidePassword : t.showPassword}
            </button>
          )}
        </div>
        {hint && !error && <small id={`${name}-hint`} className="muted">{hint}</small>}
        {error && <small id={`${name}-error`} className={styles.error}>{error}</small>}
      </div>
    );
  };

  return (
    <form action={action} className={`card ${styles.form}`} noValidate>
      <input type="hidden" name="lang" value={lang} />
      {state.error && (
        <p role="alert" className={styles.banner}>
          {t.errors[state.error]}{" "}
          {state.error === "emailTaken" && <Link href={href(lang, "/login")}>{t.submitLogin} →</Link>}
        </p>
      )}
      {mode === "register" && field("name", { type: "text", autoComplete: "name", required: true, maxLength: 80, defaultValue: state.values?.name })}
      {field("email", { type: "email", autoComplete: "email", required: true, inputMode: "email", defaultValue: state.values?.email })}
      {field("password", {
        type: show ? "text" : "password",
        autoComplete: mode === "login" ? "current-password" : "new-password",
        required: true,
        minLength: mode === "register" ? 8 : undefined,
      })}
      {/* Typed twice when registering; "Show password" reveals both */}
      {mode === "register" && field("confirm", { type: show ? "text" : "password", autoComplete: "new-password", required: true })}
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
