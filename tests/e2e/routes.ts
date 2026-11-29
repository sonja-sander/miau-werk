/** Content pages with their expected h1 and the header link marked as current. */
export const contentPages = [
  { path: '/', h1: 'Küchen zum Wohlfühlen.', current: '/' },
  { path: '/kuechenausstellung', h1: 'Küchen, die begeistern.', current: '/kuechenausstellung' },
  { path: '/marken', h1: 'Starke Partner. Perfekte Küchen.', current: '/marken' },
  { path: '/ueber-uns', h1: 'Ein Team mit feinem Gespür.', current: '/ueber-uns' },
  { path: '/termin', h1: 'Gemeinsam zur Traumküche.', current: '/termin' },
  { path: '/impressum', h1: 'Impressum.', current: null },
  { path: '/datenschutz', h1: 'Datenschutz.', current: null },
] as const;

/** Viewport widths checked for layout regressions (not CSS breakpoints). */
export const layoutWidths = [320, 375, 390, 430, 768, 834, 1024, 1280, 1440, 1920] as const;
