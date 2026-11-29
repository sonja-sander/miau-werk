/**
 * Customer reviews from the design. They are fictional demo content of the
 * portfolio project and are labelled as such on the page.
 */
export interface Review {
  quote: string;
  author: string;
  details: string;
  rating: number;
}

export const reviews: Review[] = [
  {
    quote:
      'Wir wollten eine helle Küche mit Platz für alle. Jetzt trifft sich hier jeden Abend die ganze Familie.',
    author: 'Familie K.',
    details: 'Heidelberg · Ivory Collection',
    rating: 5,
  },
  {
    quote: 'Die Beratung war ruhig, ehrlich und voller guter Ideen. An jedes Detail wurde gedacht.',
    author: 'Sandra M.',
    details: 'Darmstadt',
    rating: 5,
  },
  {
    quote:
      'Vom ersten Termin bis zur Montage lief alles wie besprochen. Die Fensterbank hat unsere Katze sofort übernommen.',
    author: 'Jonas & Lea B.',
    details: 'Mannheim · Oak Collection',
    rating: 5,
  },
];
