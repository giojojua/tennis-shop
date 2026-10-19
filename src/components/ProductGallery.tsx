"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import type { Kind, Tone } from "@/lib/products";
import { useLang } from "./LangProvider";
import { ProductArt } from "./ProductArt";
import styles from "./ProductGallery.module.css";

const ZOOM = 2.5;

const Arrow = ({ back }: { back?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={back ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
  </svg>
);

const Magnifier = ({ minus }: { minus?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d={minus ? "M8 11h6M20 20l-4-4" : "M8 11h6M11 8v6M20 20l-4-4"} />
  </svg>
);

type Props = { kind: Kind; tone: Tone; images: string[]; alt: string; badge?: string; paint?: string };

/**
 * Product photos: a large photo with thumbnails (swipe on phones), and a
 * full-screen viewer that zooms in where you click or tap and pans as you move.
 */
export function ProductGallery({ kind, tone, images, alt, badge, paint }: Props) {
  const { t: all } = useLang();
  const t = all.gallery;
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const many = images.length > 1;
  const label = (i: number) => t.photo(alt, i + 1, images.length);

  const show = (i: number) => {
    setIndex((i + images.length) % images.length);
    setZoomed(false);
  };

  const open = () => {
    setZoomed(false);
    dialog.current?.showModal();
  };

  // Where the pointer is, as a percentage of the photo area
  const at = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };
  const clamp = (n: number) => Math.min(100, Math.max(0, n));

  // Stage: swipe sideways on touch screens to change photo
  const stageDown = (e: PointerEvent<HTMLElement>) => {
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const stageUp = (e: PointerEvent<HTMLElement>) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s || !many) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) {
      swiped.current = true; // don't open the viewer on the click that follows
      show(index + (dx < 0 ? 1 : -1));
    }
  };

  // Viewer: tap/click toggles zoom at that point; move (mouse) or drag (touch) pans
  const drag = useRef<{ x: number; y: number; dist: number } | null>(null);
  const viewDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, dist: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const viewMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    if (e.pointerType === "mouse") return setOrigin(at(e));
    const d = drag.current;
    if (!d) return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.dist += Math.abs(dx) + Math.abs(dy);
    d.x = e.clientX;
    d.y = e.clientY;
    // Dragging right reveals more of the left side
    setOrigin((o) => ({ x: clamp(o.x - (dx / r.width) * 100 * (ZOOM / (ZOOM - 1))), y: clamp(o.y - (dy / r.height) * 100 * (ZOOM / (ZOOM - 1))) }));
  };
  const viewUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (d && d.dist > 8) return; // that was a pan, not a tap
    if (!zoomed) setOrigin(at(e));
    setZoomed(!zoomed);
  };

  return (
    <div className={styles.gallery}>
      <div className={`${styles.stage} tone-${tone}`}>
        {badge && <span className={styles.badge}>{badge}</span>}
        {images.length > 0 ? (
          <button
            type="button"
            className={styles.stageButton}
            aria-label={t.zoomPhoto(label(index))}
            onPointerDown={stageDown}
            onPointerUp={stageUp}
            onClick={() => (swiped.current ? (swiped.current = false) : open())}
          >
            <Image key={images[index]} src={images[index]} alt={label(index)} fill priority sizes="(max-width: 760px) 100vw, 640px" className={styles.photo} draggable={false} />
            <span className={styles.zoomHint} aria-hidden="true"><Magnifier /></span>
          </button>
        ) : (
          <ProductArt kind={kind} paint={paint} />
        )}
        {many && (
          <>
            <button type="button" className={`${styles.arrow} ${styles.prev}`} aria-label={t.prev} onClick={() => show(index - 1)}><Arrow back /></button>
            <button type="button" className={`${styles.arrow} ${styles.next}`} aria-label={t.next} onClick={() => show(index + 1)}><Arrow /></button>
            <span className={styles.dots} aria-hidden="true">
              {images.map((src, i) => <span key={src} className={i === index ? styles.dotOn : undefined} />)}
            </span>
          </>
        )}
      </div>

      {many && (
        <div className={styles.thumbs} role="group" aria-label={t.photos}>
          {images.map((src, i) => (
            <button key={src} type="button" className={`${styles.thumb} tone-photo`} aria-label={t.show(i + 1, images.length)} aria-pressed={i === index} onClick={() => show(i)}>
              <Image src={src} alt="" fill sizes="80px" className={styles.photo} />
            </button>
          ))}
        </div>
      )}

      {images.length > 0 && (
        <dialog
          ref={dialog}
          className={`${styles.viewer} tone-photo`}
          aria-label={t.viewer(alt)}
          onClose={() => setZoomed(false)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" && many) show(index + 1);
            if (e.key === "ArrowLeft" && many) show(index - 1);
          }}
        >
          <div className={styles.bar}>
            <span className={styles.count}>{many ? `${index + 1} / ${images.length}` : ""}</span>
            <button type="button" className={styles.round} aria-pressed={zoomed} aria-label={zoomed ? t.zoomOut : t.zoomIn} onClick={() => setZoomed(!zoomed)}>
              <Magnifier minus={zoomed} />
            </button>
            <button type="button" className={styles.round} aria-label={t.close} autoFocus onClick={() => dialog.current?.close()}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>

          <div
            className={styles.view}
            data-zoomed={zoomed || undefined}
            onPointerDown={viewDown}
            onPointerMove={viewMove}
            onPointerUp={viewUp}
            onPointerCancel={() => (drag.current = null)}
          >
            <div className={styles.zoomer} style={{ transform: zoomed ? `scale(${ZOOM})` : undefined, transformOrigin: `${origin.x}% ${origin.y}%` }}>
              <Image key={images[index]} src={images[index]} alt={label(index)} fill unoptimized sizes="100vw" className={styles.photo} draggable={false} />
            </div>
          </div>

          {many && (
            <>
              <button type="button" className={`${styles.round} ${styles.viewPrev}`} aria-label={t.prev} onClick={() => show(index - 1)}><Arrow back /></button>
              <button type="button" className={`${styles.round} ${styles.viewNext}`} aria-label={t.next} onClick={() => show(index + 1)}><Arrow /></button>
            </>
          )}
        </dialog>
      )}
    </div>
  );
}
