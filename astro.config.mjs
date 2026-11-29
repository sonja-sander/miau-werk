// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

/**
 * Production domain, e.g. SITE_URL=https://www.example.de npm run build.
 * Unset (current state): no canonical URLs, no sitemap, no og:image, robots.txt and
 * meta robots block indexing. Set it only once domain and publication are approved.
 */
const siteUrl = process.env['SITE_URL'] || undefined;

/**
 * Self-hosted fonts from the @fontsource npm packages (SIL Open Font License 1.1):
 * builds need no network access and always use the same files.
 * Latin subset, only the weights used by the design tokens.
 *
 * @param {'raleway' | 'open-sans'} pkg package below @fontsource (also the file prefix)
 * @param {number} weight
 * @returns {{ src: [string]; weight: number; style: 'normal' }}
 */
const fontsource = (pkg, weight) => ({
  src: [`./node_modules/@fontsource/${pkg}/files/${pkg}-latin-${weight}-normal.woff2`],
  weight,
  style: 'normal',
});

export default defineConfig({
  output: 'static',
  build: { inlineStylesheets: 'always' },
  ...(siteUrl && {
    site: siteUrl,
    integrations: [sitemap({ filter: (page) => !/\/404\/?$/.test(page) })],
  }),
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Raleway',
      cssVariable: '--font-display',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          fontsource('raleway', 300),
          fontsource('raleway', 400),
          fontsource('raleway', 500),
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Open Sans',
      cssVariable: '--font-text',
      fallbacks: ['sans-serif'],
      options: { variants: [fontsource('open-sans', 400), fontsource('open-sans', 600)] },
    },
  ],
});
