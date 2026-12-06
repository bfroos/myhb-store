/**
 * Uebersicht "Fuer Aerzte: vier Wege zu MY HEALTH & BEAUTY" (myhb-app/myhb-os#3250, E32).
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
  knopf: string;
  ziel: string;
};

export const AERZTE_WEGE: Weg[] = [
  {
    id: "einsteigen",
    titel: "Einsteigen und lernen",
    fuerWen: "Für Ärzte in der Facharztweiterbildung, die mit der Ästhetik anfangen.",
    text: "In drei Jahren lernst du an unseren Standorten alle Behandlungen, mit Online-Vorbereitung, Hersteller-Schulungen und erfahrenen Kollegen an deiner Seite.",
    knopf: "Zum Ausbildungsweg",
    ziel: "/karriere/aerzte",
  },
  {
    id: "erfahren",
    titel: "Mit Erfahrung bei uns arbeiten",
    fuerWen: "Für Ärzte, die schon in der Ästhetik behandeln.",
    text: "Fest angestellt, in Voll- oder Teilzeit, an einem unserer Standorte. Du behandelst, unsere Kundenberater und unsere Software erledigen den Rest.",
    knopf: "Zur Stellenanzeige",
    ziel: "/karriere/jobs/arzt-aerztin-mwd",
  },
  {
    id: "partnerpraxis",
    titel: "Deine eigene Praxis als Partner",
    fuerWen: "Für Ärzte, die selbstständig sein wollen.",
    text: "Du eröffnest deine Privatpraxis unter der Marke MY HEALTH & BEAUTY. Website, Software, Einkauf und Telefonassistenz kommen fertig von uns.",
    knopf: "Zum Partnerprogramm",
    ziel: "/partnerpraxis",
  },
  {
    id: "software",
    titel: "Software und Material für deine Praxis",
    fuerWen: "Für Ärzte mit eigener Praxis und eigenem Namen.",
    text: "Du nutzt unsere Software für Buchung, Kundenakte, Kasse und Lager und bestellst dein Material über uns. Deine Praxis behält ihren Namen.",
    knopf: "Interesse melden",
    ziel: "/partnerpraxis#bewerbung",
  },
];

export const AERZTE_WEGE_SEO = {
  title: "Für Ärzte: Arbeiten, Partnerpraxis oder Software | MY HEALTH & BEAUTY",
  description:
    "Vier Wege für Ärzte zu MY HEALTH & BEAUTY: Einstieg mit Ausbildung, Anstellung mit Erfahrung, eigene Partnerpraxis oder Software und Material für deine Praxis.",
};
