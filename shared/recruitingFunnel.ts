/**
 * Recruiting-Funnel Aerzte fuer Meta-Anzeigen (Ersatz fuer den Perspective-Funnel).
 *
 * Eine Seite je Stadt (/karriere/bewerben/<stadt>), kurz und fuer das Handy:
 * Inhalt und Fragen wie der Perspective-Funnel, dann Kontakt. Die Bewerbung geht ueber
 * /api/karriere/kurzbewerbung an `bewerbung-eingang` der App und landet im
 * Bewerber-Board (Personal > Bewerber), mit Stadt und Kampagne in `herkunft`.
 *
 * Reine Logik ohne Nuxt, damit sie mit node:test pruefbar ist.
 */

export interface FunnelStadt {
  slug: string;
  name: string;
  /**
   * Neuer Standort, der noch nicht eroeffnet hat (Muenchen, Saarbruecken; myhb-os#1462):
   * Die Seite spricht dann vom Team, das wir aufbauen, nicht von einer
   * bestehenden Lounge, und nennt bewusst kein Eroeffnungsdatum.
   */
  neu?: boolean;
}

/** Staedte mit Recruiting-Anzeigen in Meta (Ad Sets der Kampagne "Recruiting"). */
export const FUNNEL_STAEDTE: readonly FunnelStadt[] = [
  { slug: "aachen", name: "Aachen" },
  { slug: "duisburg", name: "Duisburg" },
  { slug: "duesseldorf", name: "Düsseldorf" },
  { slug: "koeln", name: "Köln" },
  { slug: "recklinghausen", name: "Recklinghausen" },
  { slug: "kaiserslautern", name: "Kaiserslautern" },
  { slug: "muenchen", name: "München", neu: true },
  { slug: "saarbruecken", name: "Saarbrücken", neu: true },
];

/**
 * Zwei Funnels: Aerzte (/karriere/bewerben/<stadt>) und Kundenberater
 * (/karriere/bewerben/kundenberater/<stadt>, Ersatz fuer den Perspective-Funnel
 * "Kundenberater", myhb-os#1462).
 */
export type FunnelRolle = "arzt" | "kundenberater";

export const rolleAus = (v: unknown): FunnelRolle =>
  v === "kundenberater" ? "kundenberater" : "arzt";

/** Kundenberater werden an allen Lounges gesucht. */
export const KUNDENBERATER_STAEDTE: readonly FunnelStadt[] = [
  { slug: "aachen", name: "Aachen" },
  { slug: "berlin", name: "Berlin" },
  { slug: "duisburg", name: "Duisburg" },
  { slug: "duesseldorf", name: "Düsseldorf" },
  { slug: "kaiserslautern", name: "Kaiserslautern" },
  { slug: "koeln", name: "Köln" },
  { slug: "leipzig", name: "Leipzig" },
  { slug: "moenchengladbach", name: "Mönchengladbach" },
  { slug: "recklinghausen", name: "Recklinghausen" },
];

export const staedteFuer = (rolle: FunnelRolle): readonly FunnelStadt[] =>
  rolle === "kundenberater" ? KUNDENBERATER_STAEDTE : FUNNEL_STAEDTE;

export const stadtAusSlug = (
  slug: string | undefined,
  rolle: FunnelRolle = "arzt",
): FunnelStadt | null =>
  staedteFuer(rolle).find((s) => s.slug === (slug ?? "").toLowerCase()) ?? null;

export interface FunnelFrage {
  id: string;
  frage: string;
  /** Kleiner Hinweis unter der Frage (wie bei Perspective). */
  hinweis?: string;
  optionen: readonly string[];
  /** Mehrfachauswahl: Antwort wird mit MEHRFACH_TRENNER gespeichert. */
  mehrfach?: boolean;
}

export const MEHRFACH_TRENNER = "; ";

/**
 * Die Fragen des Perspective-Funnels "Recruiting - Arzt"
 * (recruiting.myhealthandbeauty.com/docs1, Stand 12.11.2026) woertlich,
 * in derselben Reihenfolge. Die erste steht dort schon auf der Startseite.
 * Neu ist nur die Approbation am Ende: Ohne sie kann das Team nicht
 * einstellen, und genau diese Bewerbungen fuellen heute das Board.
 */
