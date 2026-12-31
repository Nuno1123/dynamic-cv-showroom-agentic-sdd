export type CarouselMode = "empty" | "single" | "fallback-2d" | "ring";

export type CarouselGeometryLayout = "center" | "arc" | "ring";

import type { ExperienceEntry } from "@/data";

export const CTA_SLIDE_ID = "hire-me";

export type ExperienceSlide =
	| { kind: "experience"; entry: ExperienceEntry }
	| { kind: "cta"; id: typeof CTA_SLIDE_ID };

export interface CarouselGeometry {
	cardCount: number;
	layout: CarouselGeometryLayout;
	angleStep: number;
	radius: number;
}

export interface CarouselCardTransform {
	angle: number;
	depth: number;
	opacity: number;
	scale: number;
	transform: string;
	zIndex: number;
}

export function getCarouselMode(experienceCount: number): CarouselMode {
	const count = Math.max(0, Math.floor(experienceCount));
	if (count === 0) return "empty";
	if (count === 1) return "single";
	if (count === 2) return "fallback-2d";
	return "ring";
}

export function getCarouselGeometry(
	cardCount: number,
	cardWidth = 560,
	maxRadius = 600
): CarouselGeometry {
	const count = Math.max(3, Math.floor(cardCount));
	const width = Math.max(1, cardWidth);

	const angleStep = 360 / count;

	// Raio base do polígono
	const baseRadius = width / (2 * Math.tan(Math.PI / count));

	// Multiplicamos ligeiramente pelo inverso da escala que aplicamos nos cards (ex: 0.95)
	// para compensar o gap ou a sobreposição causada pelo scale down.
	const radius = Math.round(Math.min(baseRadius * 1.02, maxRadius));

	return {
		cardCount: count,
		layout: "ring",
		angleStep,
		radius
	};
}

export function getCarouselCardTransform(
	index: number,
	activeIndex: number,
	geometry: CarouselGeometry,
	dragRotation = 0,
	isHolding = false
): CarouselCardTransform {
	const offset = getShortestOffset(index, activeIndex, geometry.cardCount);
	const angle = Number((offset * geometry.angleStep + dragRotation).toFixed(2));

	const scale = isHolding ? 0.85 : 0.95;

	// Converte o ângulo em radianos para calcular a profundidade real (cosseno)
	const angleRad = (angle * Math.PI) / 180;
	const depthFactor = Math.cos(angleRad); // Varia de 1 (à frente) até -1 (totalmente atrás)

	// Opacidade opcional para os cards que estão estritamente na parte de trás (evita clutter visual)
	const opacity = depthFactor < -0.2 ? 0.25 : 1;

	// Z-INDEX DINÂMICO BASEADO NA PROFUNDIDADE REAL:
	// Quem tem depthFactor mais próximo de 1 (mais perto da câmara) ganha o zIndex mais alto de todos.
	const zIndex = Math.round((depthFactor + 1) * 500);

	return {
		angle,
		depth: geometry.radius,
		opacity,
		scale,
		transform: `translate(-50%, -50%) rotateY(${angle}deg) translateZ(${geometry.radius}px) scale(${scale})`,
		zIndex
	};
}

export function getRingGeometry(
	cardCount: number,
	cardWidth = 560
): CarouselGeometry {
	const count = Math.max(0, Math.floor(cardCount));
	const width = Math.max(1, cardWidth);

	if (count <= 1) {
		return { cardCount: count, layout: "center", angleStep: 0, radius: 0 };
	}

	const ringRadius = width / (2 * Math.tan(Math.PI / Math.max(3, count)));
	const radius = Math.round(
		Math.min(Math.max(ringRadius * 1.25, width * 0.55), width * 1.8)
	);

	return {
		cardCount: count,
		layout: "ring",
		angleStep: 360 / count,
		radius
	};
}

