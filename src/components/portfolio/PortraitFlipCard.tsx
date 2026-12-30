"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

interface PortraitFlipCardProps {
  frontSrc: string;
  backSrc: string;
  alt: string;
  sizes?: string;
}

const LENS_RADIUS = 60;

/**
 * Interactive flip-card portrait with 3D Y-axis rotation and an X-ray lens
 * that reveals the hidden face on hover.
 *
 * - Click / Enter / Space toggles the flip.
 * - Pointer hover shows a circular lens revealing the opposite face.
 * - Respects prefers-reduced-motion (instant crossfade, no lens lag).
 */
export function PortraitFlipCard({
  frontSrc,
  backSrc,
  alt,
  sizes = "(min-width: 1024px) 24vw, 80vw",
}: PortraitFlipCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});
  const cardRef = useRef<HTMLButtonElement>(null);
  const rafRef = useRef<number>(0);
  const pointerRef = useRef({ x: -1, y: -1, active: false });
  const lensRef = useRef<HTMLDivElement>(null);

  const toggle = useCallback(() => {
    setFlipped((prev) => !prev);
  }, []);

  /* ---- Pointer tracking for lens ---- */
  const updateLens = useCallback(() => {
    const lens = lensRef.current;
    if (!lens) return;

    const { x, y, active } = pointerRef.current;

    if (!active || x < 0) {
      lens.style.opacity = "0";
      lens.style.willChange = "auto";
      return;
    }

    lens.style.willChange = "transform, opacity";
    lens.style.opacity = "1";
    lens.style.transform = `translate(${x - LENS_RADIUS}px, ${y - LENS_RADIUS}px)`;

    /* Size the inner to the card so the Image fill aligns, then offset */
    const inner = lens.firstElementChild as HTMLElement | null;
    const card = cardRef.current;
    if (inner && card) {
      inner.style.width = `${card.offsetWidth}px`;
      inner.style.height = `${card.offsetHeight}px`;
      inner.style.transform = `translate(${-x + LENS_RADIUS}px, ${-y + LENS_RADIUS}px)`;
    }
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const card = cardRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(updateLens);
    },
    [updateLens],
  );

  const onPointerLeave = useCallback(() => {
    pointerRef.current = { x: -1, y: -1, active: false };
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(updateLens);
  }, [updateLens]);

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const handleImgError = useCallback((src: string) => {
    setImgError((prev) => ({ ...prev, [src]: true }));
  }, []);

  const frontFailed = imgError[frontSrc];
  const backFailed = imgError[backSrc];

  /* The lens always reveals the face that is currently hidden */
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
        {/* Front face */}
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

        {/* Back face */}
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

      {/* X-ray lens overlay */}
      {!lensFailed && (
        <div
          ref={lensRef}
          aria-hidden="true"
          className="portrait-flip-card__lens"
        >
          <div className="portrait-flip-card__lens-inner">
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
