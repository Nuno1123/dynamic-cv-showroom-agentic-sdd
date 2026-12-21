# UI Component & Layout Specs (Web First)

## Global Styling & Theme

- **Palette:** Monochrome. Near-black sidebar (`--sidebar: #050505`), white main content (`--background: #ffffff`), dark text (`--foreground: #111111`).
- **Accent:** Lime green (`--accent: #d8ff3e`) defined in `:root` but mapped to `transparent` in the Tailwind theme (`--color-accent: transparent`). Used as a CSS variable directly where needed (CTA card background, focus indicators in some contexts).
- **Muted text:** `--muted: #6b6b6b`.
- **Border:** `--border: #dddddd`.
- **Typography:** Barlow Condensed (weights 400, 500, 600, 700) for display headings via `--font-display`. Geist Sans for body text via `--font-sans`. Geist Mono for code-like elements via `--font-mono`.
- **Tokens:** All colours and fonts defined as CSS custom properties in `:root` and registered in Tailwind's `@theme inline` block.

## Scroll Behaviour

- Main content area uses `scroll-snap-type: y mandatory` with `scroll-behavior: smooth`.
- Each major section (intro, experience, tech banner) is a snap section via `.snap-section` class.
- Reduced-motion: smooth scrolling disabled.

## Placeholders

All missing assets use explicit, visually intentional placeholders driven by `cv.json`'s `placeholders` object:
- **Portrait:** gradient background with placeholder text when `developer.portrait` is `null`.
- **Company logos:** briefcase icon + placeholder text via `LogoMark` component.
- **Demo videos:** play icon + placeholder text in the flip card back.
- **Links:** disabled-style span with placeholder text when `href` is `null`.
- **Descriptions:** fallback to `placeholders.description` text.

---

## Layout — `portfolio-shell.tsx`

### Shell Structure

- CSS Grid: `lg:grid-cols-[clamp(18rem,28vw,25rem)_minmax(0,1fr)]`.
- Skip link at the top for keyboard users.
- Hamburger button (fixed, top-right) visible below `lg` breakpoint.
- Overlay backdrop when drawer is open.

### Sidebar (Left Panel, Black Background)

- **Drawer behaviour:** Below `lg`, the sidebar is a slide-in drawer (`role="dialog"`, `aria-modal`). Focus-trapped when open. Closes on Escape, overlay click, or close button. Above `lg`, it's a sticky complementary panel.
- **`inert` attribute:** Applied when sidebar is hidden on mobile to prevent focus leaks.
- **Profile header:**
  - Vertical rectangular portrait (aspect `3/4`), grayscale, `max-w-[17rem]`. Shows `next/image` when `developer.portrait` is set, otherwise a gradient placeholder.
  - Developer title in Barlow Condensed (`font-display text-3xl`), location with `MapPin` icon, below the photo.
  - Contact links as a list: icon + label + arrow. External links open in new tab. Missing `href` renders a disabled placeholder.
- **Developer name:** Displayed in the **main content area** (not the sidebar). Barlow Condensed, `text-[clamp(3.5rem,10vw,9rem)]`, uppercase.
- **Split-text expandable sections:** Rendered via `SplitListSection` using SVG-based text with canvas-measured font sizing.
  - Each section (Skills, Education, Languages, Miscellaneous) is an `<li>` with two halves (`.metade.cima` and `.metade.baixo`) using SVG `<text>` elements.
  - Font size (`--corpo`), cap height (`--cap`), and half height (`--meia`) are measured dynamically via canvas and set as CSS custom properties.
  - **Click/tap:** Toggles section open/closed. Only one section open at a time.
  - **Hover:** Top half (`.cima`) translates up, bottom half (`.baixo`) translates down (CSS transitions, hover-capable devices only).
  - **Open state:** `.tem-aberto` class on the list; `.aberto` class on the item. Fade gradient overlays via `::after` pseudo-elements.
  - **Content panel:** `.descricao` uses `grid-template-rows: 0fr/1fr` for height animation. `.janela` is the overflow container.
  - **Reduced motion:** All transitions disabled; expand/collapse still works.
  - **Keyboard:** Button is focusable, focus-visible outline with accent colour.
- **Section content:**
  - Skills: flex-wrap tags (`.skill-tags` / `.skill-tag`).
  - Education: grid list with qualification, institution, dates.
  - Languages: flex row with name and proficiency.
  - Miscellaneous (hobbies): simple text list.
  - Sections with empty data are not rendered.

### Main Content (Right Panel, White Background)

