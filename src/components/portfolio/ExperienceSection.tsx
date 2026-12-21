"use client";

import { useEffect, useId, useMemo, useState } from "react";

import type { CVData } from "@/data";

import ExperienceCube from "./ExperienceCube";
import ExperienceRing from "./ExperienceRing";
import {
  createExperienceSlides,
  getTimelineIndex,
  wrapIndex,
  type ExperienceSlide,
} from "./experience-2d.utils";
import { ExperienceTimeline } from "./ExperienceTimeline";

interface ExperienceSectionProps {
  cvData: CVData;
}

type ExperienceMode = "cube" | "ring";

export function ExperienceSection({ cvData }: ExperienceSectionProps) {
  const sectionId = useId();
  const sliderId = `${sectionId}-experience-slider`;
  const slides = useMemo(
    () => createExperienceSlides(cvData.experience),
    [cvData.experience],
  );
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [mode, setMode] = useState<ExperienceMode>("cube");
  const [ariaStatus, setAriaStatus] = useState<string>("");
  const timelineControlsId = sliderId;
  const viewLabelId = `${sectionId}-view-label`;
  const slideStatusId = `${sliderId}-status`;

  useEffect(() => {
    setActiveSlideIndex((currentIndex) => {
      if (cvData.experience.length === 1) {
        return 0;
      }

      return Math.min(currentIndex, Math.max(slides.length - 1, 0));
    });
  }, [cvData.experience.length, slides.length]);

  useEffect(() => {
    const slide = slides[activeSlideIndex];
    if (!slide) return;
    const label = slide.kind === "experience" ? slide.entry.company : "Call to action";
    setAriaStatus(`${String(activeSlideIndex + 1).padStart(2, "0")} of ${String(slides.length).padStart(2, "0")}, ${label}`);
  }, [activeSlideIndex, slides]);

  const activeSlide = slides[activeSlideIndex] ?? slides[0];
  const timelineIndex = getTimelineIndex(
    activeSlideIndex,
    cvData.experience.length,
  );

  const goToSlide = (index: number) => {
    if (cvData.experience.length === 1) {
      setActiveSlideIndex(0);
      return;
    }

    setActiveSlideIndex(wrapIndex(index, slides.length));
  };

  const handleModeChange = (nextMode: ExperienceMode) => {
    if (nextMode === mode) {
      return;
    }

    setActiveSlideIndex((currentIndex) =>
      getTimelineIndex(currentIndex, cvData.experience.length) ?? 0,
    );
    setMode(nextMode);
  };

  if (!activeSlide) {
    return null;
  }

  return (
    <section
      aria-labelledby={`${sectionId}-heading`}
      className="snap-section border-t border-border py-20 sm:py-28 lg:py-32"
      data-experience-mode={mode}
      id="experience"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.28em] text-muted">
            02 / Experience
          </p>
          <h2
            className="font-display text-[clamp(3.5rem,9vw,8rem)] uppercase leading-[0.8] tracking-[-0.04em]"
            id={`${sectionId}-heading`}
          >
            Work Experience
          </h2>
        </div>
        <div className="flex flex-col items-start gap-4 sm:items-end">
          <p className="max-w-xs text-sm leading-6 text-muted sm:text-right">
            A closer look at the roles, products, and teams that shaped the
            journey.
          </p>
            <div
              aria-labelledby={viewLabelId}
              className="flex items-center gap-1 border border-border p-1"
              role="group"
            >
              <span
                className="px-2 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted"
                id={viewLabelId}
              >
                View
              </span>
              <button
                aria-pressed={mode === "cube"}
                className={`px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar ${
                  mode === "cube"
                    ? "bg-foreground text-white"
                    : "text-muted hover:text-foreground"
                }`}
                onClick={() => handleModeChange("cube")}
                type="button"
              >
                Cube
              </button>
              <button
                aria-pressed={mode === "ring"}
                className={`px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar ${
                  mode === "ring"
                    ? "bg-foreground text-white"
                    : "text-muted hover:text-foreground"
                }`}
                onClick={() => handleModeChange("ring")}
                type="button"
              >
                Ring
              </button>
            </div>
          </div>
        </div>

      <div className="mt-12">
        <div className="flex items-center justify-between gap-4">
          <p
            aria-live="polite"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-muted"
            id={slideStatusId}
          >
            {getSlideLabel(activeSlide, cvData)}
          </p>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
            {String(activeSlideIndex + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </p>
        </div>

        {mode === "cube" ? (
          <ExperienceCube
            activeSlideIndex={activeSlideIndex}
            cvData={cvData}
            onGoToSlide={goToSlide}
            sliderId={sliderId}
            slides={slides}
          />
        ) : (
          <ExperienceRing
            activeSlideIndex={activeSlideIndex}
            cvData={cvData}
            onGoToSlide={goToSlide}
            sliderId={sliderId}
            slides={slides}
          />
        )}

        <div aria-live="polite" className="sr-only" id={`${sectionId}-status`}>{ariaStatus}</div>

        <ExperienceTimeline
          activeIndex={timelineIndex}
          entries={cvData.experience}
          is3D={mode === "ring"}
          onSelect={goToSlide}
          controlsId={timelineControlsId}
        />
      </div>
    </section>
  );
}

export { ExperienceSection as Experience2D };

function getSlideLabel(slide: ExperienceSlide, cvData: CVData) {
  if (slide.kind === "cta") {
    return "Call to action";
  }

  return slide.entry.company || cvData.placeholders.description;
}
