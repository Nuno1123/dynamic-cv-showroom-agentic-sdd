# Portfolio v1 — Requirements

## 1. Objective

Build a modern, minimal and responsive personal portfolio that presents the owner's professional profile, skills and experience. The portfolio must be maintainable, performant, suitable for deployment and architected to support future reuse as a template.

## 2. Source of truth

- Use `../portfolio-context.md` as the source of truth for personal and professional facts.
- Use `../ui-specification.md` as the detailed source of truth for visual and component requirements.
- Use `../technical-architecture.md` and the relevant files in `.kiro/steering/` for technical constraints.
- Do not invent, infer or embellish CV facts.
- If a requirement conflicts with another document, report the conflict before making a significant design decision.

## 3. Functional requirements

### FR-1 — Professional introduction
The main content area presents the developer name (Barlow Condensed, large, uppercase), title, and a concise professional introduction from `cv.json`. Location shown with a MapPin icon.

### FR-2 — SVG-based split-text expandable sections
Sidebar sections (Skills, Education, Languages, Miscellaneous) use SVG `<text>` headings with dynamically measured font metrics. Click/tap toggles sections open/closed (one at a time). Hover on capable devices separates the top/bottom halves. Fade gradient overlays on the open list and expanded content. Keyboard focusable with accent-colour focus ring. Reduced-motion disables all transitions.

### FR-3 — Sidebar section content
Skills displayed as flex-wrap tag badges. Education, Languages and Miscellaneous render their respective data. Sections with empty data are hidden.

### FR-4 — Experience presentation with flip cards
One card per real CV employment entry. Never invent or duplicate jobs.
- Front: company logo (or placeholder), role title, company name, dates, description teaser, "Flip card" label.
- Back: demo header, full description, video or placeholder, external link or placeholder, return button.
- 180° Y-axis flip on activation. Auto-resets when card becomes inactive.
- CTA card ("Hire me for my next job") after all employment cards. Not an employment entry — no fabricated dates, not counted in the timeline. Links to first available contact href or shows placeholder.

### FR-5 — Cube/Ring mode toggle
A button group switches between Cube and Ring experience modes.
- **Cube:** Single active card at rest. Drag-to-rotate reveals all cards in a CSS 3D polygon. Prev/next arrows and keyboard navigation. Snap to nearest on release.
- **Ring:** GSAP-powered radial carousel with cards positioned using `rotateY` + `translateZ`. Active card highlighted (scale + brightness). Drag rotates the ring. Extended slides cycle to fill a minimum of 8 slots.
- Preserves the active employment index when switching modes.

### FR-6 — Synchronized timeline
Horizontal marker-based timeline synchronized bidirectionally with the selected employment.
- Markers only for real employment entries — no marker for the CTA card.
- Active marker scales up with accent colour fill.
- Keyboard navigation: ArrowLeft/ArrowRight/Home/End.
- 3D adaptation: perspective and rotateX transforms with per-item depth offsets when in Ring mode.

### FR-7 — Visual identity
Monochrome design: near-black sidebar, white main content. Barlow Condensed for display headings. Grayscale rectangular portrait. Design tokens as CSS custom properties. Lime accent (`#d8ff3e`) for CTA card and select focus states.

### FR-8 — Responsive behaviour
- Desktop (≥1024px): two-column CSS Grid with sticky sidebar.
- Below 1024px: hamburger drawer for sidebar (focus-trapped, `aria-modal`, `inert` when hidden).
- Small screens (<640px): full-width cards, horizontal-scroll timeline, reduced padding.
- Breakpoints: sm (640px), md (768px), lg (1024px).

### FR-9 — Technology banner
"Built with Kiro SDD + Next.js" with a link to `repositoryUrl` from `cv.json`.

### FR-10 — Accessibility
- Skip-to-content link.
- Focus trap in mobile drawer.
- `inert` on hidden sidebar to prevent focus leaks.
- `aria-roledescription`, `aria-expanded`, `aria-controls`, `aria-current`, `aria-live` throughout.
- Visible focus states with outline and offset.
- WCAG AA contrast compliance.
- Scoped keyboard handlers — no global listeners.
- `prefers-reduced-motion`: all animations and transitions disabled globally.

### FR-11 — Scroll-snap sections
Main content uses `scroll-snap-type: y mandatory`. Intro, experience and banner are snap sections.

### FR-12 — Content–presentation separation
All personal and professional data stored in `cv.json`. Schema defined in `src/data/schema.ts`. Components receive data through props. CTA card is presentation-only. Interface adapts to different numbers of experiences, skills or sections without code changes. Explicit placeholders for all missing assets via the `placeholders` object.

## 4. Quality requirements

- TypeScript strict mode.
- Next.js App Router architecture with Turbopack.
- Monolithic shell pattern in `src/components/portfolio/`.
- GSAP approved for ring carousel only.
- Avoid unnecessary libraries, wrappers, duplicated logic and unrelated refactoring.
- Do not add dependencies without approval.
- Keep changes small and reviewable.
- Responsive layouts and reasonable performance.
- Accurate personal information from `portfolio-context.md`.
- Validate data structure at build time via `satisfies CVData`.
- All missing assets use explicit placeholders.

## 5. Acceptance criteria

The first version is acceptable when:
1. The monochrome visual identity is implemented (near-black sidebar, white main, Barlow Condensed, grayscale photo).
2. SVG-based split-text sections expand/collapse on click with hover separation effect.
3. Employment flip cards show front/back content with 180° flip.
4. The CTA card appears after employment cards and does not corrupt CV data or timeline.
5. The Cube/Ring toggle works and preserves selection.
6. The timeline stays synchronized with the selected employment.
7. The interface works at desktop and mobile widths with drawer navigation.
8. Keyboard interaction, focus states, `inert`, and reduced-motion behaviour are verified.
9. The project passes lint, type-check and production build checks.
10. No unsupported personal facts have been added.
11. All CV content comes from `cv.json`; no personal data is hardcoded in components.
12. All missing assets use explicit placeholders.

## 6. Resolved decisions

- Mobile navigation: hamburger drawer with focus trap and `inert`.
- Deployment target: Vercel.
- Data format: JSON (`cv.json`) with TypeScript types in `src/data/schema.ts` and build-time validation via `satisfies`.
- Next.js version: 15 with Turbopack.
- Visual direction: monochrome (near-black/white) with lime accent.
- Heading font: Barlow Condensed (Google Font, weights 400–700).
- Experience modes: Cube (CSS 3D polygon) and Ring (GSAP radial carousel).
- Animation library: GSAP (ring carousel only).
- CTA card: "Hire me for my next job", presentation-only, not in CV data.
- Placeholders: explicit via `placeholders` object in `cv.json`.
- Split-text: SVG-based with canvas-measured font metrics.
- Component pattern: monolithic shell (`portfolio-shell.tsx`) with experience components.
- Scroll behaviour: snap sections with smooth scrolling.
