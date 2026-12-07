import { defineConfig, envField } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';

// Static site; only routes with `export const prerender = false` (the chat API) run as a Vercel function.
export default defineConfig({
  integrations: [mdx(), react()],
  adapter: vercel(),
  env: {
    schema: {
      // Read at runtime on the server only; never bundled for the browser. Local dev reads it from .env.
      GEMINI_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  vite: { plugins: [tailwindcss()] },
});
