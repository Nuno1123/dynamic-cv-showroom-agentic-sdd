# Architecture & Technical Constraints

## Stack Definition
- **Framework:** Next.js 15 (App Router, Turbopack)
- **Language:** TypeScript (Strict mode)
- **Styling:** Tailwind CSS 4 + CSS custom properties for design tokens
- **Icons:** Lucide React
- **Animation:** GSAP (ring carousel drag/rotation/snap)
- **Deployment:** Vercel

## Data Architecture
- CV content is stored in `src/data/cv.json`.
- TypeScript interfaces are defined in `src/data/schema.ts` (`CVData`, `DeveloperInfo`, `ContactLink`, `ExperienceEntry`, `EducationEntry`, `LanguageEntry`, `PlaceholderTokens`).
- Data is imported and validated at build time via `satisfies CVData` in `src/data/index.ts`.
- Skills are a flat `string[]`. Experience dates are plain strings. Education uses `qualification` + `dates`. Languages use `proficiency`.
- A `placeholders` object in `cv.json` provides fallback text for missing portraits, logos, demo videos, links and descriptions.
- Components receive data through props; they must not import CV data directly.
- No runtime validation library is required for V1.

## Component Architecture
- All portfolio UI lives in `src/components/portfolio/`.
- `portfolio-shell.tsx` — monolithic shell containing the two-column layout, responsive drawer, sidebar (profile header, contact links, SVG-based split-text expandable sections), main content (intro, experience section, tech banner). This is a Client Component.
- `experience-section.tsx` — manages Cube/Ring mode toggle, active slide state, timeline sync. Exports `ExperienceSection` (aliased `Experience2D`).
- `experience-cube.tsx` — Cube mode: single active card at rest, polygon drag-to-rotate with CSS 3D transforms.
- `experience-ring.tsx` — Ring mode: GSAP-powered carousel with radial card placement, drag rotation and snap.
- `experience-parts2.tsx` — `FlipCard` and `CtaCard` shared by both modes.
- `experience-timeline.tsx` — frequency-band timeline with 3D CSS adaptation.
- `experience-2d.utils.ts` / `experience-3d.utils.ts` — geometry, transform and navigation utilities.
- `experience-3d.tsx` — re-exports `ExperienceRing`.

## Asset Conventions
- Public assets (profile photo, favicon) are stored in `public/images/` or `public/`.
- Portrait and logo references in `cv.json` are nullable; when `null`, placeholder UI renders.
- Components reference images by public path via `next/image`.

## Scripts
- `npm run dev` — development server with Turbopack
- `npm run build` — production build with Turbopack
- `npm run lint` — ESLint over `src/`
- `npm run type-check` — `tsc --noEmit`
- `npm run test` — contract tests via Node test runner

## Rules for AI Agents
1. Read professional facts exclusively from `.kiro/specs/portfolio-context.md`.
2. All CV content must come from props. Do not hardcode personal data in components.
3. Keep the monolithic shell pattern — do not split `portfolio-shell.tsx` into many small layout wrappers without approval.
4. Avoid heavy third-party UI libraries; use Tailwind utilities and existing CSS classes.
5. GSAP is approved for the ring carousel only. Do not introduce additional animation libraries.
6. Use explicit, intentional placeholders for all missing assets. Never fabricate real assets.
