import { ExperienceEntry } from "@/data";

export const CTA_SLIDE_ID = "hire-me";

export type ExperienceSlide =
	| { kind: "experience"; entry: ExperienceEntry }
	| { kind: "cta"; id: typeof CTA_SLIDE_ID };

export interface CarouselGeometry {
	cardCount: number;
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

export function createExperienceSlides(
	entries: ExperienceEntry[]
): ExperienceSlide[] {
	return [
		...entries.map((entry) => ({ kind: "experience" as const, entry })),
		{ kind: "cta" as const, id: CTA_SLIDE_ID }
	];
}

export function getTimelineIndex(
	activeSlideIndex: number,
	experienceLength: number
): number | null {
	if (experienceLength === 0) {
		return null;
	}

	return Math.min(Math.max(activeSlideIndex, 0), experienceLength - 1);
}

export function wrapIndex(index: number, total: number): number {
	if (total <= 0) {
		return 0;
	}

	return ((index % total) + total) % total;
}

export function getSwipeDirection(
	startX: number,
	endX: number,
	minimumDistance = 45
): -1 | 0 | 1 {
	const distance = endX - startX;

	if (Math.abs(distance) < minimumDistance) {
		return 0;
	}

	return distance > 0 ? -1 : 1;
}

export function getShortestOffset(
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

/**
 * Geometria para o Polígono 3D do Cubo (n lados)
 */
export function getCubeGeometry(
	cardCount: number,
	cardWidth = 480
): CarouselGeometry {
	const count = Math.max(1, Math.floor(cardCount));
	const angleStep = 360 / Math.max(3, count); // Se menos de 3, projeta como triângulo para ter profundidade
	// Raio do apótema para formar o polígono fechado
	const radius = Math.round(
		cardWidth / (2 * Math.tan(Math.PI / Math.max(3, count)))
	);

	return {
		cardCount: count,
		angleStep,
		radius
	};
}

/**
 * Transformação 3D individual para o Polígono (Cubo)
 */
export function getCubeCardTransform(
	index: number,
	activeIndex: number,
	geometry: CarouselGeometry,
	dragRotation = 0,
	isHolding = false
): CarouselCardTransform {
	const offset = getShortestOffset(index, activeIndex, geometry.cardCount);
	const angle = Number((offset * geometry.angleStep + dragRotation).toFixed(2));
	const distance = Math.abs(offset);

	// No hold para arrastar, aplicamos scale down global
	const scale = isHolding ? 0.78 : 1.0;
	const opacity = distance > geometry.cardCount / 2 ? 0 : 1;

	return {
		angle,
		depth: geometry.radius,
		opacity,
		scale,
		transform: `translate(-50%, -50%) rotateY(${angle}deg) translateZ(${geometry.radius}px) scale(${scale})`,
		zIndex: Math.round(100 - distance * 10)
	};
}

/**
 * Geometria para o Anel 3D (Estilo CodePen)
 */
export function getRingGeometry(
	cardCount: number,
	cardWidth = 440
): CarouselGeometry {
	const count = Math.max(1, Math.floor(cardCount));
	const angleStep = 360 / Math.max(5, count); // Garante distribuição ampla
	const radius = Math.round(
		Math.max(
			cardWidth * 1.1,
			cardWidth / (2 * Math.tan(Math.PI / Math.max(5, count)))
		)
	);

	return {
		cardCount: count,
		angleStep,
		radius
	};
}

/**
 * Transformação para o Ring (2 cards à esquerda, 2 à direita, rotações a 45º e 85º)
 */
export function getRingCardTransform(
	index: number,
	activeIndex: number,
	geometry: CarouselGeometry,
	dragRotation = 0
): CarouselCardTransform {
	const offset = getShortestOffset(index, activeIndex, geometry.cardCount);
	const distance = Math.abs(offset);

	// Ângulo base: central = 0º, adjacentes = ~45º, extremidades = ~85º
	let targetAngle = 0;
	if (offset !== 0) {
		const sign = Math.sign(offset);
		if (distance === 1) targetAngle = sign * 45;
		else if (distance >= 2) targetAngle = sign * 85;
	}

	const angle = Number((targetAngle + dragRotation).toFixed(2));

	// Escala: Card central maior (1.1x), adjacentes (0.88x), extremidades (0.7x)
	let scale = 0.7;
	let opacity = 0;

	if (distance === 0) {
		scale = 1.1;
		opacity = 1;
	} else if (distance === 1) {
		scale = 0.88;
		opacity = 0.85;
	} else if (distance === 2) {
		scale = 0.7;
		opacity = 0.45;
	}

	return {
		angle,
		depth: geometry.radius,
		opacity,
		scale,
		transform: `translate(-50%, -50%) rotateY(${angle}deg) translateZ(${geometry.radius}px) scale(${scale})`,
		zIndex: Math.round(100 - distance * 20)
	};
}