- **Header:** "Developer portfolio template" label, border-bottom.
- **Intro section:** Developer name (h1), title, intro text with orange left border (`border-[#ff7a1a]`), location.
- **Experience section:** See below.
- **Technology banner:** "Built with Kiro SDD + Next.js" link to `repositoryUrl`.

---

## Experience Section — `experience-section.tsx`

### Section Header
- Numbered label ("02 / Experience"), heading "Work Experience" in display font.
- Description text and Cube/Ring mode toggle (button group with `aria-pressed`).

### Slide Status
- Shows active company name and slide counter (e.g. "01 / 04").
- `aria-live="polite"` for screen reader updates.

### Cube Mode — `experience-cube.tsx`

- Single active card visible at rest, centered.
- **Drag interaction:** Pointer-down starts tracking; movement > 6px activates drag mode. During drag, all cards render in a polygon with CSS 3D transforms (`rotateY` + `translateZ`). On release, snaps to nearest card.
- **Prev/next arrows:** Always visible below the stage.
- **Keyboard:** ArrowLeft/ArrowRight/Home/End when stage is focused (scoped — ignores when focus is on interactive children).
- **Reduced motion:** Drag disabled, navigation via arrows only.
- **Geometry:** `getCubeGeometry()` computes `angleStep = 360/count` and `radius` as the apothem of an N-sided polygon.

### Ring Mode — `experience-ring.tsx`

- GSAP-powered carousel with cards arranged radially in 3D space.
- **Stage:** 680×520px, `perspective: 1600px`. Cards are 320×420px.
- **Radial positioning:** `rotateY(i * -angleStep)` with `transformOrigin: 50% 50% ${radius}px` and `z: -radius`.
- **Active card:** Scaled up (`scaleX: 1.05, scaleY: 1.12`), full brightness. Others dimmed (`brightness(0.45)`).
- **Drag:** Mouse/touch drag rotates the ring via GSAP `.to()`. On release, snaps to nearest card index.
- **Extended slides:** If fewer than 8 slides, the array is repeated cyclically to fill the ring.
- **Click vs drag:** Distinguished by total pointer displacement (`> 6px` = drag).
- **Sync:** External index changes animate the ring to the target rotation via `getNearestRingRotationTarget()`.

### Flip Cards — `experience-parts2.tsx`

- **FlipCard:** Front face (logo, role, company, dates, description teaser, "Flip card" label) and back face (demo section header, full description, video or placeholder, external link or placeholder, return button).
- 180° Y-axis flip via `data-flipped` attribute and CSS `transform: rotateY(180deg)`.
- `backface-visibility: hidden` on both faces.
- Auto-resets flip state when card becomes inactive.
- Focus management: front button gets focus when unflipped, back button when flipped.
- **Reduced motion:** Flip transform disabled; front/back switch via `display: none/block`.

### CTA Card — `experience-parts2.tsx`

- "Hire me for my next job" — not an employment entry, no fabricated dates.
- Accent background (`--accent`). Links to first available contact href.
- Placeholder state when no contact link exists.

### Timeline — `experience-timeline.tsx`

- Horizontal marker-based timeline. Markers only for employment entries (not CTA).
- Active marker scales up and fills with accent colour.
- **Keyboard:** ArrowLeft/ArrowRight/Home/End navigation.
- **3D adaptation:** `.experience-timeline--3d` applies `perspective` and `rotateX` transforms, with per-item `--offset` / `--abs-offset` custom properties for depth positioning.
- Empty state: placeholder text instead of markers.

---

## Responsive Behaviour

- **Desktop (≥1024px):** Two-column grid. Sidebar is sticky. Main content scrolls with snap.
- **Tablet/Mobile (<1024px):** Single column. Sidebar in hamburger drawer. Hamburger button fixed top-right.
- **Small screens (<640px):** Cards use full viewport width minus padding. Timeline scrolls horizontally. Card padding reduced.
- Breakpoints: sm (640px), md (768px), lg (1024px).

---

## Accessibility

- Skip-to-content link.
- Focus trap in mobile drawer.
- `inert` on hidden sidebar to prevent focus leaks.
- `aria-roledescription="carousel"` and `aria-roledescription="slide"` on experience carousels.
- `aria-expanded`, `aria-controls`, `aria-current="step"` on interactive elements.
- `aria-live="polite"` for slide status announcements.
- Visible focus states throughout (outline with offset).
- `prefers-reduced-motion: reduce`: all animations and transitions disabled globally via CSS. Flip cards switch via display toggle. Scroll-snap uses `auto` instead of `smooth`.
- WCAG AA contrast compliance.
