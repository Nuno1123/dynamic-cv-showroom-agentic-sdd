"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

interface PortraitFlipCardProps {
  frontSrc: string;
  backSrc: string;
  alt: string;
  sizes?: string;
}

const BLOB_COUNT = 6;
const IDLE_TIMEOUT_MS = 2000;
/** Stagger delay between blobs on enter (ms). */
const ENTER_STAGGER = 90;
/** Stagger delay between blobs on exit (ms, reversed order). */
const EXIT_STAGGER = 70;

/* ------------------------------------------------------------------ */
/*  Deterministic per-blob config derived from index                   */
/* ------------------------------------------------------------------ */

interface BlobConfig {
  /** Offset from cursor (px). */
  offsetX: number;
  offsetY: number;
  /** Diameter (px). */
  size: number;
  /** Lerp speed (0–1). Smaller = more trailing lag. */
  lerp: number;
  /** Enter delay (ms). */
  enterDelay: number;
  /** Exit delay (ms). */
  exitDelay: number;
}

/** Simple deterministic hash to avoid Math.random(). */
function hash(i: number, seed: number): number {
  let h = (i * 2654435761 + seed * 2246822519) >>> 0;
  h = ((h >> 16) ^ h) * 0x45d9f3b;
  h = ((h >> 16) ^ h) * 0x45d9f3b;
  h = (h >> 16) ^ h;
  return (h >>> 0) / 0xffffffff; // 0–1
}

function buildBlobConfigs(): BlobConfig[] {
  const configs: BlobConfig[] = [];
  for (let i = 0; i < BLOB_COUNT; i++) {
    const angle = hash(i, 1) * Math.PI * 2;
    const dist = 10 + hash(i, 2) * 25; // 10–35px scatter from anchor
    configs.push({
      offsetX: Math.cos(angle) * dist,
      offsetY: Math.sin(angle) * dist,
      size: 50 + hash(i, 3) * 50, // 50–100px
      lerp: 0.06 + hash(i, 4) * 0.12, // 0.06–0.18
      enterDelay: i * ENTER_STAGGER,
      exitDelay: (BLOB_COUNT - 1 - i) * EXIT_STAGGER,
    });
  }
  return configs;
}

const BLOB_CONFIGS = buildBlobConfigs();

/* ------------------------------------------------------------------ */
/*  Per-blob mutable state                                             */
/* ------------------------------------------------------------------ */

interface BlobState {
  x: number;
  y: number;
  scale: number;
  /** Timestamp when show/hide was triggered for this blob. */
  phaseStart: number;
  /** Whether this blob should be visible. */
  shouldShow: boolean;
}

