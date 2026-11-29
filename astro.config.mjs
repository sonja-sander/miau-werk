// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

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

// `site` is intentionally not set: the production domain is not decided yet.
// Canonical URLs and the sitemap are enabled once the real domain is known.
export default defineConfig({
  output: 'static',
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