export const FUNNEL_FRAGEN: readonly FunnelFrage[] = [
  {
    id: "situation",
    frage: "Wie würdest du deine aktuelle Situation beschreiben?",
    optionen: ["Ich bin aktiv auf der Suche", "Ich bin offen für neue Angebote"],
  },
  {
    id: "wichtig",
    frage: "Was ist dir wichtig, um in deinem Job richtig aufzublühen?",
    optionen: [
      "Patientenkontakt & Sinnhaftigkeit",
      "Flexibilität & Work-Life-Balance",
      "Innovation & moderne Behandlungen",
      "Professionelles Wachstum",
    ],
  },
  {
    id: "standortwechsel",
    frage: "Käme für dich ein Standortwechsel in Frage?",
    optionen: [
      "Ja, ich bin flexibel",
      "Nein, ich bin an meinen aktuellen Standort gebunden",
    ],
  },
  {
    id: "erfahrung",
    frage: "Wie lange arbeitest du bereits im Bereich ästhetische Medizin?",
    optionen: [
      "Neu im Bereich – keine Erfahrung",
      "1-3 Jahre Erfahrung",
      "3-5 Jahre Erfahrung",
      "Erfahrener Profi (5+ Jahre)",
    ],
  },
  {
    id: "ziele",
    frage: "Was sind deine Ziele in der ästhetischen Medizin?",
    hinweis: "Denke an die nächsten 2 Jahre und wähle, was dir wichtig ist:",
    mehrfach: true,
    optionen: [
      "Berufliche Weiterentwicklung in der ästhetischen Medizin",
      "Fachliche Spezialisierung in neuen Behandlungsmethoden",
      "Innovative Behandlungskonzepte entwickeln",
      "Menschen zu mehr Wohlbefinden und Selbstvertrauen verhelfen",
      "Teamführung und Praxismanagement",
      "Eigene Praxis oder Lounge eröffnen",
    ],
  },
];

/**
 * Fragen fuer Kundenberater. Die Antworten sind woertlich die des
 * Perspective-Funnels "Kundenberater" (so stehen sie in den 8 Bewerbungen
 * im Board), damit alte und neue Bewerbungen vergleichbar bleiben.
 */
export const KUNDENBERATER_FRAGEN: readonly FunnelFrage[] = [
  {
    id: "situation",
    frage: "Wie würdest du deine aktuelle Situation beschreiben?",
    optionen: ["Ich bin aktiv auf der Suche", "Ich bin offen für neue Angebote"],
  },
  {
    id: "wichtig",
    frage: "Was ist dir wichtig, um in deinem Job richtig aufzublühen?",
    optionen: [
      "Kundenkontakt & Sinnhaftigkeit",
      "Flexibilität & faire Vergütung",
      "Innovation & modernes Arbeitsumfeld",
      "Eigenverantwortung",
    ],
  },
  {
    id: "standortwechsel",
    frage: "Könntest du auch in einer anderen Lounge aushelfen?",
    optionen: [
      "Ja, ich bin mobil und kann flexibel eingesetzt werden",
      "Nein, ich bin an meinen aktuellen Standort gebunden",
    ],
  },
  {
    id: "erfahrung",
    frage: "Wie viel Erfahrung hast du in Beratung, Verkauf oder am Empfang?",
    optionen: [
      "Neu im Bereich – keine Erfahrung",
      "1-3 Jahre Erfahrung",
      "3-5 Jahre Erfahrung",
      "Erfahrener Profi (5+ Jahre)",
    ],
  },
];

export const fragenFuer = (rolle: FunnelRolle): readonly FunnelFrage[] =>
  rolle === "kundenberater" ? KUNDENBERATER_FRAGEN : FUNNEL_FRAGEN;

/** Gueltige Antwort auf eine Frage (bei Mehrfachauswahl jede Teilantwort). */
export function antwortGueltig(f: FunnelFrage, antwort: string | undefined): boolean {
  if (!antwort) return false;
  if (!f.mehrfach) return f.optionen.includes(antwort);
  const teile = antwort.split(MEHRFACH_TRENNER);
  return teile.length > 0 && teile.every((t) => f.optionen.includes(t));
}

/**
 * Antworten, die das Recruiting sofort sehen soll: keine Approbation.
 * Die Frage ist seit 10.12.2026 raus (Funnel wie Perspective, fairer A/B-Test);
 * die Auswertung bleibt fuer aeltere Antworten.
 */
export const ohneApprobation = (antworten: Record<string, string>): boolean =>
  antworten.approbation === "Nein, noch nicht";

const TRACKING = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "utm_id",
  "fbclid",
  // A/B-Weiche (shared/recruitingAb.ts): Arm "eigen" landet so im Board.
  "ab",
] as const;

const kurz = (v: unknown, max: number): string =>
  String(v ?? "").trim().slice(0, max);

/** Nur bekannte Tracking-Parameter aus der Query, jeweils gekuerzt. */
export function trackingAusQuery(
  query: Record<string, unknown>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of TRACKING) {
    const roh = Array.isArray(query[k]) ? (query[k] as unknown[])[0] : query[k];
    const w = kurz(roh, 300);
    if (w) out[k] = w;
  }
  return out;
}

