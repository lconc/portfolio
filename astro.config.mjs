import { defineConfig } from 'astro/config';

// SITE and BASE_PATH are set by the GitHub Pages workflow.
// With a custom domain (or a <username>.github.io repo) BASE_PATH stays "/".
export default defineConfig({
  site: process.env.SITE ?? 'https://example.com',
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'ignore',
});
