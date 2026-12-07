import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// One project = one .mdx file in src/content/projects/. The build fails if
// the frontmatter is wrong, so a typo never breaks the design.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    kicker: z.string(),
    // Optional small line at the very top of the case page (e.g. a disclaimer)
    note: z.string().optional(),
    role: z.string(),
    org: z.string(),
    period: z.string(),
    summary: z.string(),
    outcome: z.string(),
    metrics: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
    tags: z.array(z.string()).default([]),
    order: z.number(),
    featured: z.boolean().default(true),
    draft: z.boolean().default(false),
    // Anchor id of an interactive demo inside the case study: adds the card badge and the "Jump to" chip
    demo: z.string().optional(),
    links: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
    gallery: z.array(z.object({ src: z.string(), alt: z.string() })).default([]),
  }),
});

export const collections = { projects };
