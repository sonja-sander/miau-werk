// @ts-check
import { defineConfig } from 'astro/config';

// `site` is intentionally not set: the production domain is not decided yet.
// Canonical URLs and the sitemap are enabled once the real domain is known.
export default defineConfig({
  output: 'static',
});
