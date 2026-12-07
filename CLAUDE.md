# Notes for Claude Code

Personal portfolio of Muhammad Hassan (product management / business analytics student, FAST-NUCES). Astro 5 + MDX content collections, Tailwind v4, GSAP ScrollTrigger, React Three Fiber hero.

- Projects live in `src/content/projects/*.mdx`; schema in `src/content.config.ts`. To add a project, create one MDX file; never hard-code projects in pages.
- Case-study format: Context → What I did → What happened → What I'd do differently. Plain, specific English. No buzzwords ("spearheaded", "leveraged", "passionate"). Never invent numbers; leave an MDX comment `{/* TODO */}` if a fact is missing.
- Design system: paper #FAFAF7, ink #0B0B0C, saffron #E8A33D, lapis #1F3A93; Geist / Geist Mono; Urdu in Gulzar with class `urdu`, `lang="ur" dir="rtl"`, line-height ≥ 2.2. Heritage accents stay subtle: the `jaali` lattice and the 8-point star only.
- Animations: add `data-reveal` for fade-up, `data-scrollfill` for word-by-word fill. Respect `prefers-reduced-motion`.
- The 3D hero (`HeroScene.tsx`) loads on all screen sizes via `Hero3D.tsx`, including phones (a deliberate choice, even though it costs mobile Lighthouse points). The flat SVG poster (`StarPoster.astro`) shows only for reduced motion, Save-Data, no WebGL or low memory.
- Social preview images live in `public/og/`; run `npm run og` after adding a case study or changing a title, and commit the PNGs.
- Don't use photos of public figures (e.g. Paul Graham) — text and links only.
- Run `npm run build` after changes; it must pass.
