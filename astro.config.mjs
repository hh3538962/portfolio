import { defineConfig, envField } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Static site; only routes with `export const prerender = false` (the chat API) run as a Vercel function.
export default defineConfig({
  site: 'https://muhammad-hassan-ubaid.vercel.app',
  // Links on the site have no trailing slash (/work/fikr); the sitemap and canonical tags match them
  integrations: [mdx(), react(), sitemap({ serialize: (item) => ({ ...item, url: item.url.replace(/(.)\/$/, '$1') }) })],
  adapter: vercel(),
  env: {
    schema: {
      // Read at runtime on the server only; never bundled for the browser. Local dev reads it from .env.
      GEMINI_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  vite: { plugins: [tailwindcss()] },
});
