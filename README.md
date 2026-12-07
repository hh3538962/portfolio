# Muhammad Hassan: portfolio

My personal site: case studies, an About page, and the people whose work shaped how I think.

**Live:** https://portfolio-two-nu-lkuvcz13y5.vercel.app

Astro + MDX + Tailwind, with GSAP scroll animations and one Three.js hero (desktop only).

## Run it

```
npm install
npm run dev        # http://localhost:4321
npm run build      # production build into dist/
```

## Add a new project (no rebuild of the design)

1. Copy `src/content/projects/aden.mdx` to `src/content/projects/my-project.mdx`. The filename becomes the URL: `/work/my-project`.
2. Edit the frontmatter at the top (title, role, period, summary, outcome, tags, metrics) and write the story below it.
3. `order` sets its position. `featured: false` hides it from the home page; `draft: true` hides it everywhere.
4. Images: put them in `public/images/<project>/` and list them under `gallery`.

If a field is wrong, the build stops and tells you which one, so a typo can't break the layout.

## Other things you'll edit

| What | File |
| --- | --- |
| Name, email, links | `src/data/site.ts` |
| Experience list on the home page | `src/data/experience.ts` |
| Influences (Paul Graham, etc.) | `src/data/influences.ts`: add a `note` in your own words |
| CV download button | drop `Muhammad-Hassan-CV.pdf` into `public/`; the button appears on its own |
| About page photos and captions | `src/assets/about/` (images) and `src/pages/about.astro` (chapters) |
| Colours and fonts | `src/styles/global.css` (the `@theme` block) |

## Deploy free on Vercel

1. Push this folder to a new GitHub repo.
2. vercel.com → Add New Project → import the repo → Deploy (Astro is detected automatically).
3. You get `your-project.vercel.app`. A custom domain can be added later in Settings → Domains.
Every push to GitHub redeploys the site in about a minute.
