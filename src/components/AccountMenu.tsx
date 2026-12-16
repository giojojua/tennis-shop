"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { logout } from "@/lib/auth-actions";
import { href } from "@/lib/i18n";
import { useLang } from "./LangProvider";
import styles from "./Header.module.css";

// "signed_in=1" is set next to the session cookie (src/lib/session.ts). It holds no secret: it only
// tells the cached header which button to show. The server still checks the real session.
const isSignedIn = () => document.cookie.split("; ").includes("signed_in=1");
const forget = () => (document.cookie = "signed_in=; Max-Age=0; path=/");
const noSubscribe = () => () => {};

type Me = { name: string; email: string };

const Person = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </svg>
);

/** Signed out: a link to the account page (→ sign in). Signed in: a menu with Profile, Orders and Sign out. */
export function AccountMenu() {
  const { lang, t } = useLang();
  const pathname = usePathname(); // re-renders after every navigation, so signing in or out shows at once
  const signedIn = useSyncExternalStore(noSubscribe, isSignedIn, () => false);
  const [, refresh] = useState(0);
  const [openOn, setOpenOn] = useState<string | null>(null); // the page the menu was opened on
  const [me, setMe] = useState<Me | null>(null);
  const open = signedIn && openOn === pathname; // so it closes by itself when a link is followed
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Click outside or Esc closes the menu
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpenOn(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenOn(null);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!signedIn) {
    return (
      <Link href={href(lang, "/account")} className={styles.icon} aria-label={t.account.link} title={t.account.link}>
        <Person />
      </Link>
    );
  }

  const toggle = () => {
    if (open) return setOpenOn(null);
    setOpenOn(pathname);
    // Asked on every open, so a name or email just changed on the profile shows here too
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((user: Me | null) => {
        if (user) return setMe(user);
        forget(); // the session ended on the server: back to the plain link
        setOpenOn(null);
        refresh((n) => n + 1);
      })
      .catch(() => {});
  };

  const item = (path: string, label: string) => {
    const to = href(lang, path);
    return (
      <li>
        <Link href={to} className={styles.menuItem} aria-current={pathname === to ? "page" : undefined}>
          {label}
        </Link>
      </li>
    );
  };

  return (
    <div className={styles.menuWrap} ref={wrap}>
      <button ref={button} type="button" className={`${styles.icon} ${styles.signedIn}`} aria-label={t.account.menu} title={t.account.menu} aria-expanded={open} aria-controls="account-menu" onClick={toggle}>
        <Person />
      </button>
      {open && (
        <div id="account-menu" className={styles.menu}>
          {me && (
            <p className={styles.who}>
              <strong>{me.name}</strong>
              <span>{me.email}</span>
            </p>
          )}
          <ul>
            {item("/account", t.account.profile)}
            {item("/account/orders", t.account.orders)}
          </ul>
          <form
            action={logout}
            onSubmit={() => {
              forget(); // the server clears it too; this updates the header right away
              setMe(null);
            }}
          >
            <input type="hidden" name="lang" value={lang} />
            <button type="submit" className={`${styles.menuItem} ${styles.menuSignOut}`}>
              {t.account.signOut}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
