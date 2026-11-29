export interface FaqItem {
  question: string;
  answer: string;
}

/** Appointment page: questions before the consultation. */
export const faq: FaqItem[] = [
  {
    question: 'Wie lange dauert ein Beratungsgespräch?',
    answer:
      'Planen Sie etwa 90 Minuten ein. So bleibt Zeit, Ihre Wünsche kennenzulernen und erste Ideen direkt in der Ausstellung anzusehen.',
  },
  {
    question: 'Was sollte ich mitbringen?',
    answer:
      'Hilfreich sind ein Grundriss oder Maße des Raums, Fotos der Anschlüsse (Wasser, Strom, Fenster) und alles, was Sie inspiriert – Bilder, Muster, Notizen.',
  },
  {
    question: 'Kann die Beratung bei mir zu Hause stattfinden?',
    answer:
      'Ja. Schreiben Sie das einfach in Ihre Nachricht. Wir sehen uns den Raum dann direkt vor Ort an.',
  },
  {
    question: 'Was kostet die Beratung?',
    answer:
      'Das erste Beratungsgespräch in unserer Ausstellung ist kostenlos und unverbindlich. Für ein Aufmaß bei Ihnen zu Hause berechnen wir eine kleine Pauschale, die wir bei einer Auftragserteilung vollständig anrechnen.',
  },
];
