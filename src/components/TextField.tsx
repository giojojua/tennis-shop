"use client";

import styles from "./AuthForm.module.css";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  name: string;
  label: string;
  /** Element id; defaults to the name. Give one when a page has two forms with the same field. */
  id?: string;
  error?: string;
  hint?: string;
  /** A "Show password" button inside the field. */
  reveal?: { shown: boolean; toggle: () => void; show: string; hide: string };
};

/** A labelled input with its hint or error underneath, as on the sign-in, registration and profile forms. */
export function TextField({ name, label, id = name, error, hint, reveal, ...input }: Props) {
  const described = [error && `${id}-error`, hint && !error && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.inputWrap}>
        <input id={id} name={name} className="field" aria-invalid={error ? true : undefined} aria-describedby={described} {...input} />
        {reveal && (
          <button type="button" className={styles.reveal} aria-pressed={reveal.shown} onClick={reveal.toggle}>
            {reveal.shown ? reveal.hide : reveal.show}
          </button>
        )}
      </div>
      {hint && !error && <small id={`${id}-hint`} className="muted">{hint}</small>}
      {error && <small id={`${id}-error`} className={styles.error}>{error}</small>}
    </div>
  );
}