function createBlobStates(): BlobState[] {
  return BLOB_CONFIGS.map(() => ({
    x: -1,
    y: -1,
    scale: 0,
    phaseStart: 0,
    shouldShow: false,
  }));
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function PortraitFlipCard({
  frontSrc,
  backSrc,
  alt,
  sizes = "(min-width: 1024px) 24vw, 80vw",
}: PortraitFlipCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});
  const cardRef = useRef<HTMLButtonElement>(null);
  const blobsContainerRef = useRef<HTMLDivElement>(null);

  const state = useRef({
    targetX: -1,
    targetY: -1,
    inside: false,
    visible: false,
    /** True while the flip animation is in progress — suppresses blobs. */
    flipping: false,
    blobs: createBlobStates(),
    raf: 0,
    idleTimer: 0,
    flipTimer: 0,
    lastTs: 0,
  });

  const toggle = useCallback(() => {
    const s = state.current;
    s.flipping = true;
    clearTimeout(s.flipTimer);
    /* Hide blobs immediately. */
    s.visible = false;
    const now = performance.now();
    for (let i = 0; i < BLOB_COUNT; i++) {
      s.blobs[i].shouldShow = false;
      s.blobs[i].phaseStart = now;
    }
    setFlipped((prev) => !prev);
    /* Re-enable after flip transition (650ms in CSS). */
    s.flipTimer = window.setTimeout(() => {
      s.flipping = false;
    }, 700);
  }, []);

  /* ---- Show / hide with stagger ---- */
  const triggerShow = useCallback(() => {
    const s = state.current;
    if (s.visible || s.flipping) return;
    s.visible = true;
    const now = performance.now();
    for (let i = 0; i < BLOB_COUNT; i++) {
      s.blobs[i].shouldShow = true;
      s.blobs[i].phaseStart = now + BLOB_CONFIGS[i].enterDelay;
    }
  }, []);

  const triggerHide = useCallback(() => {
    const s = state.current;
    s.visible = false;
    const now = performance.now();
    for (let i = 0; i < BLOB_COUNT; i++) {
      s.blobs[i].shouldShow = false;
      s.blobs[i].phaseStart = now + BLOB_CONFIGS[i].exitDelay;
    }
  }, []);

  /* ---- Animation loop ---- */
  const tick = useCallback((timestamp: number) => {
    const s = state.current;
    const container = blobsContainerRef.current;
    const card = cardRef.current;
    if (!container || !card) {
      s.raf = 0;
      return;
    }

    const dt = s.lastTs > 0 ? Math.min(timestamp - s.lastTs, 50) : 16.67;
    s.lastTs = timestamp;

    const cardW = card.offsetWidth;
    const cardH = card.offsetHeight;
    const blobEls = container.children;

    let anyActive = false;

    for (let i = 0; i < BLOB_COUNT; i++) {
      const cfg = BLOB_CONFIGS[i];
      const b = s.blobs[i];
      const el = blobEls[i] as HTMLElement | undefined;
      if (!el) continue;

      const half = cfg.size / 2;

      /* Chain trail: blob 0 follows cursor, blob i follows blob i-1.
         Scatter offset is added so the trail fans out, not single-file. */
      const anchor =
        i === 0
          ? { x: s.targetX, y: s.targetY }
          : { x: s.blobs[i - 1].x, y: s.blobs[i - 1].y };
      const tX = anchor.x + cfg.offsetX;
      const tY = anchor.y + cfg.offsetY;

      /* Seed position on first entry */
      if (b.x < 0) {
        b.x = tX;
        b.y = tY;
      }

      /* Delta-time-independent lerp */
      const factor = 1 - Math.pow(1 - cfg.lerp, dt / 16.67);
      b.x += (tX - b.x) * factor;
      b.y += (tY - b.y) * factor;

      /* Scale toward target with stagger timing */
      const pastDelay = timestamp >= b.phaseStart;
      const targetScale = b.shouldShow && pastDelay ? 1 : 0;
      const scaleSpeed = targetScale > b.scale ? 0.14 : 0.1;
      const sFactor = 1 - Math.pow(1 - scaleSpeed, dt / 16.67);
      b.scale += (targetScale - b.scale) * sFactor;

      /* Clamp tiny values to exactly 0 */
      if (b.scale < 0.01) b.scale = 0;
      if (b.scale > 0.99 && targetScale === 1) b.scale = 1;

      if (b.scale > 0) {
        anyActive = true;
        el.style.opacity = `${b.scale}`;
        el.style.transform = `translate(${b.x - half}px, ${b.y - half}px) scale(${b.scale})`;

        /* Align inner image to card coordinate space */
        const inner = el.firstElementChild as HTMLElement | null;
        if (inner) {
          inner.style.width = `${cardW}px`;
          inner.style.height = `${cardH}px`;
          inner.style.transform = `translate(${-b.x + half}px, ${-b.y + half}px)`;
        }
      } else {
        el.style.opacity = "0";
      }
    }

    /* Keep loop alive while anything is animating */
    if (anyActive || s.inside || s.visible) {
      s.raf = requestAnimationFrame(tick);
    } else {
      s.raf = 0;
      s.lastTs = 0;
    }
  }, []);

  const ensureLoop = useCallback(() => {
    if (!state.current.raf) {
      state.current.raf = requestAnimationFrame(tick);
    }
  }, [tick]);

  /* ---- Idle timer ---- */
  const resetIdleTimer = useCallback(() => {
    const s = state.current;
    clearTimeout(s.idleTimer);
    s.idleTimer = window.setTimeout(() => {
      triggerHide();
      ensureLoop();
    }, IDLE_TIMEOUT_MS);
  }, [triggerHide, ensureLoop]);

  /* ---- Pointer events ---- */
  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const card = cardRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const s = state.current;

      s.targetX = e.clientX - rect.left;
      s.targetY = e.clientY - rect.top;

      if (!s.inside) {
        /* Seed blob positions as a chain from the cursor */
        for (let i = 0; i < BLOB_COUNT; i++) {
          const cfg = BLOB_CONFIGS[i];
          const anchor =
            i === 0
              ? { x: s.targetX, y: s.targetY }
              : { x: s.blobs[i - 1].x, y: s.blobs[i - 1].y };
          s.blobs[i].x = anchor.x + cfg.offsetX;
          s.blobs[i].y = anchor.y + cfg.offsetY;
        }
      }

      s.inside = true;
      triggerShow();
      resetIdleTimer();
      ensureLoop();
    },
    [triggerShow, resetIdleTimer, ensureLoop],
  );

  const onPointerLeave = useCallback(() => {
    const s = state.current;
    s.inside = false;
    clearTimeout(s.idleTimer);
    triggerHide();
    ensureLoop();
  }, [triggerHide, ensureLoop]);

  /* Cleanup */
  useEffect(() => {
    const s = state.current;
    return () => {
      cancelAnimationFrame(s.raf);
      clearTimeout(s.idleTimer);
      clearTimeout(s.flipTimer);
    };
  }, []);

  const handleImgError = useCallback((src: string) => {
    setImgError((prev) => ({ ...prev, [src]: true }));
  }, []);

  const frontFailed = imgError[frontSrc];
  const backFailed = imgError[backSrc];
  const lensSrc = flipped ? frontSrc : backSrc;
  const lensFailed = flipped ? frontFailed : backFailed;

  return (
    <button
      ref={cardRef}
      type="button"
      className="portrait-flip-card group relative aspect-[3/4] max-w-[17rem] w-full cursor-pointer bg-sidebar"
      onClick={toggle}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      aria-pressed={flipped}
      aria-label={`Portrait – ${flipped ? "back" : "front"} face shown. Activate to flip.`}
    >
      <div
        className="portrait-flip-card__inner"
        data-flipped={flipped || undefined}
      >
        <div className="portrait-flip-card__face portrait-flip-card__face--front border border-sidebar-foreground/20">
          {frontFailed ? (
            <PortraitFallback label="Portrait front unavailable" />
          ) : (
            <Image
              src={frontSrc}
              alt={alt}
              fill
              className="object-cover"
              sizes={sizes}
              priority
              unoptimized
              onError={() => handleImgError(frontSrc)}
            />
          )}
        </div>

        <div className="portrait-flip-card__face portrait-flip-card__face--back border border-sidebar-foreground/20">
          {backFailed ? (
            <PortraitFallback label="Portrait back unavailable" />
          ) : (
            <Image
              src={backSrc}
              alt={`${alt} – alternate`}
              fill
              className="object-cover"
              sizes={sizes}
              unoptimized
              onError={() => handleImgError(backSrc)}
            />
          )}
        </div>
      </div>

      {/* Scattered reveal blobs with goo/metaball merge filter */}
      {!lensFailed && (
        <>
          <svg
            aria-hidden="true"
            className="absolute size-0"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <filter id="goo-reveal" colorInterpolationFilters="sRGB">
                <feGaussianBlur
                  in="SourceGraphic"
                  stdDeviation="10"
                  result="blur"
                />
                <feColorMatrix
                  in="blur"
                  type="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
                  result="goo"
                />
                <feComposite
                  in="SourceGraphic"
                  in2="goo"
                  operator="atop"
                />
              </filter>
            </defs>
          </svg>
          <div
            ref={blobsContainerRef}
            aria-hidden="true"
            className="reveal-blobs"
            data-stress={!flipped || undefined}
          >
            {BLOB_CONFIGS.map((cfg, i) => (
              <div
                key={i}
                className="reveal-blob"
                style={
                  {
                    "--i": i,
                    width: cfg.size,
                    height: cfg.size,
                  } as React.CSSProperties
                }
              >
                <div className="reveal-blob__inner">
                  <Image
                    src={lensSrc}
                    alt=""
                    fill
                    className="object-cover"
                    sizes={sizes}
                    unoptimized
                  />
                </div>
              </div>
            ))}

            {/* Sparks — inside goo container so they're clipped by the blob mask */}
            {!flipped &&
              Array.from({ length: 5 }, (_, i) => (
                <span
                  key={`spark-${i}`}
                  className="portrait-spark"
                  style={{ "--s": i } as React.CSSProperties}
                />
              ))}
          </div>
        </>
      )}
    </button>
  );
}

function PortraitFallback({ label }: { label: string }) {
  return (
    <div
      className="flex size-full items-end bg-[linear-gradient(145deg,#3b3b3b,#151515_55%,#070707)] p-5"
      role="img"
      aria-label={label}
    >
      <span className="max-w-32 text-xs font-semibold uppercase leading-5 tracking-[0.18em] text-sidebar-foreground/60">
        {label}
      </span>
    </div>
  );
}
