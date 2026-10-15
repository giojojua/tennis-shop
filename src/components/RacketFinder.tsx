"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./Panels.module.css";

const levels = [
  { label: "Just starting", hint: "Learning the strokes" },
  { label: "Improver", hint: "Rallying with control" },
  { label: "Club player", hint: "League & matches" },
  { label: "Competitive", hint: "Tournaments" },
];

export function RacketFinder() {
  const [level, setLevel] = useState(levels[2].label);

  return (
    <section id="finder" className="container" style={{ paddingBottom: 112 }} aria-labelledby="finder-title">
      <div className={`${styles.panel} ${styles.dark}`}>
        <div className={styles.copy}>
          <small className={styles.eyebrow}>Racket finder · 60 seconds</small>
          <h2 id="finder-title" className="display h2">Find a racket that fits your game.</h2>
          <p>Four questions. Three matches. Test-drive any of them for 30 days.</p>
        </div>
        <div className={styles.quiz}>
          <div className={styles.progress} aria-hidden="true"><span /></div>
          <h3>How would you describe your level?</h3>
          <div role="group" aria-label="Your level" className={styles.options}>
            {levels.map((l) => (
              <button key={l.label} type="button" aria-pressed={l.label === level} onClick={() => setLevel(l.label)}>
                <strong>{l.label}</strong>
                <small>{l.hint}</small>
              </button>
            ))}
          </div>
          <Link href="/shop/rackets" className="btn btn-accent" style={{ alignSelf: "flex-end" }}>Next →</Link>
        </div>
      </div>
    </section>
  );
}
