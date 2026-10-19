"use client";

import Link from "next/link";
import { useState } from "react";
import { href } from "@/lib/i18n";
import { useLang } from "./LangProvider";
import styles from "./Panels.module.css";

export function RacketFinder() {
  const { lang, t: all } = useLang();
  const t = all.finder;
  const [level, setLevel] = useState(2);

  return (
    <section id="finder" className="container" style={{ paddingBottom: "clamp(56px, 9vw, 112px)" }} aria-labelledby="finder-title">
      <div className={`${styles.panel} ${styles.dark}`}>
        <div className={styles.copy}>
          <small className={styles.eyebrow}>{t.eyebrow}</small>
          <h2 id="finder-title" className="display h2">{t.title}</h2>
          <p>{t.lead}</p>
        </div>
        <div className={styles.quiz}>
          <div className={styles.progress} aria-hidden="true"><span /></div>
          <h3>{t.question}</h3>
          <div role="group" aria-label={t.group} className={styles.options}>
            {t.levels.map(([label, hint], i) => (
              <button key={label} type="button" aria-pressed={i === level} onClick={() => setLevel(i)}>
                <strong>{label}</strong>
                <small>{hint}</small>
              </button>
            ))}
          </div>
          <Link href={href(lang, "/shop/rackets")} className={`btn btn-accent ${styles.next}`}>{t.next}</Link>
        </div>
      </div>
    </section>
  );
}