export interface KurzbewerbungEingabe {
  vorname: string;
  nachname: string;
  email: string;
  telefon: string;
  wohnort?: string;
  stadt: FunnelStadt;
  antworten: Record<string, string>;
  tracking: Record<string, string>;
  rolle?: FunnelRolle;
}

/** Eingabe -> Body im "eigenen Format" von bewerbung-eingang (myhb-os). */
export function kurzbewerbungFuerApp(e: KurzbewerbungEingabe) {
  const rolle = e.rolle ?? "arzt";
  const arzt = rolle === "arzt";
  const antworten = fragenFuer(rolle)
    .filter((f) => antwortGueltig(f, e.antworten[f.id]))
    .map((f) => ({ frage: f.frage, antwort: e.antworten[f.id]! }));
  return {
    vorname: kurz(e.vorname, 120),
    nachname: kurz(e.nachname, 120),
    email: kurz(e.email, 254).toLowerCase(),
    telefon: kurz(e.telefon, 40),
    wohnort: kurz(e.wohnort, 120) || null,
    stelle: arzt ? "Arzt (m/w/d)" : "Kundenberater (m/w/d)",
    standort: e.stadt.name,
    ausbildungsstand: arzt ? (e.antworten.approbation ?? null) : null,
    nachricht: arzt && ohneApprobation(e.antworten)
      ? "Hinweis aus dem Funnel: noch keine Approbation."
      : null,
    quelle: "funnel",
    datenschutz: true,
    antworten,
    herkunft: {
      formular: arzt ? `funnel-${e.stadt.slug}` : `funnel-kundenberater-${e.stadt.slug}`,
      stadt: e.stadt.name,
      ...e.tracking,
    },
  };
}

/** Felder, an denen das Formular einen Fehler zeigen kann. */
export type KurzbewerbungFeld =
  | "antworten"
  | "vorname"
  | "nachname"
  | "email"
  | "telefon"
  | "datenschutz";

interface KurzbewerbungPruefEingabe {
  vorname: string;
  nachname: string;
  email: string;
  telefon: string;
  antworten: Record<string, string>;
  datenschutz: boolean;
}

/** Erste Frage ohne gueltige Antwort (Index in fragenFuer), sonst -1. */
export function ersteOffeneFrage(
  antworten: Record<string, string>,
  rolle: FunnelRolle = "arzt",
): number {
  return fragenFuer(rolle).findIndex((f) => !antwortGueltig(f, antworten[f.id]));
}

/**
 * Alle Fehler auf einmal, je Feld eine Meldung. Das Formular zeigt sie am
 * Feld; eine Sammelmeldung ueber fuenf Feldern liegt am Handy ausserhalb des
 * Bildschirms, wenn unten auf "Absenden" getippt wird.
 */
export function fehlerKurzbewerbung(
  e: KurzbewerbungPruefEingabe,
  rolle: FunnelRolle = "arzt",
): Partial<Record<KurzbewerbungFeld, string>> {
  const fehler: Partial<Record<KurzbewerbungFeld, string>> = {};
  if (ersteOffeneFrage(e.antworten, rolle) !== -1) {
    fehler.antworten = "Eine Antwort fehlt noch. Bitte beantworte alle Fragen.";
  }
  if (!e.vorname.trim()) fehler.vorname = "Bitte trag deinen Vornamen ein.";
  if (!e.nachname.trim()) fehler.nachname = "Bitte trag deinen Nachnamen ein.";
  if (!/^\S+@\S+\.\S+$/.test(e.email.trim())) {
    fehler.email = "Die E-Mail-Adresse sieht unvollständig aus.";
  }
  if (e.telefon.replace(/\D/g, "").length < 6) {
    fehler.telefon = "Bitte gib eine Telefonnummer an, unter der wir dich zurückrufen können.";
  }
  if (!e.datenschutz) {
    fehler.datenschutz = "Bitte setz noch den Haken bei der Datenschutzerklärung.";
  }
  return fehler;
}

const FEHLER_REIHENFOLGE: readonly KurzbewerbungFeld[] = [
  "antworten",
  "vorname",
  "nachname",
  "email",
  "telefon",
  "datenschutz",
];

/** Pruefung fuer die Route. Gibt die erste Fehlermeldung zurueck. */
export function pruefeKurzbewerbung(
  e: KurzbewerbungPruefEingabe,
  rolle: FunnelRolle = "arzt",
): string | null {
  const fehler = fehlerKurzbewerbung(e, rolle);
  for (const feld of FEHLER_REIHENFOLGE) {
    if (fehler[feld]) return fehler[feld]!;
  }
  return null;
}
