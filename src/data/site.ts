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

/**
 * Header navigation, identical on desktop and in the mobile menu.
 * The 360° tour is reached through the exhibition page, its CTAs and the footer.
 */
export const mainNav: NavLink[] = [exhibition, brands, about];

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

/** Address and opening hours as lines (appointment page) and as one-line strings. */
const street = 'Musterstraße 12';
const city = '69117 Heidelberg (Platzhalter)';
const weekdays = 'Mo–Fr 10–18 Uhr';
const saturday = 'Sa nach Vereinbarung';

export const contact = {
  studio: 'MIAU WERK · Küchenstudio Heidelberg',
  street,
  city,
  address: `${street}, ${city}`,
  weekdays,
  saturday,
  hours: `${weekdays} · ${saturday}`,
  phone: '06221 000000 (Platzhalter)',
  email: 'hallo@miau-werk.example',
} as const;

/** Compares paths independent of a trailing slash. */
export function isCurrentPath(currentPath: string, href: string): boolean {
  const normalize = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);
  return normalize(currentPath) === normalize(href);
}
