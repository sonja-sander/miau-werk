import type { ImageMetadata } from 'astro';
import ivoryImage from '../assets/images/collection-ivory.png';
import oakImage from '../assets/images/collection-oak.jpg';
import sageImage from '../assets/images/collection-sage.jpg';

export interface Spec {
  term: string;
  value: string;
}

export interface Collection {
  id: 'sage' | 'ivory' | 'oak';
  label: string;
  name: string;
  style: string;
  description: string;
  specs: Spec[];
  image: ImageMetadata;
  /** Alt text in the home page cards. */
  cardAlt: string;
  /** Alt text on the exhibition page. */
  alt: string;
  /** Whether a 360° panorama exists for this collection. */
  hasTour: boolean;
}

export const collections: Collection[] = [
  {
    id: 'sage',
    label: 'Kollektion 01',
    name: 'Sage Collection',
    style: 'Natürlich & elegant',
    description:
      'Gedecktes Salbeigrün, kühler Marmor und warme Messingakzente – eine Küche, die Ruhe ausstrahlt und trotzdem Charakter zeigt.',
    specs: [
      { term: 'Fronten', value: 'Lack salbeigrün, matt' },
      { term: 'Arbeitsplatte', value: 'Marmor' },
      { term: 'Akzente', value: 'Messing' },
    ],
    image: sageImage,
    cardAlt: 'Sage Collection: salbeigrüne Küche mit Marmorinsel und schlafender Katze',
    alt: 'Sage Collection: salbeigrüne Küche mit Marmorinsel, Messingleuchten und schlafender Katze',
    hasTour: true,
  },
  {
    id: 'ivory',
    label: 'Kollektion 02',
    name: 'Ivory Collection',
    style: 'Zeitlos & minimalistisch',
    description:
      'Klare Linien, helle Fronten und viel Licht. Die Ivory Collection lässt dem Raum den Vortritt und wird zum ruhigen Mittelpunkt des Zuhauses.',
    specs: [
      { term: 'Fronten', value: 'Lack elfenbein' },
      { term: 'Arbeitsplatte', value: 'Keramik' },
      { term: 'Akzente', value: 'Eiche natur' },
    ],
    image: ivoryImage,
    cardAlt: 'Ivory Collection: helle Küche im Altbau mit Fensterbank',
    alt: 'Ivory Collection: helle Küche im Altbau mit Kochinsel und Fensterbank',
    hasTour: false,
  },
  {
    id: 'oak',
    label: 'Kollektion 03',
    name: 'Oak Collection',
    style: 'Warm & modern',
    description:
      'Geriffelte Eichenfronten, Naturstein und offene Regale – eine Küche zum Ankommen, die mit jedem Jahr schöner wird.',
    specs: [
      { term: 'Fronten', value: 'Eiche natur, geölt' },
      { term: 'Arbeitsplatte', value: 'Naturstein' },
      { term: 'Akzente', value: 'Messing gebürstet' },
    ],
    image: oakImage,
    cardAlt:
      'Oak Collection: helle Eichenküche mit Travertin-Rückwand und roter Katze neben einem Hausmodell am Fenster',
    alt: 'Oak Collection: helle Eichenküche mit Travertin-Rückwand und roter Katze am Fenster',
    hasTour: false,
  },
];
