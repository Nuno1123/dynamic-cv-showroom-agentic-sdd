# Portfolio v1 — Design

## 1. Design principles

- Monochrome identity: near-black sidebar, white main content, dark text.
- Minimal, polished and professional aesthetic with generous spacing.
- Clear visual hierarchy with Barlow Condensed for display headings.
- Consistent design tokens as CSS custom properties registered in Tailwind's `@theme inline`.
- Responsive behaviour without sacrificing usability.
- All missing assets use explicit, intentional placeholders via the `placeholders` object in `cv.json`. Never fabricate real assets.

The detailed visual requirements in `../ui-specification.md` remain authoritative.

## 2. Application architecture

- Next.js 15 App Router with Turbopack.
- TypeScript strict mode.
- Tailwind CSS 4 for styling with CSS custom properties.
- Lucide icons.
- GSAP for the ring carousel (drag/rotation/snap).
- Monolithic shell pattern: `portfolio-shell.tsx` contains the full layout and sidebar.
- Experience components in `src/components/portfolio/`.
- Deploy to Vercel.

## 3. Data architecture

- CV content in `src/data/cv.json` as structured JSON.
- TypeScript interfaces in `src/data/schema.ts`: `CVData`, `DeveloperInfo`, `ContactLink`, `ExperienceEntry`, `EducationEntry`, `LanguageEntry`, `PlaceholderTokens`.
- `src/data/index.ts` imports the JSON and validates at build time using `satisfies CVData`.
- Skills are a flat `string[]` (no categories).
- Experience dates are plain strings (e.g. `"2024 — Present"`).
- Education uses `qualification` + `dates`. Languages use `proficiency`.
- `placeholders` block provides fallback text for missing optional assets.
- `intro` and `repositoryUrl` are top-level fields.
- Components receive data through props. No component may import `cv.json` directly.
- Sections with empty data arrays are hidden.
- The CTA card ("Hire me for my next job") is presentation-only and not stored in CV data.

## 4. Colour palette and tokens

- **Sidebar:** `--sidebar: #050505`, `--sidebar-foreground: #f5f5f5`.
- **Main content:** `--background: #ffffff`, `--foreground: #111111`.
- **Muted text:** `--muted: #6b6b6b`.
- **Border:** `--border: #dddddd`.
- **Accent:** `--accent: #d8ff3e` (lime green). Mapped to `transparent` in Tailwind theme; used directly via CSS variable where needed (CTA card, some focus states).
- All colours defined as CSS custom properties in `:root` and registered in Tailwind's `@theme inline`.
- Contrast meets WCAG AA.

## 5. Typography

- **Display headings:** Barlow Condensed (weights 400, 500, 600, 700) via `--font-display`.
- **Body text:** Geist Sans via `--font-sans`.
- **Monospace:** Geist Mono via `--font-mono`.

## 6. Main layout

The desktop interface (≥1024px) is a CSS Grid with two columns:
1. A near-black sidebar (sticky, full viewport height) with profile photo, contact links, and SVG-based split-text expandable sections.
2. A white main content area with scroll-snap sections: intro (developer name, title, summary), experience section (Cube/Ring toggle, flip cards, CTA card, timeline), and technology banner.

## 7. Sidebar — `portfolio-shell.tsx`

### Profile photo
- Vertical rectangular portrait (aspect 3/4), grayscale, max-width 17rem.
- Gradient placeholder when `developer.portrait` is `null`.

### Contact and links
- Title (Barlow Condensed), location (with MapPin icon), and contact links below the photo.
- Links show icon + label + arrow. External links open in new tab. Missing hrefs render disabled placeholders.

### Developer name
- Displayed at the top of the **main content area** (not the sidebar). Barlow Condensed, `clamp(3.5rem,10vw,9rem)`, uppercase.

### SVG-based split-text sections — `SplitListSection`
- Sections: Skills, Education, Languages, Miscellaneous.
- Each heading rendered as two SVG `<text>` halves (`.metade.cima` / `.metade.baixo`).
- Font metrics dynamically measured via canvas (`--corpo`, `--cap`, `--meia` custom properties).
- **Click/tap:** Toggles section. Only one open at a time.
- **Hover (hover-capable devices):** Top half translates up, bottom half translates down.
- **Open state:** `.tem-aberto` on list, `.aberto` on item. Fade gradients via `::after`. Content slides open with `grid-template-rows` animation.
- **Reduced motion:** All transitions disabled; expand/collapse still functional.
- **Keyboard:** Focusable button with accent-colour focus ring.

