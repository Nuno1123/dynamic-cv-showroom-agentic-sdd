"use client";

import type { ExperienceEntry } from "@/data";

export function ExperienceTimeline({
  activeIndex,
  entries,
  is3D = false,
  onSelect,
  controlsId,
}: {
  activeIndex: number | null;
  entries: ExperienceEntry[];
  is3D?: boolean;
  onSelect: (index: number) => void;
  controlsId?: string;
}) {
  const handleKeyDown = (event: React.KeyboardEvent) => {
    // allow Left/Right/Home/End to navigate timeline
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (activeIndex !== null) onSelect(Math.max(0, activeIndex - 1));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      if (activeIndex !== null) onSelect(Math.min(entries.length - 1, (activeIndex ?? 0) + 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      onSelect(0);
    } else if (event.key === "End") {
      event.preventDefault();
      onSelect(entries.length - 1);
    }
  };

  return (
    <nav
      aria-label="Experience timeline"
      className={`mt-14 ${is3D ? "experience-timeline--3d" : ""}`}
      data-mode={is3D ? "ring" : "cube"}
      onKeyDown={handleKeyDown}
    >
      {entries.length > 0 ? (
        <ol className="experience-timeline">
          {entries.map((entry, index) => {
            const isActive = activeIndex === index;
            const center = Math.floor(entries.length / 2);
            const offset = index - center;
            const absOffset = Math.abs(offset);

            return (
              <li
                className="experience-timeline__item"
                key={entry.id}
                // inline CSS custom property used by CSS to position items in 3D
                style={{
                  // provide both signed offset and absolute offset for CSS
                  ...( { ["--offset"]: String(offset), ["--abs-offset"]: String(absOffset) } as unknown as React.CSSProperties ),
                }}
              >
                <button
                  aria-controls={controlsId}
                  aria-current={isActive ? "step" : undefined}
                  aria-label={`Show ${entry.role} at ${entry.company}`}
                  className="group flex w-full flex-col items-start gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sidebar"
                  onClick={() => onSelect(index)}
                  type="button"
                >
                  <span
                    aria-hidden="true"
                    className={`experience-timeline__marker ${
                      isActive ? "experience-timeline__marker--active" : ""
                    }`}
                  />
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted transition-colors group-hover:text-foreground">
                    {entry.dates}
                  </span>
                  <span className="max-w-40 text-sm font-semibold leading-5">
                    {entry.company}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="border-t border-border pt-5 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          Add employment entries to populate the timeline.
        </p>
      )}
    </nav>
  );
}
