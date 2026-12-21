"use client";

import Image from "next/image";
import {
	ArrowRight,
	ArrowUpRight,
	BriefcaseBusiness,
	ExternalLink,
	Play,
	RotateCcw
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import type { CVData, ExperienceEntry } from "@/data";

export function FlipCard({
	entry,
	isActive = true,
	placeholder
}: {
	entry: ExperienceEntry;
	isActive?: boolean;
	placeholder: CVData["placeholders"];
}) {
	const [isFlipped, setIsFlipped] = useState(false);
	const cardId = useId();
	const frontId = `${cardId}-front`;
	const backId = `${cardId}-back`;
	const frontButtonRef = useRef<HTMLButtonElement>(null);
	const backButtonRef = useRef<HTMLButtonElement>(null);
	const description = entry.description?.trim() || placeholder.description;
	const isInteractive = isActive;

	useEffect(() => {
		if (isFlipped) backButtonRef.current?.focus();
		else frontButtonRef.current?.focus();
	}, [isFlipped]);

	// ADICIONE ESTE EFFECT: Quando o card deixa de estar ativo (ex: roda o cubo), faz reset automático do flip
	useEffect(() => {
		if (!isActive) {
			setIsFlipped(false);
		}
	}, [isActive]);

	const teaser = entry.description
		? entry.description.length > 160
			? `${entry.description.slice(0, 157).trim()}...`
			: entry.description
		: placeholder.description;

  return (
    <article
      aria-hidden={!isActive}
      aria-label={`${entry.role} at ${entry.company}`}
      className="experience-card-stage"
      inert={isInteractive ? undefined : true}
    >
			<div
				className="experience-card"
				data-active={isActive}
				data-flipped={isFlipped}
				data-testid="experience-card"
			>
				<div
					aria-hidden={isFlipped}
					className="experience-card__face experience-card__face--front"
					inert={isFlipped || !isInteractive ? true : undefined}
					id={frontId}
				>
                    <button
                      aria-controls={backId}
                      aria-expanded={isFlipped}
                      aria-label={`Show demo for ${entry.role} at ${entry.company}`}
                      className="flex size-full flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-accent"
                      data-flip-trigger="true"
                      onClick={(e) => {
                        // Se o evento tiver sido marcado como arrasto pelo cubo, ignora o flip
                        if (e.currentTarget.dataset.wasDragged === "true") {
                          e.currentTarget.dataset.wasDragged = "false";
                          return;
                        }
                        setIsFlipped(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setIsFlipped(true);
                        }
                      }}
                      ref={frontButtonRef}
                      tabIndex={isInteractive && !isFlipped ? 0 : -1}
                      type="button"
                    >
						<div className="flex items-start justify-between gap-5">
							<LogoMark
								company={entry.company}
								logo={entry.logo}
								placeholder={placeholder.logo}
							/>
							<div className="text-right text-xs text-muted">
								<p className="font-semibold uppercase tracking-[0.12em]">
									{entry.company}
								</p>
								<p className="mt-1">{entry.dates}</p>
							</div>
						</div>

						<div className="mt-8 max-w-2xl">
							<h3 className="font-display text-[clamp(2rem,5vw,3.5rem)] uppercase leading-[0.9] tracking-[-0.04em]">
								{entry.role}
							</h3>
							<p className="mt-4 text-sm leading-6 text-muted">{teaser}</p>
						</div>

						<span className="mt-10 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
							Flip card
							<ArrowRight aria-hidden="true" className="size-4" />
						</span>
					</button>
				</div>

				<div
					aria-hidden={!isFlipped}
					className="experience-card__face experience-card__face--back cursor-pointer"
					inert={!isFlipped || !isInteractive ? true : undefined}
					id={backId}
					onClick={(e) => {
						const target = e.target as Element;
						// Não volta para a frente se o utilizador clicou no vídeo, no link externo ou no próprio botão de voltar
						if (target.closest("a, button, video")) return;
						setIsFlipped(false);
					}}
				>
					<div className="flex size-full flex-col">
						<div className="flex items-start justify-between gap-5">
							<div>
								<p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
									Demo / {entry.company}
								</p>
								<p className="mt-3 font-display text-4xl uppercase leading-none sm:text-5xl">
									{entry.role}
								</p>
							</div>
							<button
								aria-label={`Show details for ${entry.role} at ${entry.company}`}
								className="inline-flex size-11 shrink-0 items-center justify-center border border-border text-foreground transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
								onClick={() => setIsFlipped(false)}
								ref={backButtonRef}
								tabIndex={isInteractive && isFlipped ? 0 : -1}
								type="button"
							>
								<RotateCcw aria-hidden="true" className="size-4" />
							</button>
						</div>

						<div className="mt-6 flex flex-col gap-6">
							<p className="max-w-md text-sm leading-6 text-muted">
								{description}
							</p>

							<div className="flex min-h-0 flex-1 items-center justify-center border border-border bg-[#111111] p-3">
								{entry.demoVideo ? (
									<video
										aria-label={`Demo video for ${entry.role} at ${entry.company}`}
										className="max-h-full w-full object-contain"
										controls
										playsInline
										preload="metadata"
										src={entry.demoVideo}
										tabIndex={isInteractive && isFlipped ? 0 : -1}
									/>
								) : (
									<div
										aria-label={placeholder.demoVideo}
										className="flex min-h-48 w-full flex-col items-center justify-center gap-4 px-6 text-center text-sidebar-foreground/70"
										role="img"
									>
										<Play aria-hidden="true" className="size-8 text-accent" />
										<p className="max-w-xs text-xs font-semibold uppercase leading-5 tracking-[0.16em]">
											{placeholder.demoVideo}
										</p>
									</div>
								)}
							</div>

							<div className="flex flex-wrap items-center justify-between gap-4">
								{entry.url ? (
									<a
										className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
										href={entry.url}
										rel="noopener noreferrer"
										tabIndex={isInteractive && isFlipped ? 0 : -1}
										target="_blank"
									>
										Open link
										<ExternalLink aria-hidden="true" className="size-3.5" />
									</a>
								) : (
									<span
										aria-label={placeholder.link}
										className="text-xs font-semibold uppercase tracking-[0.16em] text-muted"
									>
										{placeholder.link}
									</span>
								)}
							</div>
						</div>
					</div>
				</div>
			</div>
		</article>
	);
}

export function CtaCard({
	cvData,
	isActive = true
}: {
	cvData: CVData;
	isActive?: boolean;
}) {
	const contactHref = cvData.developer.links.find((link) => link.href)?.href;

	return (
		<article
			aria-hidden={!isActive}
			aria-label="Hire me for my next job"
			className="experience-card-stage"
			inert={isActive ? undefined : true}
		>
			<div className="experience-cta-card flex size-full flex-col justify-between gap-12">
				<div className="flex items-start justify-between gap-6">
					<p className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/60">
						Next chapter
					</p>
					<ArrowUpRight aria-hidden="true" className="size-7" />
				</div>
				<div>
					<h3 className="max-w-3xl font-display text-[clamp(3.5rem,10vw,9rem)] uppercase leading-[0.78] tracking-[-0.05em]">
						Hire me for my next job
					</h3>
					<p className="mt-8 max-w-xl text-base leading-7 text-foreground/75 sm:text-lg sm:leading-8">
						Ready for the next team, product, and problem worth solving.
					</p>
				</div>
				<div>
					{contactHref ? (
						<a
							className="inline-flex items-center gap-3 border border-foreground bg-foreground px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-transparent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sidebar"
							href={contactHref}
							rel={
								contactHref.startsWith("http")
									? "noopener noreferrer"
									: undefined
							}
							tabIndex={isActive ? 0 : -1}
							target={contactHref.startsWith("http") ? "_blank" : undefined}
						>
							Start a conversation
							<ArrowUpRight aria-hidden="true" className="size-4" />
						</a>
					) : (
						<span
							aria-label={cvData.placeholders.link}
							className="inline-flex border border-foreground/30 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-foreground/55"
						>
							{cvData.placeholders.link}
						</span>
					)}
				</div>
			</div>
		</article>
	);
}

function LogoMark({
	company,
	logo,
	placeholder
}: {
	company: string;
	logo?: string | null;
	placeholder: string;
}) {
	if (logo) {
		return (
			<div className="relative size-20 overflow-hidden border border-border bg-white sm:size-24">
				<Image
					alt={`${company} logo`}
					className="object-contain p-3"
					fill
					sizes="96px"
					src={logo}
					unoptimized
				/>
			</div>
		);
	}

	return (
		<div
			aria-label={placeholder}
			className="flex size-20 flex-col items-center justify-center gap-2 border border-border bg-[#eeeeee] p-2 text-center sm:size-24"
			role="img"
		>
			<BriefcaseBusiness aria-hidden="true" className="size-5 text-muted" />
			<span className="text-[0.55rem] font-semibold uppercase leading-3 tracking-[0.08em] text-muted">
				{placeholder}
			</span>
		</div>
	);
}
