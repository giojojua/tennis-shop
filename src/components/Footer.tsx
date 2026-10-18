import Link from "next/link";
import { collections } from "@/lib/products";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.signup}>
          <p className="display" style={{ fontSize: 30, color: "#fff" }}>Stay on the ball.</p>
          <p>Drops, restocks and member-only offers. No spam, just tennis.</p>
          <form className={styles.form}>
            <label htmlFor="email" className="sr-only">Email address</label>
            <input id="email" type="email" placeholder="you@example.com" required />
            <button type="submit" className="btn btn-accent">Subscribe</button>
          </form>
        </div>
        <nav aria-label="Shop" className={styles.links}>
          <strong>Shop</strong>
          {collections.map((c) => (
            <Link key={c.slug} href={`/shop/${c.slug}`}>{c.name}</Link>
          ))}
        </nav>
        <nav aria-label="Help" className={styles.links}>
          <strong>Help</strong>
          <Link href="/">Shipping &amp; returns</Link>
          <Link href="/">Grip size guide</Link>
          <Link href="/">Contact us</Link>
        </nav>
      </div>
      <div className={`container ${styles.legal}`}>
        <span>© 2026 Baseline Tennis Shop</span>
        <span>Privacy · Terms</span>
      </div>
      <div aria-hidden="true" className={styles.wordmark}>Baseline</div>
    </footer>
  );
}
