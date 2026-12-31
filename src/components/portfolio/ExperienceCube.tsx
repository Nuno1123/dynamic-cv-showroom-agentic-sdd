"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import {
	useEffect,
	useMemo,
	useRef,
	useState,
	type CSSProperties,
	type KeyboardEvent,
	type PointerEvent
} from "react";

import type { CVData } from "@/data";
import { FlipCard, CtaCard } from "./ExperienceParts2";
import {
	getCubeCardTransform,
	getCubeGeometry,
} from "./experience-3d.utils";
import type { ExperienceSlide } from "./experience-3d.utils";

export default function ExperienceCube({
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
	const geometry = useMemo(
		() => getCubeGeometry(slides.length),
		[slides.length]
	);

	const [isHolding, setIsHolding] = useState(false);
	const [dragRotation, setDragRotation] = useState(0);
	const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

	const dragRotationRef = useRef(0);
	const dragStartX = useRef<number | null>(null);

	/** Unbounded index tracking the polygon centre across drags. */
	const continuousIndexRef = useRef(activeSlideIndex);

	// Sync continuous index from external navigation (arrows, timeline, mode switch)
	useEffect(() => {
		if (!isHolding) {
			continuousIndexRef.current = activeSlideIndex;
		}
	}, [activeSlideIndex, isHolding]);

	useEffect(() => {
		const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
		const onChange = () => setPrefersReducedMotion(mq.matches);
		onChange();
		mq.addEventListener("change", onChange);
		return () => mq.removeEventListener("change", onChange);
	}, []);

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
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

	const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

	const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
		if (prefersReducedMotion) return;
		if (slides.length <= 1) return;
		if (event.pointerType === "mouse" && event.button !== 0) return;
		const target = event.target as Element;
		if (target.closest("a, input, textarea, select, video, audio")) return;

		// Guardamos a posição inicial. NÃO ativamos o setIsHolding nem o pointerCapture imediatamente,
		// para permitir que cliques simples alcancem os botões dos cards (como o flip).
		pointerStartRef.current = { x: event.clientX, y: event.clientY };
		dragStartX.current = event.clientX;
		dragRotationRef.current = 0;
	};

	const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
		if (prefersReducedMotion || pointerStartRef.current === null) return;

		const deltaX = event.clientX - pointerStartRef.current.x;
		const deltaY = event.clientY - pointerStartRef.current.y;
		const distance = Math.hypot(deltaX, deltaY);

		if (!isHolding && distance > 6) {
			setIsHolding(true);
			dragStartX.current = event.clientX;
			event.currentTarget.setPointerCapture(event.pointerId);
		}

		if (!isHolding || dragStartX.current === null) return;

		const delta = (event.clientX - dragStartX.current) * 0.4;
		dragRotationRef.current = delta;
		setDragRotation(delta);
	};

	const finishPointer = (event: PointerEvent<HTMLDivElement>) => {
		pointerStartRef.current = null;

		if (!isHolding) {
			// Nunca chegou a entrar em modo de arrasto — clique limpo, deixa o card fazer flip.
			return;
		}

		if (prefersReducedMotion) {
			cancelPointer(event);
			return;
		}

		// Signed steps: positive rotation (drag right) reveals earlier cards → index decreases
		const rotation = dragRotationRef.current;
		const signedSteps = Math.round(rotation / (geometry.angleStep || 1));

		if (signedSteps !== 0) {
			continuousIndexRef.current -= signedSteps;
			onGoToSlide(continuousIndexRef.current);
		}

		if (event.currentTarget.hasPointerCapture(event.pointerId)) {
			event.currentTarget.releasePointerCapture(event.pointerId);
		}
		dragStartX.current = null;
		dragRotationRef.current = 0;
		setDragRotation(0);
		setIsHolding(false);
	};

	const cancelPointer = (event: PointerEvent<HTMLDivElement>) => {
		pointerStartRef.current = null;
		if (event.currentTarget.hasPointerCapture(event.pointerId)) {
			event.currentTarget.releasePointerCapture(event.pointerId);
		}
		dragStartX.current = null;
		dragRotationRef.current = 0;
		setDragRotation(0);
		setIsHolding(false);
	};

	// During drag on large decks, only render up to 5 cards nearest the visual centre
	let visibleDuringDrag: Set<number> | null = null;
	if (isHolding && slides.length > 5) {
		const dragSteps = dragRotation / (geometry.angleStep || 360);
		const centerIndex = Math.round(activeSlideIndex - dragSteps);
		const N = slides.length;
		visibleDuringDrag = new Set<number>();
		for (let d = -2; d <= 2; d++) {
			visibleDuringDrag.add((((centerIndex + d) % N) + N) % N);
		}
	}

	return (
		<div
			aria-label="Experience cube"
			aria-roledescription="carousel"
			className={`experience-carousel-3d experience-carousel-3d--cube ${
				isHolding ? "experience-carousel-3d--dragging" : ""
			} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sidebar`}
			data-holding={isHolding}
			data-reduced-motion={prefersReducedMotion}
			onKeyDown={handleKeyDown}
			onPointerDown={handlePointerDown}
			onPointerMove={handlePointerMove}
			onPointerUp={finishPointer}
			onPointerCancel={cancelPointer}
			role="region"
			tabIndex={0}
		>
			<div
				className="experience-carousel-3d__stage"
				style={{ perspective: "1800px" }}
			>
				{slides.map((slide, index) => {
					const transform = getCubeCardTransform(
						index,
						activeSlideIndex,
						geometry,
						dragRotation,
						isHolding
					);

					const isActive = index === activeSlideIndex;
					const isVisible = isHolding
						? visibleDuringDrag
							? visibleDuringDrag.has(index)
							: true
						: isActive;

					if (!isVisible) return null;

					const slideLabel =
						slide.kind === "experience"
							? slide.entry.company
							: "Call to action";

					const style: CSSProperties = {
						opacity: isHolding ? transform.opacity : 1,
						transform: isHolding
							? transform.transform
							: "translate(-50%, -50%) rotateY(0deg) translateZ(0px) scale(0.95)",
						zIndex: transform.zIndex,
						transition:
							dragStartX.current === null
								? "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)"
								: "none"
					};

					return (
						<div
							key={slide.kind === "cta" ? slide.id : slide.entry.id}
							aria-hidden={!isActive}
							aria-label={`${index + 1} of ${slides.length}: ${slideLabel}`}
							aria-roledescription="slide"
							className="experience-carousel-3d__card"
							data-active={isActive}
							inert={!isActive ? true : undefined}
							role="group"
							style={style}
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

			<div className="mt-5 flex items-center justify-between gap-4">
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
					{isHolding
						? "Drag to rotate polygon"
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
