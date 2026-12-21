# Portfolio v1 — Tasks

## Phase Status

- [x] Phase 0 — Foundations and Data Model
- [x] Phase 1 — Shell and Sidebar
- [x] Phase 2 — Experience 2D (Cube Mode)
- [x] Phase 3 — Experience 3D (Ring Mode)
- [x] Phase 4 — Accessibility, Motion and Quality
- [x] Phase 5 — Migration and Spec Alignment

Last verified: type-check, lint, and build all passing after migration.

---

## Phase 0 — Foundations and Data Model (completed)

- [x] **T0.1 — Initialize Next.js 15 project**
  - App Router, TypeScript strict, Tailwind CSS 4, ESLint, Turbopack.
  - Files: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`

- [x] **T0.2 — Define CV data schema**
  - Created `src/data/schema.ts` with `CVData`, `DeveloperInfo`, `ContactLink`, `ExperienceEntry`, `EducationEntry`, `LanguageEntry`, `PlaceholderTokens`.
  - Flat `string[]` for skills. Plain string dates. `placeholders` block for missing assets.
  - Files: `src/data/schema.ts`

- [x] **T0.3 — Create CV data and loader**
  - Created `src/data/cv.json` with facts from `portfolio-context.md` and explicit placeholders.
  - Created `src/data/index.ts` with `satisfies CVData` validation and typed exports.
  - Files: `src/data/cv.json`, `src/data/index.ts`

- [x] **T0.4 — Configure design tokens and fonts**
  - Monochrome palette as CSS custom properties in `globals.css`.
  - Registered in Tailwind `@theme inline`.
  - Barlow Condensed (400, 500, 600, 700), Geist Sans, Geist Mono loaded in `layout.tsx`.
  - Files: `src/app/globals.css`, `src/app/layout.tsx`

## Phase 1 — Shell and Sidebar (completed)

- [x] **T1.1 — Portfolio shell with two-column layout**
  - Monolithic `portfolio-shell.tsx` with CSS Grid layout.
  - Skip-to-content link. Hamburger button below `lg`.
  - Sidebar: sticky on desktop, drawer on mobile with focus trap, `inert`, `aria-modal`.
  - Files: `src/components/portfolio/portfolio-shell.tsx`

- [x] **T1.2 — Profile header**
  - Grayscale rectangular portrait (aspect 3/4) with gradient placeholder.
  - Title, location, contact links with icon + arrow pattern.
  - Developer name in main content area (not sidebar).
  - Files: `src/components/portfolio/portfolio-shell.tsx`

- [x] **T1.3 — SVG-based split-text expandable sections**
  - `SplitListSection` with canvas-measured font metrics.
  - SVG `<text>` halves with hover separation and click toggle.
  - Fade gradient overlays. `grid-template-rows` animation for content.
  - Sections: Skills (tags), Education, Languages, Miscellaneous.
  - Files: `src/components/portfolio/portfolio-shell.tsx`, `src/app/globals.css`

- [x] **T1.4 — Technology banner**
  - "Built with Kiro SDD + Next.js" with link to `repositoryUrl`.
  - Files: `src/components/portfolio/portfolio-shell.tsx`

## Phase 2 — Experience 2D / Cube Mode (completed)

- [x] **T2.1 — Flip card and CTA card components**
  - `FlipCard`: front/back with 180° Y-axis flip, focus management, auto-reset.
  - `CtaCard`: accent background, contact link or placeholder.
  - `LogoMark`: image or briefcase-icon placeholder.
  - Files: `src/components/portfolio/experience-parts2.tsx`

- [x] **T2.2 — Experience section wrapper**
  - Manages Cube/Ring mode toggle, active slide state, timeline sync.
  - Slide status display with counter. `aria-live` announcements.
  - Files: `src/components/portfolio/experience-section.tsx`

- [x] **T2.3 — Cube mode carousel**
  - Single active card at rest. Polygon drag-to-rotate.
  - CSS 3D transforms. Prev/next arrows. Keyboard navigation (scoped).
  - Snap to nearest on release.
  - Files: `src/components/portfolio/experience-cube.tsx`

- [x] **T2.4 — Experience utilities**
  - `createExperienceSlides`, `wrapIndex`, `getTimelineIndex`, `getSwipeDirection`.
  - Cube geometry and transform calculations.
  - Files: `src/components/portfolio/experience-2d.utils.ts`

- [x] **T2.5 — Synchronized timeline**
  - Marker-based, employment entries only. Active marker with accent fill.
  - Keyboard navigation. 3D CSS adaptation.
  - Bidirectional sync with active slide.
  - Files: `src/components/portfolio/experience-timeline.tsx`

## Phase 3 — Experience 3D / Ring Mode (completed)

- [x] **T3.1 — Ring carousel**
  - GSAP-powered radial carousel (680×520px stage, 320×420px cards).
  - Radial positioning, drag rotation, snap to nearest.
  - Active card highlighted (scale + brightness). Extended slides for sparse data.
  - Files: `src/components/portfolio/experience-ring.tsx`

- [x] **T3.2 — 3D carousel utilities**
  - Ring geometry, card transforms, nearest rotation target.
  - Shortest offset and wrapped delta calculations.
  - Files: `src/components/portfolio/experience-3d.utils.ts`

- [x] **T3.3 — Ring re-export**
  - `experience-3d.tsx` re-exports `ExperienceRing` for compatibility.
  - Files: `src/components/portfolio/experience-3d.tsx`

## Phase 4 — Accessibility, Motion and Quality (completed)

- [x] **T4.1 — Reduced-motion support**
  - Global CSS rule disabling all animations and transitions.
  - Flip cards: display toggle instead of transform.
  - Scroll-snap: `auto` instead of `smooth`.
  - Cube drag disabled. Ring transitions disabled.
  - Files: `src/app/globals.css`

- [x] **T4.2 — Keyboard and ARIA**
  - Skip link, focus trap, `inert`, `aria-modal` on drawer.
  - `aria-roledescription`, `aria-expanded`, `aria-controls`, `aria-current`, `aria-live`.
  - Scoped keyboard handlers on cube, ring, timeline.
  - Files: all component files

- [x] **T4.3 — Scroll-snap sections**
  - `scroll-snap-type: y mandatory` on `#main-content`.
  - `.snap-section` class on intro, experience, banner.
  - Files: `src/app/globals.css`, `src/components/portfolio/portfolio-shell.tsx`, `src/components/portfolio/experience-section.tsx`

