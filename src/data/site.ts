/**
 * Site-wide content: brand, navigation, footer and contact details.
 * Texts are taken verbatim from the design export (docs/design/*.dc.html).
 * Contact data are the design's placeholders for a fictional studio.
 */

export interface NavLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: NavLink[];
}

export const site = {
  name: 'MIAU WERK',
  lang: 'de',
  defaultTitle: 'MIAU WERK – Küchenstudio mit Charakter',
  defaultDescription:
    'MIAU WERK – Küchenstudio in Heidelberg. Individuelle Küchenkonzepte, zeitloses Design und Räume, in denen man gerne verweilt.',
  tagline: ['Mit Liebe geplant.', 'Mit Pfoten geprüft.'],
  legalNote: 'MIAU WERK ist ein fiktives Küchenstudio und ein unabhängiges Portfolio-Projekt.',
} as const;

const exhibition: NavLink = { label: 'Küchenausstellung', href: '/kuechenausstellung' };
const tour: NavLink = { label: '360°-Rundgang', href: '/rundgang' };
const brands: NavLink = { label: 'Marken', href: '/marken' };
const about: NavLink = { label: 'Über uns', href: '/ueber-uns' };

/** Desktop header navigation. */
export const mainNav: NavLink[] = [exhibition, brands, about];

/** Mobile menu additionally links the 360° tour (as in the design). */
export const mobileNav: NavLink[] = [exhibition, tour, brands, about];

export const primaryCta: NavLink = { label: 'TERMIN VEREINBAREN', href: '/termin' };

export const footerColumns: FooterColumn[] = [
  { title: 'Entdecken', links: [exhibition, tour, brands] },
  {
    title: 'Studio',
    links: [
      about,
      { label: 'Termin vereinbaren', href: '/termin' },
      { label: 'Impressum', href: '/impressum' },
      { label: 'Datenschutz', href: '/datenschutz' },
    ],
  },
];

export const contact = {
  studio: 'MIAU WERK · Küchenstudio Heidelberg',
  address: 'Musterstraße 12, 69117 Heidelberg (Platzhalter)',
  hours: 'Mo–Fr 10–18 Uhr · Sa nach Vereinbarung',
  phone: '06221 000000 (Platzhalter)',
  email: 'hallo@miau-werk.example',
} as const;

/** Compares paths independent of a trailing slash. */
export function isCurrentPath(currentPath: string, href: string): boolean {
  const normalize = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);
  return normalize(currentPath) === normalize(href);
}
