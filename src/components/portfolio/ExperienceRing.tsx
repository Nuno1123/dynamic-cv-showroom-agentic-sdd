"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useMemo, useState } from "react";
import gsap from "gsap";

import type { CVData } from "@/data";
import type { ExperienceSlide } from "./experience-2d.utils";
import { FlipCard, CtaCard } from "./ExperienceParts2";
import { getNearestRingRotationTarget } from "./experience-3d.utils";

export default function ExperienceRing({
	slides,
	activeSlideIndex,
	onGoToSlide,
	sliderId,
	cvData
}: {
	slides: ExperienceSlide[];
	activeSlideIndex: number;
	onGoToSlide: (index: number) => void;
	sliderId: string;
	cvData: CVData;
}) {
	const stageRef = useRef<HTMLDivElement | null>(null);
	const ringRef = useRef<HTMLDivElement | null>(null);
	const dragXRef = useRef(0);
	const dragStartXRef = useRef(0);
	const currentRotationRef = useRef(180);
	const isDraggingRef = useRef(false);
	const didDragRef = useRef(false);
	const ignoreClickRef = useRef(false);
	const onGoToSlideRef = useRef(onGoToSlide);
	const [isDragging, setIsDragging] = useState(false);

	useEffect(() => {
		onGoToSlideRef.current = onGoToSlide;
	}, [onGoToSlide]);

	const extendedSlides = useMemo(() => {
		if (!slides || slides.length === 0) return [];
		if (slides.length >= 8) return slides;
		const targetCount = 8;
		const result: ExperienceSlide[] = [];
		for (let i = 0; i < targetCount; i++) {
			result.push(slides[i % slides.length]);
		}
		return result;
	}, [slides]);

	const cardCount = Math.max(1, extendedSlides.length);
	const angleStep = 360 / cardCount;
	const radius = 430;

	const updateCardsAppearance = (currentRingRotation: number) => {
		const ring = ringRef.current;
		if (!ring) return;
		const cards = ring.querySelectorAll<HTMLElement>(".ring-card-item");

		const normalizedRot = ((currentRingRotation % 360) + 360) % 360;
		const activeIndex = Math.round(normalizedRot / angleStep) % cardCount;

		cards.forEach((card, i) => {
			let distance = Math.abs(i - activeIndex);
			if (distance > cardCount / 2) {
				distance = cardCount - distance;
			}

			const isCenter = distance === 0;
			const targetScaleX = isCenter ? 1.05 : 0.92;
			const targetScaleY = isCenter ? 1.12 : 0.92;
			const targetBrightness = isCenter ? 1 : 0.45;
			const targetZIndex = isCenter ? 50 : 10 - Math.round(distance);

			gsap.set(card, {
				scaleX: targetScaleX,
				scaleY: targetScaleY,
				filter: `brightness(${targetBrightness})`,
				zIndex: targetZIndex,
				boxShadow: isCenter
					? "0 20px 40px rgba(0, 0, 0, 0.4)"
					: "0 8px 16px rgba(0, 0, 0, 0.3)"
			});
		});
	};

	useEffect(() => {
		const ring = ringRef.current;
		if (!ring) return;

		const cards = ring.querySelectorAll<HTMLElement>(".ring-card-item");
		if (cards.length === 0) return;

		gsap.set(ring, { rotationY: 180, cursor: "grab" });
		gsap.set(cards, {
			rotateY: (i: number) => i * -angleStep,
			transformOrigin: `50% 50% ${radius}px`,
			z: -radius,
			backfaceVisibility: "hidden",
			opacity: 1
		});

		currentRotationRef.current = 180;
		updateCardsAppearance(180);

		function dragStart(e: MouseEvent | TouchEvent) {
			if (slides.length <= 1) return;
			isDraggingRef.current = true;
			setIsDragging(true);
			const clientX =
				"touches" in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
			dragXRef.current = Math.round(clientX);
			dragStartXRef.current = dragXRef.current;
			didDragRef.current = false;
			ignoreClickRef.current = false;
			if (stageRef.current) stageRef.current.style.cursor = "grabbing";

			window.addEventListener("mousemove", drag);
			window.addEventListener("touchmove", drag);
			window.addEventListener("mouseup", dragEnd);
			window.addEventListener("touchend", dragEnd);
		}

		function drag(e: MouseEvent | TouchEvent) {
			if (!isDraggingRef.current) return;
			const clientX =
				"touches" in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
			const currentX = Math.round(clientX);
			const delta = currentX - dragXRef.current;
			const totalMoved = Math.abs(currentX - dragStartXRef.current);
			if (totalMoved > 6) {
				didDragRef.current = true;
			}

			currentRotationRef.current -= delta * 0.4;
			gsap.to(ring, {
				rotationY: currentRotationRef.current,
				overwrite: "auto",
				duration: 0.1,
				onUpdate: () => updateCardsAppearance(currentRotationRef.current)
			});
			dragXRef.current = currentX;
		}

		function dragEnd() {
			if (!isDraggingRef.current) return;
			isDraggingRef.current = false;
			setIsDragging(false);
			if (stageRef.current) stageRef.current.style.cursor = "grab";

			window.removeEventListener("mousemove", drag);
			window.removeEventListener("touchmove", drag);
			window.removeEventListener("mouseup", dragEnd);
			window.removeEventListener("touchend", dragEnd);

			// Simple click (no meaningful movement) — let the click event handle it
			if (!didDragRef.current) return;

			ignoreClickRef.current = true;

			if (slides.length <= 1) return;

			// Current ring rotation from GSAP
			const ringRotation =
				(gsap.getProperty(ring, "rotationY") as number) ??
				currentRotationRef.current;
			currentRotationRef.current = ringRotation;

			// Find nearest extended slot — same formula as updateCardsAppearance
			const normalized = ((ringRotation % 360) + 360) % 360;
			const nearestIndex = Math.round(normalized / angleStep) % cardCount;

			// Snap to exact slot rotation (nearest equivalent avoids long-distance animation)
			const snapBase = nearestIndex * angleStep;
			const raw = snapBase - ringRotation + 540;
			const delta = (((raw % 360) + 360) % 360) - 180;
			const targetRotation = ringRotation + delta;

			currentRotationRef.current = targetRotation;
			gsap.to(ring, {
				rotationY: targetRotation,
				duration: 0.5,
				ease: "power3.out",
				overwrite: true,
				onUpdate: () =>
					updateCardsAppearance(
						(gsap.getProperty(ring, "rotationY") as number) ??
							targetRotation
					)
			});

			// Report logical index to parent
			const logicalIndex = nearestIndex % slides.length;
			onGoToSlideRef.current(logicalIndex);
		}

		const currentStage = stageRef.current;
		if (currentStage) {
			currentStage.addEventListener("mousedown", dragStart as EventListener);
			currentStage.addEventListener("touchstart", dragStart as EventListener, {
				passive: true
			});
		}

		return () => {
			if (currentStage) {
				currentStage.removeEventListener(
					"mousedown",
					dragStart as EventListener
				);
				currentStage.removeEventListener(
					"touchstart",
					dragStart as EventListener
				);
			}
		};
		//eslint-disable-next-line
	}, [cardCount, angleStep, radius, slides.length]);

	// Sync rotation when activeSlideIndex changes externally (arrows, timeline)
	useEffect(() => {
		if (isDraggingRef.current || !ringRef.current) return;
		const targetRotation = getNearestRingRotationTarget({
			activeSlideIndex,
			angleStep,
			cardCount,
			currentRotation: currentRotationRef.current,
			sourceSlideCount: slides.length
		});
		currentRotationRef.current = targetRotation;
		gsap.to(ringRef.current, {
			rotationY: targetRotation,
			duration: 0.8,
			ease: "power3.out",
			overwrite: true,
			onUpdate: () => {
				const current =
					(gsap.getProperty(ringRef.current, "rotationY") as number) ??
					targetRotation;
				updateCardsAppearance(current);
			}
		});
		//eslint-disable-next-line
	}, [activeSlideIndex, angleStep, cardCount, slides.length]);

	const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
		const target = event.target as Element;
		if (target.closest("a, button, input, textarea, select, video, audio"))
			return;
		if (event.key === "ArrowLeft") {
			event.preventDefault();
			onGoToSlide(activeSlideIndex - 1);
		} else if (event.key === "ArrowRight") {
			event.preventDefault();
			onGoToSlide(activeSlideIndex + 1);
		} else if (event.key === "Home") {
			event.preventDefault();
			onGoToSlide(0);
		} else if (event.key === "End") {
			event.preventDefault();
			onGoToSlide(slides.length - 1);
		}
	};

	return (
		<div
			aria-label="Experience ring"
			aria-roledescription="carousel"
			id={sliderId}
			role="region"
			tabIndex={0}
			className="relative w-full overflow-visible select-none flex flex-col items-center"
			onKeyDown={handleKeyDown}
		>
			<style jsx>{`
				.ring-stage {
					width: 740px;
					height: 560px;
					perspective: 1600px;
					display: flex;
					align-items: center;
					justify-content: center;
					overflow: visible;
					cursor: grab;
					margin: 0 auto;
				}
				.ring-container {
					position: relative;
					width: 352px;
					height: 462px;
					transform-style: preserve-3d;
					pointer-events: none;
				}
				.ring-wrapper {
					position: absolute;
					inset: 0;
					transform-style: preserve-3d;
					pointer-events: none;
				}
				.ring-card-item {
					position: absolute;
					left: 50%;
					top: 50%;
					width: 352px;
					height: 462px;
					transform: translate(-50%, -50%);
					backface-visibility: hidden;
					cursor: pointer;
					outline: none !important;
					pointer-events: auto;
					border-radius: 12px;
					background-color: #f7f7f7;
				}
				.ring-card-item :global(.experience-card-stage) {
					min-height: 100%;
					height: 100%;
				}
				.ring-card-item :global(.experience-card__face) {
					border-radius: 12px;
					overflow: clip;
				}
				.ring-card-item :global(.experience-card__face--back) {
					opacity: 0;
				}
				.ring-card-item
					:global(.experience-card[data-flipped="true"] .experience-card__face--back) {
					opacity: 1;
				}
				.ring-card-item :global(.experience-cta-card) {
					border-radius: 12px;
					overflow: clip;
				}
			`}</style>

			<div ref={stageRef} className="ring-stage">
				<div className="ring-container">
					<div ref={ringRef} className="ring-wrapper">
						{extendedSlides.map((slide, i) => {
							const originalIndex = i % slides.length;
							const isActive = originalIndex === activeSlideIndex;

							return (
								<div
									key={`${slide.kind === "cta" ? slide.id : slide.entry.id}-${i}`}
									tabIndex={-1}
									className="ring-card-item"
									onClick={() => {
										if (ignoreClickRef.current) {
											ignoreClickRef.current = false;
											return;
										}
										// Active card: let FlipCard handle the click internally (flip)
										if (originalIndex === activeSlideIndex) return;
										// Non-active card: navigate to it
										if (!isDraggingRef.current) {
											onGoToSlideRef.current(originalIndex);
										}
									}}
								>
									{slide.kind === "experience" ? (
										<FlipCard
											entry={slide.entry}
											isActive={isActive}
											placeholder={cvData.placeholders}
										/>
									) : (
										<CtaCard cvData={cvData} isActive={isActive} />
									)}
								</div>
							);
						})}
					</div>
				</div>
			</div>

			<div className="mt-5 flex w-full max-w-[740px] items-center justify-between gap-4">
				<button
					aria-controls={sliderId}
					aria-label="Show previous experience card"
					className="inline-flex size-12 items-center justify-center border border-border text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sidebar"
					onClick={() => onGoToSlide(activeSlideIndex - 1)}
					type="button"
				>
					<ArrowLeft aria-hidden="true" className="size-5" />
				</button>
				<p
					aria-live="polite"
					className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-muted"
				>
					{isDragging
						? "Drag to rotate ring"
						: "Hold & drag to rotate"}
				</p>
				<button
					aria-controls={sliderId}
					aria-label="Show next experience card"
					className="inline-flex size-12 items-center justify-center border border-border text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sidebar"
					onClick={() => onGoToSlide(activeSlideIndex + 1)}
					type="button"
				>
					<ArrowRight aria-hidden="true" className="size-5" />
				</button>
			</div>
		</div>
	);
}
