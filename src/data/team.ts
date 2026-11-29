import type { ImageMetadata } from 'astro';
import kruemelImage from '../assets/images/team-herr-kruemel.jpg';
import miezImage from '../assets/images/team-herr-miez.jpg';
import lunaImage from '../assets/images/team-luna.jpg';

/** The (fictional) studio team from the design. */
export interface TeamMember {
  name: string;
  role: string;
  text: string;
  image: ImageMetadata;
  alt: string;
}

export const team: TeamMember[] = [
  {
    name: 'Herr Miez',
    role: 'Inhaber & Küchenplanung',
    text: 'Plant mit viel Geduld und einem sicheren Blick für Laufwege – am liebsten vom Fensterplatz aus.',
    image: miezImage,
    alt: 'Porträt Herr Miez: graue Britisch-Kurzhaar-Katze mit bernsteinfarbenen Augen auf Grundrissen',
  },
  {
    name: 'Luna',
    role: 'Interior Design & Materialberatung',
    text: 'Hat ein feines Gespür für Stoffe, Farben und Oberflächen. Was sich weich anfühlt, kommt in die engere Wahl.',
    image: lunaImage,
    alt: 'Porträt Luna: schlanke graublaue Katze mit grünen Augen neben einem Marmormuster',
  },
  {
    name: 'Herr Krümel',
    role: 'Qualitätskontrolle',
    text: 'Prüft jede Arbeitsplatte persönlich auf ihren Liegekomfort. Durchgefallen ist bisher keine.',
    image: kruemelImage,
    alt: 'Porträt Herr Krümel: getigerte Katze neben Materialmustern und Plänen',
  },
];
