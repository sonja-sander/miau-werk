// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// `site` is intentionally not set: the production domain is not decided yet.
// Canonical URLs and the sitemap are enabled once the real domain is known.
export default defineConfig({
  output: 'static',
  // Fonts are downloaded at build time and served from the site itself (no Google request).
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Raleway',
      cssVariable: '--font-display',
      weights: [300, 400, 500],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Open Sans',
      cssVariable: '--font-text',
      weights: [400, 600],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
  ],
});
