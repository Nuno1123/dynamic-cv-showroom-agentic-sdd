# Design Direction

- Visual style: monochrome — near-black sidebar (`#050505`), white main content, dark text, grayscale rectangular portrait.
- Use Barlow Condensed (weights 400–700) for display headings. Keep body text in Geist Sans for legibility.
- Monochromatic palette with lime accent (`#d8ff3e`) for CTA card background and select focus indicators.
- Define design tokens as CSS custom properties in `:root`, registered in Tailwind's `@theme inline`.
- Preserve generous spacing, clear typography and scroll-snap section behaviour.
- Respect `prefers-reduced-motion`: all animations and transitions disabled globally via CSS. Flip cards switch via display toggle.
- Ensure keyboard navigation, visible focus states, sufficient contrast (WCAG AA) and accessible labels.
- Desktop: two-column CSS Grid with sticky sidebar and scroll-snap main content.
- Sidebar: grayscale portrait, contact links, SVG-based split-text expandable sections (Skills, Education, Languages, Miscellaneous).
- Main content: developer name (large, uppercase), intro with orange left border, Cube/Ring experience modes with flip cards, CTA card, marker-based timeline, technology banner.
- Mobile: hamburger drawer with focus trap, `inert`, and `aria-modal`.
- Use explicit, intentional placeholders for all missing assets (portraits, logos, videos, URLs) via the `placeholders` object in `cv.json`. Never fabricate real assets.
- GSAP is approved for the ring carousel only. Do not introduce additional animation or design libraries without approval.
