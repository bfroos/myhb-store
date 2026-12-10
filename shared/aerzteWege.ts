/**
 * Uebersicht "Fuer Aerzte: drei Wege zu MY HEALTH & BEAUTY" (myhb-app/myhb-os#3250, E32).
 *
 * ENTWURF: Die Seite /fuer-aerzte ist noindex, nicht in der Sitemap und nirgends
 * verlinkt, bis Benjamin die Texte freigibt. Herleitung und offene Punkte:
 * docs/aerzte-angebote-uebersicht.md in myhb-os.
 *
 * Regeln: keine Preise oder Gebuehren, kein "Franchise", "Aerzte" nie gegendert.
 */
export const AERZTE_WEGE_PATH = "/fuer-aerzte";

export type Weg = {
  id: string;
  titel: string;
  fuerWen: string;
  text: string;
  knoepfe: { text: string; ziel: string }[];
};

// Drei Wege laut Benjamin (07.12.2026): angestellt, eigene Praxis unter der Marke,
// Software und Einkauf. Einsteiger und Erfahrene sind zwei Knoepfe von Weg 1.
export const AERZTE_WEGE: Weg[] = [
  {
    id: "arbeiten",
    titel: "Bei uns arbeiten",
    fuerWen: "Für Ärzte, die fest angestellt behandeln wollen, als Einsteiger oder mit Erfahrung.",
    text: "Fängst du in der Facharztweiterbildung mit der Ästhetik an, lernst du in drei Jahren an unseren Standorten alle Behandlungen, mit Hersteller-Schulungen und erfahrenen Kollegen an deiner Seite. Behandelst du schon, arbeitest du in Voll- oder Teilzeit an einem unserer Standorte. Du behandelst, unsere Kundenberater und unsere Software erledigen den Rest.",
    knoepfe: [
      { text: "Zum Ausbildungsweg", ziel: "/karriere/aerzte" },
      { text: "Zur Stellenanzeige", ziel: "/karriere/jobs/arzt-aerztin-mwd" },
    ],
  },
  {
    id: "partnerpraxis",
    titel: "Deine eigene Praxis als Partner",
    fuerWen: "Für Ärzte, die selbstständig sein wollen.",
    text: "Du eröffnest deine Privatpraxis unter der Marke MY HEALTH & BEAUTY. Website, Software, Einkauf und Telefonassistenz kommen fertig von uns.",
    knoepfe: [{ text: "Zum Partnerprogramm", ziel: "/partnerpraxis" }],
  },
  {
    id: "software",
    titel: "Software und Einkauf für deine Praxis",
    fuerWen: "Für Ärzte mit eigener Praxis und eigenem Namen.",
    text: "Du nutzt unsere Software für Buchung, Kundenakte, Kasse und Lager und kaufst dein Material zu unseren Konditionen ein. Deine Praxis behält ihren Namen.",
    knoepfe: [{ text: "Interesse melden", ziel: "/partnerpraxis#bewerbung" }],
  },
];

export const AERZTE_WEGE_SEO = {
  title: "Für Ärzte: Arbeiten, Partnerpraxis oder Software | MY HEALTH & BEAUTY",
  description:
    "Drei Wege für Ärzte zu MY HEALTH & BEAUTY: bei uns arbeiten, eigene Partnerpraxis oder Software und Einkauf für deine Praxis.",
};
