# Technical Standards

- Next.js App Router with Turbopack, TypeScript strict mode and Tailwind CSS 4.
- GSAP is approved for the ring carousel only.
- Use the repository's installed versions and existing conventions; inspect `package.json` before proposing dependencies.
- Prefer Server Components. Use Client Components only when browser APIs, state or interaction require them.
- Prefer semantic HTML, accessible controls and responsive layouts.
- Reuse existing components and dependencies before creating new ones.
- Maintain the monolithic shell pattern (`portfolio-shell.tsx`) — do not split into many small wrappers without approval.
- Avoid unnecessary dependencies, abstractions and wrapper components.
- Do not change architecture or add packages without explaining why.
- Validate changes with the scripts defined in `package.json`: `type-check`, `lint`, `build`.
- Never claim a test or build passed unless it was executed successfully.
