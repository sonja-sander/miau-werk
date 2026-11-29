export interface NumberedItem {
  title: string;
  text: string;
}

/** Home page: planning process. */
export const processSteps: NumberedItem[] = [
  { title: 'Kennenlernen', text: 'Wir sprechen über Ihre Wünsche und Vorstellungen.' },
  { title: 'Gemeinsam planen', text: 'Wir entwickeln ein individuelles Küchenkonzept.' },
  {
    title: 'Details perfektionieren',
    text: 'Materialien, Farben und Ausstattung werden abgestimmt.',
  },
  { title: 'Lieblingsplatz genießen', text: 'Ihre neue Küche wird fachgerecht umgesetzt.' },
];

/** About page: values and way of working. */
export const values: NumberedItem[] = [
  { title: 'Zuhören', text: 'Wir fragen nach, bevor wir planen.' },
  {
    title: 'Ehrlich beraten',
    text: 'Wir empfehlen, was zu Ihnen passt – nicht, was am meisten kostet.',
  },
  { title: 'Sorgfältig planen', text: 'Jeder Zentimeter, jeder Arbeitsweg, jede Steckdose.' },
  {
    title: 'Verlässlich umsetzen',
    text: 'Feste Termine, saubere Montage, sorgfältige Übergabe.',
  },
];
