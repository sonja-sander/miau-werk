import type { ImageMetadata } from 'astro';
import haeckaterImage from '../assets/images/brand-haeckater.jpg';
import miaubiliaImage from '../assets/images/brand-miaubilia.jpg';
import mielzeImage from '../assets/images/brand-mielze.png';
import siamensImage from '../assets/images/kitchen-dark-green-siamese.jpg';

/** Fictional partner brands of the portfolio project. */
export interface Brand {
  name: string;
  category: string;
  group: 'furniture' | 'appliances';
  claim: string;
  description: string;
  focus: string[];
  image: ImageMetadata;
  alt: string;
}

export const brands: Brand[] = [
  {
    name: 'Miaubilia',
    category: 'Küchenmöbel & Design',
    group: 'furniture',
    claim: 'Für jeden Geschmack. Für jedes Zuhause.',
    description:
      'Moderne Küchenkonzepte, die Design, Funktionalität und Wohnlichkeit verbinden. Von minimalistischen Fronten bis zu warmen Naturmaterialien entstehen Küchen, die sich individuell an jeden Lebensstil anpassen.',
    focus: [
      'Individuelle Küchenplanung',
      'Moderne Fronten',
      'Vielseitige Designs',
      'Stauraumlösungen',
    ],
    image: miaubiliaImage,
    alt: 'Sonnige Eichenküche mit geriffelten Fronten, Kochinsel mit Hockern und großem Sprossenfenster',
  },
  {
    name: 'Häckater',
    category: 'Premium-Küchenmöbel',
    group: 'furniture',
    claim: 'Bis ins kleinste Detail durchdacht.',
    description:
      'Anspruchsvolles Küchendesign mit hochwertigen Materialien und präziser Verarbeitung. Klare Linien, elegante Oberflächen und durchdachte Details machen jede Küche zu einem individuellen Lieblingsplatz.',
    focus: ['Premium-Küchen', 'Grifflose Fronten', 'Hochwertige Materialien', 'Zeitloses Design'],
    image: haeckaterImage,
    alt: 'Küche in warmen Rosétönen mit grifflosen Fronten, offenen Holzregalen und Messingarmatur',
  },
  {
    name: 'Mielze',
    category: 'Premium-Küchengeräte',
    group: 'appliances',
    claim: 'Qualität, die begeistert.',
    description:
      'Hochwertige Küchengeräte, die durch langlebige Materialien, intuitive Bedienung und elegantes Design überzeugen. Vom Backofen bis zum Geschirrspüler wird moderne Technik zum selbstverständlichen Teil einer perfekt geplanten Küche.',
    focus: ['Backöfen', 'Kochfelder', 'Geschirrspüler', 'Kühlgeräte'],
    image: mielzeImage,
    alt: 'Detail: Herd und Backofen in einer dunklen Küche',
  },
  {
    name: 'Siamens',
    category: 'Innovative Küchentechnologie',
    group: 'appliances',
    claim: 'Die Zukunft zieht in die Küche ein.',
    description:
      'Intelligente Technologie trifft modernes Küchendesign. Smarte Funktionen, intuitive Bedienkonzepte und innovative Geräte schaffen mehr Komfort im Küchenalltag.',
    focus: [
      'Smarte Backöfen',
      'Induktionskochfelder',
      'Vernetzte Geräte',
      'Innovative Bedienkonzepte',
    ],
    image: siamensImage,
    alt: 'Siamkatze auf der Arbeitsplatte einer dunkelgrünen Küche mit Sprossenfenster und Einbaubackofen',
  },
];