- [x] **T4.4 — Build verification**
  - `npm run type-check` — passes.
  - `npm run lint` — passes.
  - `npm run build` — passes.

## Phase 5 — Migration and Spec Alignment (completed)

- [x] **T5.1 — Replace src/ with dvt-boilerplate-cv code**
  - Copied `src/` and `package.json` from `dvt-boilerplate-cv`.
  - Installed dependencies (including GSAP).
  - Moved `src/app/components/portfolio/` to `src/components/portfolio/`.
  - Deleted old directories: `src/components/layout/`, `src/components/main/`, `src/components/sidebar/`, `src/types/`.

- [x] **T5.2 — Update layout metadata**
  - Restored "Nuno Monteiro — Software Developer" title.

- [x] **T5.3 — Rewrite all specs and steering**
  - Updated `technical-architecture.md`, `ui-specification.md`, `portfolio-v1/design.md`, `portfolio-v1/requirements.md`, `portfolio-v1/tasks.md`.
  - Updated `steering/design.md`, `steering/tech.md`, `steering/product.md`.

- [x] **T5.4 — Build verification after migration**
  - `npm run type-check` — passes.
  - `npm run lint` — passes.
  - `npm run build` — passes.

---

## Future Work (not in V1 scope)

- [ ] Add portrait photo to `public/images/` and update `cv.json` `developer.portrait`.
- [ ] Add company logos and update experience entries.
- [ ] Add demo videos for experience entries.
- [ ] Deploy to Vercel.
- [ ] Update README to reflect the implemented state.
- [ ] Add or port contract tests from `dvt-boilerplate-cv`.
- [ ] Pin dependency versions in `package.json` for reproducibility.

## Execution rules

- Complete tasks in order unless a dependency requires otherwise.
- Work on one task at a time.
- Read only the relevant steering and specification sections for each task.
- Before editing, identify the files that need to change.
- Avoid unrelated refactoring and new dependencies.
- After each task, report changed files, checks performed and outstanding issues.
- Do not mark a task complete without verifying its acceptance criteria.
- Components must receive data via props. Never hardcode CV content in components.
- Use explicit, intentional placeholders for all missing assets. Never fabricate real assets.