### Section content
- Skills: flex-wrap tag badges.
- Education: qualification, institution, dates.
- Languages: name + proficiency.
- Miscellaneous: hobby text list.
- Empty sections hidden.

## 8. Experience presentation

### Flip cards — `experience-parts2.tsx`
- One card per real CV entry. No invented or duplicated jobs.
- Front: logo/placeholder, role (display font), company, dates, description teaser, "Flip card" label.
- Back: demo header, full description, video or placeholder, external link or placeholder, return button.
- 180° Y-axis flip on click/keyboard. Auto-resets when card becomes inactive.
- Focus managed between front/back buttons.

### CTA card — `experience-parts2.tsx`
- "Hire me for my next job" with accent background.
- Not an employment entry. No fabricated dates. Not in timeline.
- Links to first available contact href; placeholder when none.

### Cube mode — `experience-cube.tsx`
- Single active card at rest, centered with scale(0.95).
- Drag-to-rotate reveals all cards in a polygon. CSS 3D transforms.
- Prev/next arrows and keyboard navigation (scoped).
- Snap to nearest card on release.

### Ring mode — `experience-ring.tsx`
- GSAP-powered radial carousel (680×520px stage, 320×420px cards).
- Cards positioned with `rotateY` + `translateZ` + radius.
- Active card scaled up and bright; others dimmed.
- Drag rotates the ring; snaps to nearest on release.
- Extended slides (cycled to fill 8 slots minimum).

### Mode toggle
- Cube/Ring switch via button group with `aria-pressed`.
- Preserves active employment index when switching (clamped to timeline range).

## 9. Timeline — `experience-timeline.tsx`

- Horizontal marker-based, employment entries only. No CTA marker.
- Active marker: accent fill + scale(1.25).
- Keyboard: ArrowLeft/ArrowRight/Home/End.
- 3D adaptation: perspective and rotateX transforms with per-item depth offsets.
- Bidirectional sync with active slide.
- Empty state: placeholder message.

## 10. Motion

- Scroll-snap with smooth scrolling on main content.
- Card flip: 180° Y-axis rotation (CSS transition 650ms).
- Cube drag: CSS transform updates during pointer move.
- Ring rotation: GSAP `.to()` with power3.out easing.
- Split-text hover: CSS translateY transitions (280ms).
- Section expand: grid-template-rows + opacity transition.
- `prefers-reduced-motion`: **all** animations and transitions disabled via global CSS rule. Flip shows front/back via display toggle. Scroll-snap uses `auto`.

## 11. Responsive design

- **Desktop (≥1024px):** Two-column CSS Grid. Sidebar sticky.
- **Below 1024px:** Sidebar in hamburger drawer (slide-in, focus-trapped, `aria-modal`).
- **Small screens (<640px):** Full-width cards, horizontal-scroll timeline, reduced padding.
- Breakpoints: sm (640px), md (768px), lg (1024px).

## 12. Content and data

- Source of truth for professional facts: `../portfolio-context.md`.
- Content separated from presentation via `cv.json` and typed props.
- Never create placeholder achievements mistaken for facts.
- Explicit placeholders for all missing assets.

## 13. Asset conventions

- Profile photo: referenced in `cv.json` as `developer.portrait` (nullable).
- Company logos: referenced in experience entries as `logo` (nullable).
- Demo videos: referenced as `demoVideo` (nullable).
- External URLs: referenced as `url` (nullable).
- Favicon: `src/app/favicon.ico`.

## 14. Accessibility and quality

- Skip-to-content link.
- Focus trap in mobile drawer. `inert` on hidden sidebar.
- `aria-roledescription="carousel"` / `"slide"` on experience components.
- `aria-expanded`, `aria-controls`, `aria-current`, `aria-live` throughout.
- Visible focus states with outline and offset.
- WCAG AA contrast compliance.
- Scoped keyboard handlers (no global listeners).
- Semantic HTML (`main`, `nav`, `section`, `header`, `article`).

## 15. Implementation rule

Implement only the components and behaviour required by the current task. Consult `../ui-specification.md` before changing visual details. If a requirement is ambiguous or conflicting, report it rather than silently inventing a solution.