export function getRingCardTransform(
	index: number,
	activeIndex: number,
	geometry: CarouselGeometry,
	dragRotation = 0
): CarouselCardTransform {
	const offset = getShortestOffset(index, activeIndex, geometry.cardCount);
	const distance = Math.abs(offset);
	const angle = Number((offset * geometry.angleStep + dragRotation).toFixed(2));

	const scale = distance === 0 ? 1.15 : distance === 1 ? 0.95 : 0.75;
	const opacity = distance === 0 ? 1 : distance === 1 ? 0.85 : 0.35;

	// For ring visuals we place cards outward on +Z and rotate the stage/container
	// to achieve the same parallax/tilt effect as the CodePen. Use positive Z so
	// individual card transforms are intuitive.
	const z = Math.round(geometry.radius);

	return {
		angle,
		depth: geometry.radius,
		opacity,
		scale,
		transform: `translate(-50%, -50%) rotateY(${angle}deg) translateZ(${z}px) scale(${scale})`,
		zIndex: geometry.cardCount - distance
	};
}

// Aliases para garantir compatibilidade exata com as importações do Cube
export const getCubeGeometry = getCarouselGeometry;

// Garante que o alias passa os parâmetros corretamente
export const getCubeCardTransform = (
	index: number,
	activeIndex: number,
	geometry: CarouselGeometry,
	dragRotation = 0,
	isHolding = false
) =>
	getCarouselCardTransform(
		index,
		activeIndex,
		geometry,
		dragRotation,
		isHolding
	);

export function getNearestRingRotationTarget({
	activeSlideIndex,
	angleStep,
	cardCount,
	currentRotation,
	sourceSlideCount
}: {
	activeSlideIndex: number;
	angleStep: number;
	cardCount: number;
	currentRotation: number;
	sourceSlideCount: number;
}): number {
	if (cardCount <= 0 || sourceSlideCount <= 0 || angleStep === 0) {
		return currentRotation;
	}

	const normalizedActive =
		((activeSlideIndex % sourceSlideCount) + sourceSlideCount) % sourceSlideCount;

	let bestTarget = nearestEquivalentRotation(180, currentRotation);
	let bestDistance = Number.POSITIVE_INFINITY;

	for (let index = 0; index < cardCount; index++) {
		if (index % sourceSlideCount !== normalizedActive) continue;

		const baseRotation = 180 - index * angleStep;
		const target = nearestEquivalentRotation(baseRotation, currentRotation);
		const distance = Math.abs(target - currentRotation);

		if (distance < bestDistance) {
			bestDistance = distance;
			bestTarget = target;
		}
	}

	if (bestDistance !== Number.POSITIVE_INFINITY) {
		return bestTarget;
	}

	const fallbackBase = 180 - normalizedActive * angleStep;
	return nearestEquivalentRotation(fallbackBase, currentRotation);
}

/** @deprecated Unused after cube finishPointer simplification. Remove when confirmed. */
export function getNearestWrappedDelta(delta: number, total: number): number {
	if (!Number.isFinite(delta) || total <= 0) {
		return 0;
	}

	const normalized = ((delta % total) + total) % total;
	if (normalized === 0) {
		return 0;
	}

	const forward = normalized;
	const backward = normalized - total;

	if (Math.abs(backward) < Math.abs(forward)) {
		return backward;
	}

	if (Math.abs(backward) > Math.abs(forward)) {
		return forward;
	}

	return delta < 0 ? backward : forward;
}

function nearestEquivalentRotation(baseRotation: number, currentRotation: number) {
	const raw = baseRotation - currentRotation + 540;
	const delta = (((raw % 360) + 360) % 360) - 180;
	return currentRotation + delta;
}

function getShortestOffset(
	index: number,
	activeIndex: number,
	cardCount: number
): number {
	if (cardCount <= 1) return 0;
	const rawOffset = index - activeIndex;
	const wrappedOffset =
		((((rawOffset + cardCount / 2) % cardCount) + cardCount) % cardCount) -
		cardCount / 2;
	return wrappedOffset === -cardCount / 2 ? cardCount / 2 : wrappedOffset;
}
