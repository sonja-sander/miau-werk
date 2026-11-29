/**
 * 360° showroom configuration: one equirectangular panorama (Sage collection),
 * the start view and the material hotspots. Angles are in degrees;
 * yaw 0 is the centre of the panorama image, positive yaw turns right,
 * positive pitch looks up. Hotspot positions were calibrated in the viewer.
 */
import panoramaPreview from '../assets/panoramas/sage-kitchen.jpg';

export interface ViewAngle {
  yaw: number;
  pitch: number;
}

export interface Hotspot extends ViewAngle {
  id: string;
  /** Short label next to the marker. */
  label: string;
  /** Eyebrow in the detail dialog. */
  category: string;
  /** Material name (dialog heading). */
  material: string;
  description: string;
  specs: { term: string; value: string }[];
}

export interface TourCollection {
  id: 'sage' | 'ivory' | 'oak';
  label: string;
  name: string;
  available: boolean;
}

export const panorama = {
  /**
   * Equirectangular panorama variants in public/panoramas/ (same projection and
   * composition; generated with scripts/generate-panoramas.mjs from the unchanged
   * 7096 × 3548 original). src/scripts/panorama-source.ts picks one per visit.
   */
  sources: {
    /** 1024 × 512, ~37 KB: Save-Data, 2G and small GPU texture limits. */
    preview: '/panoramas/kueche-photosphere-1024.webp',
    /** 4096 × 2048, ~0.6 MB: default for phones, tablets and most screens. */
    standard: '/panoramas/kueche-photosphere-4096.webp',
    /** 7096 × 3548, ~1.7 MB: original for large desktop viewports with capable GPUs. */
    high: '/panoramas/kueche-photosphere.webp',
  },
  /**
   * Optimised still of the same scene (4096 × 2048 JPEG from the design export) for
   * the loading, error and no-JavaScript states; astro:assets cannot process files in public/.
   */
  preview: panoramaPreview,
  collection: 'sage',
  start: { yaw: -62, pitch: -10, zoom: 25 },
  /**
   * Visible vertical range in degrees (Photo Sphere Viewer VisibleRangePlugin). The AI
   * generated panorama shows swirl artefacts at the zenith and nadir; the view's top and
   * bottom edges stay inside this range at every zoom level. Horizontal rotation is free.
   */
  verticalRange: [-60, 70],
} as const;

export const hotspots: Hotspot[] = [
  {
    id: 'fronten',
    label: 'Fronten · Lack salbeigrün',
    category: 'Fronten',
    material: 'Lack salbeigrün, matt',
    description:
      'Seidenmatte Lackfronten in gedecktem Salbeigrün, teils geriffelt. Die Oberfläche ist fingerabdruckarm und lässt sich mit einem feuchten Tuch reinigen.',
    specs: [
      { term: 'Oberfläche', value: 'Lack, seidenmatt' },
      { term: 'Farbton', value: 'Salbeigrün' },
      { term: 'Griffe', value: 'Messing' },
    ],
    yaw: -78,
    pitch: 2,
  },
  {
    id: 'kochinsel',
    label: 'Kochinsel · Marmor',
    category: 'Arbeitsplatte',
    material: 'Marmor, weiß geädert',
    description:
      'Die Kochinsel ist rundum mit hellem, grau geädertem Marmor verkleidet. Die Kanten laufen auf Gehrung, sodass die Maserung über die Ecken weiterläuft.',
    specs: [
      { term: 'Material', value: 'Marmor' },
      { term: 'Ausführung', value: 'Gehrung, Seiten verkleidet' },
      { term: 'Pflege', value: 'Imprägniert' },
    ],
    // Upper part of the marble side: stays clear of the bottom controls on phones.
    yaw: -50,
    pitch: -24,
  },
  {
    id: 'leuchten',
    label: 'Pendelleuchten · Messing',
    category: 'Akzente',
    material: 'Messing gebürstet',
    description:
      'Pendelleuchten aus gebürstetem Messing setzen warme Akzente über der Insel und greifen die Griffe und Armaturen auf.',
    specs: [
      { term: 'Material', value: 'Messing gebürstet' },
      { term: 'Licht', value: 'Warmweiß, dimmbar' },
    ],
    yaw: -52,
    pitch: 14,
  },
  {
    id: 'esstisch',
    label: 'Esstisch · Eiche',
    category: 'Essplatz',
    material: 'Eiche natur, geölt',
    description:
      'Der ovale Esstisch aus geölter Eiche verbindet Küche und Wohnbereich. Die geölte Oberfläche lässt sich bei Bedarf partiell nachbehandeln.',
    specs: [
      { term: 'Holz', value: 'Eiche natur' },
      { term: 'Oberfläche', value: 'Geölt' },
    ],
    yaw: 64,
    pitch: -31,
  },
];

export const tourCollections: TourCollection[] = [
  { id: 'sage', label: 'Sage', name: 'Sage Collection', available: true },
  { id: 'ivory', label: 'Ivory', name: 'Ivory Collection', available: false },
  { id: 'oak', label: 'Oak', name: 'Oak Collection', available: false },
];
