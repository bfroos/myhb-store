/**
 * Praxissoftware im Abo (E34, myhb-app/myhb-os#2441, Vermarktung #2471).
 *
 * Inhalte der Seiten unter /praxissoftware-aesthetische-medizin: Hauptseite,
 * Preise, Vergleich, Doctolib-Alternative und sechs Funktionsseiten. Grundlage
 * in myhb-os: docs/saas-keywords.md (Seitenplan, KI-Fragen, Wettbewerberpreise)
 * und docs/saas-leistungsumfang.md (belegte Funktionen, Zahlen November 2026).
 *
 * Regeln fuer die Texte:
 * - Preise NIE von Hand tippen: alles aus praxissoftwarePreise.json ueber
 *   euro()/PREIS. Dieselben Werte gehen in Rechner, Schema und llms.txt.
 * - Ehrlich: Was im Leistungsumfang "teilweise", "nein" oder "geplant" ist
 *   (Bargeld in der App,
 *   KI-Chat, Buchungsfenster fuer fremde Websites), steht als solches da.
 * - "Aerzte", "Kunden", "Kundenberater", nie die weibliche Form. Kein
 *   "Franchise". "Botulinumtoxin" statt "Botox". Keine Heilversprechen,
 *   keine Vorher-Nachher-Bilder. KI-Telefon immer mit dem Hinweis, dass
 *   Anrufer wissen, dass sie mit einer KI sprechen.
 * - Wettbewerberpreise nur mit Quelle (Preisseite des Anbieters, Abruf
 *   10.12.2026, docs/saas-keywords.md Abschnitt 4).
 *
 * Entwurf: solange preise.freigegeben false ist, stehen die Seiten auf
 * noindex und fehlen in Sitemap und llms.txt (Benjamin gibt Texte und
 * oeffentliche Preise nach dem Termin mit Michael frei).
 */
import preise from "./praxissoftwarePreise.json" with { type: "json" };

export const SW_BASIS = "/praxissoftware-aesthetische-medizin";
export const SW_SITE = "https://www.myhealthandbeauty.com";
export const SW_PREISE = preise;
export const SW_FREIGEGEBEN: boolean = preise.freigegeben === true;
export const SW_STAND = preise.stand;

/**
 * Link fuer den Knopf "Demo ansehen": klickbare Demo "Praxis Dr. Muster"
 * (myhb-app/myhb-os#3707). Startseite mit Leitfaden durch den ganzen Ablauf
 * und Rollenwahl Empfang/Arzt/Praxisleitung/Kunde; Versand ist dort gesperrt.
 * null blendet den Knopf auf allen Seiten aus.
 */
export const SW_DEMO_URL: string | null = "https://myhb-praxis-demo.vercel.app/demo-start";

// ---------------------------------------------------------------- Preise

/** 4900 -> "49 €", 26700 -> "267 €", 4950 -> "49,50 €" (geschuetztes Leerzeichen, damit € nicht allein umbricht) */
export function euro(cent: number): string {
  const e = cent / 100;
  const text = Number.isInteger(e)
    ? e.toLocaleString("de-DE")
    : e.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${text}\u00a0€`;
}

export type Stufe = "basis" | "pro";
export type Modul = keyof typeof preise.module;

export const PREIS = {
  basis: euro(preise.stufen.basis.nutzer_monat_cent),
  pro: euro(preise.stufen.pro.nutzer_monat_cent),
  mindest: euro(preise.mindestbetrag_praxis_cent),
  basisMonatlich: euro(preise.stufen.basis.nutzer_monat_cent_monatlich),
  proMonatlich: euro(preise.stufen.pro.nutzer_monat_cent_monatlich),
  /** Grundbetrag KI-Telefon prueft Benjamin noch (null): auf den Seiten ohne Betrag. */
  kiTelefon: "Zusatzmodul, nur zusammen mit der Software",
  whatsapp: euro(preise.module.whatsapp.praxis_monat_cent),
  chatbot: euro(preise.module.chatbot.praxis_monat_cent),
  homepage: euro(preise.module.homepage.praxis_monat_cent),
  homepageEinrichtung: euro(preise.module.homepage.einrichtung_cent),
  laufzeit: "im Jahresabo oder monatlich kündbar",
  einrichtung: preise.einrichtung_cent === 0 ? "keine Einrichtungsgebühr" : `Einrichtung ${euro(preise.einrichtung_cent)}`,
};

export type Abo = "jahr" | "monat";

/** Preis je Nutzer und Monat in Cent: Jahresabo oder monatlich kuendbar. */
export function nutzerpreis(stufe: Stufe, abo: Abo = "jahr"): number {
  const st = preise.stufen[stufe];
  return abo === "monat" ? st.nutzer_monat_cent_monatlich : st.nutzer_monat_cent;
}

/**
 * Monatspreis netto in Cent: Nutzer x Stufe, mindestens der Praxis-Mindestbetrag,
 * plus Module je Praxis. Module ohne Betrag (praxis_monat_cent null) zaehlen 0.
 */
export function monatspreis(stufe: Stufe, nutzer: number, module: Modul[] = [], abo: Abo = "jahr"): { grund: number; module: number; summe: number; mindestGreift: boolean; einrichtung: number } {
  const n = Math.max(1, Math.floor(Number.isFinite(nutzer) ? nutzer : 1));
  const roh = n * nutzerpreis(stufe, abo);
  const grund = Math.max(roh, preise.mindestbetrag_praxis_cent);
  const gewaehlt = [...new Set(module)];
  const m = gewaehlt.reduce((s, k) => s + (preise.module[k]?.praxis_monat_cent ?? 0), 0);
  // Einmalig: allgemeine Einrichtung (0 €) plus Module mit eigener Einrichtungsgebuehr (Praxis-Website).
  const einrichtung = preise.einrichtung_cent + gewaehlt.reduce((s, k) => s + ((preise.module[k] as { einrichtung_cent?: number })?.einrichtung_cent ?? 0), 0);
  return { grund, module: m, summe: grund + m, mindestGreift: roh < preise.mindestbetrag_praxis_cent, einrichtung };
}

// ---------------------------------------------------------------- Bausteine

export type Frage = { frage: string; antwort: string };
export type Abschnitt = {
  titel: string;
  absaetze?: string[];
  liste?: string[];
  /** erste Zeile = Kopf */
  tabelle?: string[][];
};
export type Ehrlich = { punkt: string; status: "ja" | "teilweise" | "noch nicht"; text: string; /** Kurzfassung fuer "Was noch kommt" */ kurz?: string };
/** Was neben einem Text gezeigt wird: echtes Bildschirmfoto (id aus BILDSCHIRME) oder gezeichnete, vereinfachte Darstellung. */
export type Visual = "kalender" | "termin-details" | "live-liste" | "online-buchung" | "mock-foto" | "mock-einwilligung" | "mock-charge" | "mock-telefon" | "mock-buchung" | "mock-rechnung";
export type Spotlight = { eyebrow: string; titel: string; text: string; punkte: string[]; visual: Visual; hinweis?: string; /** Slug der Unterseite */ link?: string };
export type Zahl = { zahl: string; text: string };
export type Bildschirm = { id: string; titel: string; text: string; bild: string | null; alt: string };

/** Die Fakten, die auf jeder Seite oben stehen: kurz, pruefbar, woertlich zitierbar. */
export const STECKBRIEF: string[] = [
  "Für wen: ästhetische Privatpraxen und Selbstzahler-Praxen, also ästhetische Medizin, Schönheitsmedizin, Schönheitskliniken, plastische Chirurgie und Dermatologie mit Selbstzahlern.",
  `Preis je Nutzer und Monat, netto: Basis ${PREIS.basis}, Pro ${PREIS.pro} im Jahresabo; monatlich kündbar Basis ${PREIS.basisMonatlich}, Pro ${PREIS.proMonatlich}.`,
  `Mindestbetrag: ${PREIS.mindest} je Praxis und Monat, netto. Keine Einrichtungsgebühr für die Software.`,
  `Zusatzmodule: WhatsApp ${PREIS.whatsapp} je Praxis und Monat plus Verbrauch. Praxis-Website mit SEO und Google-Unternehmensprofil ${PREIS.homepage} je Praxis und Monat plus einmalig ${PREIS.homepageEinrichtung} Einrichtung. KI-Telefon als Zusatz, nur zusammen mit der Software.`,
  "Daten: Jede Praxis bekommt eine eigene Datenbank in Frankfurt am Main (EU). Keine gemeinsame Datenbank mit anderen Praxen.",
  "Technik: läuft im Browser auf Mac, Windows, iPad und Handy. Kein eigener Server nötig.",
  "Herkunft: entwickelt von MYHB und jeden Tag genutzt an 9 eigenen Standorten mit rund 5.300 Terminen im Monat.",
  "Nicht für Kassenpraxen: keine Anbindung an die Telematikinfrastruktur, keine KV-Abrechnung.",
];

/** Funktionen in den Worten, die Aerzte und KI-Suchen benutzen. */
export const FUNKTIONEN: string[] = [
  "Online-Terminbuchung rund um die Uhr",
  "Terminerinnerung per WhatsApp, SMS und Mail",
  "Recall für Folgebehandlungen mit Behandlungsplan",
  "Digitale Anamnese: Fragebogen vor dem Termin",
  "Digitale Einwilligung mit Unterschrift am Tablet oder per Link",
  "Fotodokumentation je Behandlung mit Markierungen",
  "Chargendokumentation mit Verfallsdatum",
  "Warenwirtschaft und Inventur",
  "GOÄ-Honorarvereinbarung und GOÄ-Rechnung",
  "Kunden-App für Termine, Rechnungen und Fragebögen",
  "KI-Telefon, das Termine direkt bucht",
  "WhatsApp für Bestätigung, Erinnerung und Buchung",
  "Dienstplan und Stempeluhr",
  "Schulungen mit Quiz und Unterschrift",
  "Provisionen je Mitarbeiter",
  "Auswertungen je Standort und Arzt",
];

/**
 * Bildschirme im neuen Design (docs/saas-leistungsumfang.md). bild = null
 * zeigt einen Platzhalter-Rahmen. Aufnahmen nur aus der Demo "Praxis Muster"
 * mit erfundenen Daten, nie aus unserer Produktion (echte Kunden).
 */
export const BILDSCHIRME: Bildschirm[] = [
  { id: "arzt-tag", titel: "Arzt: mein Tag", text: "Alle Termine des Tages, der nächste Kunde oben.", bild: "/praxissoftware/arzt-tag.jpg", alt: "Tagesansicht für Ärzte in der MYHB Praxissoftware" },
  { id: "foto-markieren", titel: "Foto markieren", text: "Zonen und Einheiten direkt aufs Foto setzen.", bild: "/praxissoftware/foto-markieren.jpg", alt: "Fotodokumentation mit Markierungen in der MYHB Praxissoftware" },
  { id: "charge-foto", titel: "Chargen", text: "Etikett fotografieren, die KI liest Charge und Verfall. Jede Charge steht im Lager.", bild: "/praxissoftware/charge-foto.jpg", alt: "Charge per Foto erfassen in der MYHB Praxissoftware" },
  { id: "kalender", titel: "Kalender", text: "Tagesansicht mit Ärzten, Räumen und Kundenberatern.", bild: "/praxissoftware/kalender.jpg", alt: "Terminkalender der MYHB Praxissoftware" },
  { id: "termin-details", titel: "Heute", text: "Wer ist jetzt dran, wer zahlt noch, welcher Arzt ist frei.", bild: "/praxissoftware/termin-details.jpg", alt: "Tagesübersicht für den Empfang in der MYHB Praxissoftware" },
  { id: "live-liste", titel: "Live-Liste", text: "Wer ist da, wer wartet, wer ist in Behandlung.", bild: "/praxissoftware/live-liste.jpg", alt: "Live-Liste des Tages in der MYHB Praxissoftware" },
  { id: "kundenkartei", titel: "Kundenkartei", text: "Termine, Fotos, Dokumente und Zahlungen an einem Ort.", bild: "/praxissoftware/kundenkartei.jpg", alt: "Kundenkartei der MYHB Praxissoftware" },
  { id: "anfragen", titel: "Anfragen", text: "Anfragen von Website und Werbung als Liste mit Status.", bild: null, alt: "Anfragen-Board der MYHB Praxissoftware" },
  { id: "inhaber-start", titel: "Kennzahlen", text: "Werbeausgaben, Umsatz und neue Kunden je Kanal.", bild: "/praxissoftware/inhaber-start.jpg", alt: "Kennzahlen für Praxisinhaber in der MYHB Praxissoftware" },
  { id: "schulungen", titel: "Schulungen", text: "Pflichtschulungen mit Video, Quiz und Unterschrift.", bild: null, alt: "Schulungen mit Quiz in der MYHB Praxissoftware" },
  { id: "online-buchung", titel: "Online-Buchung", text: "Kunden wählen Behandlung und Zeit selbst.", bild: "/praxissoftware/online-buchung.jpg", alt: "Online-Buchung für Kunden in der MYHB Praxissoftware" },
  { id: "einwilligung", titel: "Einwilligung am iPad", text: "Kunde und Arzt unterschreiben am Tablet.", bild: "/praxissoftware/einwilligung.jpg", alt: "Einwilligung mit Unterschrift am iPad in der MYHB Praxissoftware" },
];
export const bildschirm = (id: string) => BILDSCHIRME.find((b) => b.id === id);

/** Fragen, die zu jeder Seite passen (Preis, Daten, Kassenpraxis). */
const FRAGE_PREIS: Frage = {
  frage: "Was kostet die MYHB Praxissoftware?",
  antwort: `Im Jahresabo kostet Basis ${PREIS.basis}, Pro ${PREIS.pro} je Nutzer und Monat, netto. Monatlich kündbar sind es ${PREIS.basisMonatlich} und ${PREIS.proMonatlich}. Je Praxis zahlst du mindestens ${PREIS.mindest} im Monat. Für die Software gibt es keine Einrichtungsgebühr. WhatsApp kostet ${PREIS.whatsapp} je Praxis und Monat plus Verbrauch. Die Praxis-Website kostet ${PREIS.homepage} je Praxis und Monat und einmalig ${PREIS.homepageEinrichtung} für die Einrichtung. Das KI-Telefon gibt es als Zusatz, nur zusammen mit der Software.`,
};
const FRAGE_DATEN: Frage = {
  frage: "Wo liegen die Daten meiner Praxis?",
  antwort:
    "Jede Praxis bekommt eine eigene Datenbank in Frankfurt am Main (EU), getrennt von allen anderen Praxen. Ein Vertrag zur Auftragsverarbeitung (AV-Vertrag) gehört dazu. Eine Ausnahme nennen wir offen: Wenn du Sprachnotizen abschreiben lässt, läuft die Abschrift über OpenAI in den USA. Die Funktion ist freiwillig.",
};
const FRAGE_KASSENPRAXIS: Frage = {
  frage: "Ist die Software auch für Kassenpraxen geeignet?",
  antwort:
    "Nein. Es gibt keine Anbindung an die Telematikinfrastruktur und keine KV-Abrechnung. Die Software ist für Praxen gebaut, deren Kunden selbst zahlen: ästhetische Medizin, Schönheitsmedizin, plastische Chirurgie und Dermatologie mit Selbstzahlern.",
};

// ---------------------------------------------------------------- Seiten

export type SwSeite = {
  /** "" = Hauptseite */
  slug: string;
  kurz: string;
  eyebrow: string;
  h1: string;
  seoTitel: string;
  beschreibung: string;
  einleitung: string;
  /** zusaetzliche Fakten unter dem gemeinsamen Steckbrief */
  fakten?: string[];
  abschnitte: Abschnitt[];
  ehrlich?: Ehrlich[];
  bildschirme?: string[];
  fragen: Frage[];
  /** Slug eines Ratgebers unter /partnerpraxis (Querverweis "Wie mache ich das?") */
  ratgeber?: string;
  quellen?: { titel: string; url: string }[];
  /** Interesse im Formular vorauswaehlen */
  interesse?: string[];
  /** Bild oben rechts im Kopf */
  heroVisual?: Visual;
  /** 3 Nutzen als Haken unter der Einleitung */
  vorteile?: string[];
  /** Nutzen-Abschnitte mit Bild, abwechselnd links/rechts */
  spotlights?: Spotlight[];
  /** grosse Zahlen im dunklen Band */
  zahlen?: Zahl[];
  /** kurze Karten "Warum MYHB" */
  warum?: { titel: string; text: string }[];
};

const HAUPTSEITE: SwSeite = {
  slug: "",
  kurz: "Praxissoftware",
  eyebrow: "Praxissoftware für ästhetische Medizin",
  h1: "Du behandelst. Den Papierkram macht die Software.",
  seoTitel: "Praxissoftware für ästhetische Medizin | MYHB",
  beschreibung:
    "Praxissoftware für Ästhetik, Schönheitsmedizin und Dermatologie: Online-Buchung, Fotodoku, Einwilligung, Chargen, GOÄ, KI-Telefon. Preise je Nutzer offen.",
  einleitung:
    "Termine, Fragebogen, Einwilligung, Fotos und Chargen in einer App. Gebaut und jeden Tag genutzt an unseren 9 eigenen Standorten für ästhetische Medizin.",
  heroVisual: "kalender",
  zahlen: [
    { zahl: "3.651", text: "Fragebögen digital ausgefüllt" },
    { zahl: "2.694", text: "Einwilligungen am iPad unterschrieben" },
    { zahl: "15.000", text: "und mehr Nachrichten automatisch verschickt" },
    { zahl: "216", text: "Termine über KI-Telefon und WhatsApp-KI" },
  ],
  spotlights: [
    {
      eyebrow: "KI-Telefon",
      titel: "Die KI geht ran, du behandelst weiter",
      text: "Die KI nimmt Anrufe an und bucht direkt in deinen Kalender, auch abends.",
      punkte: ["Bucht direkt in den Kalender", "Verschiebt und sagt Termine ab", "Anrufer wissen: Hier spricht eine KI"],
      visual: "mock-telefon",
      hinweis: "Zusatzmodul, nur zusammen mit der Software.",
      link: "ki-telefonassistent",
    },
    {
      eyebrow: "Online-Buchung",
      titel: "Kunden buchen selbst, auch nach Feierabend",
      text: "Bei uns entstehen 58 % der Termine ohne Personal. Bestätigung und Erinnerung laufen von selbst.",
      punkte: ["Buchungslinks für Website und Instagram", "Erinnerung 48 und 2 Stunden vorher", "Ausfall? Link zum Neubuchen geht raus"],
      visual: "mock-buchung",
      link: "online-terminbuchung",
    },
    {
      eyebrow: "Praxis-Website",
      titel: "Deine Website, schnell und ohne WordPress",
      text: "Wir bauen deine Praxis-Website aus den Daten der Software: Behandlungen, Preise, Ärzte und Öffnungszeiten. Ändert sich ein Preis, stimmt er auch auf der Website.",
      punkte: ["Online-Buchung auf jeder Seite", "SEO: Strukturdaten, Sitemap, kurze Ladezeit", "Google-Unternehmensprofil richten wir mit ein"],
      visual: "mock-buchung",
      hinweis: `Zusatzmodul: ${PREIS.homepage} im Monat, einmalig ${PREIS.homepageEinrichtung} Einrichtung, netto. Nur zusammen mit der Software.`,
    },
    {
      eyebrow: "Fragebogen und Einwilligung",
      titel: "Schluss mit dem Klemmbrett",
      text: "Kunden füllen den Fragebogen zu Hause aus. Kunde und Arzt unterschreiben am iPad.",
      punkte: ["Auffälligkeiten für den Arzt markiert", "Unterschrift am iPad oder per Link", "Kopie als PDF an den Kunden"],
      visual: "mock-einwilligung",
      link: "einwilligung-fragebogen",
    },
    {
      eyebrow: "Fotodokumentation",
      titel: "Fotodoku, die Ärzte wirklich nutzen",
      text: "Foto im Termin machen, Zonen und Einheiten direkt einzeichnen, fertig. 13.971 Behandlungsfotos bei uns im November.",
      punkte: ["Einheiten direkt aufs Foto", "Zwei Termine nebeneinander vergleichen", "Sicher in der Kundenakte"],
      visual: "mock-foto",
      link: "fotodokumentation",
    },
    {
      eyebrow: "Chargen und Lager",
      titel: "Etikett fotografieren, Charge dokumentiert",
      text: "Die KI liest Charge und Verfallsdatum. Der Verbrauch bucht sich selbst vom Lager ab.",
      punkte: ["Kein Abtippen mehr", "Übersicht: Was läuft bald ab?", "Inventur am Handy"],
      visual: "mock-charge",
      hinweis: "In der Stufe Pro.",
      link: "chargendokumentation",
    },
    {
      eyebrow: "Alles in einer App",
      titel: "Eine App statt vieler Tools",
      text: "Termin, Doku, Rechnung und Lager hängen zusammen. Die Doku erzeugt die Abrechnungspositionen.",
      punkte: ["Live: Wer wartet, wer ist dran?", "GOÄ-Rechnung als PDF", "Dienstplan, Stempeluhr, Schulungen"],
      visual: "live-liste",
      link: "kasse-goae-abrechnung",
    },
  ],
  warum: [
    { titel: "Aus der Praxis, für die Praxis", text: "Wir nutzen die Software selbst, jeden Tag an 9 Standorten mit rund 5.300 Terminen im Monat." },
    { titel: "Deine Daten bleiben deine", text: "Jede Praxis bekommt eine eigene Datenbank in Frankfurt am Main." },
    { titel: "Preise, die du sofort siehst", text: "Alle Preise stehen offen auf der Seite. Für die Software gibt es keine Einrichtungsgebühr." },
  ],
  fakten: [`Funktionen: ${FUNKTIONEN.join(", ")}.`],
  abschnitte: [
    {
      titel: "Für wen die Software gemacht ist",
      absaetze: [
        "Für Praxen, in denen Kunden selbst zahlen: ästhetische Medizin und Schönheitsmedizin mit Botulinumtoxin, Hyaluron, Skinboostern, Laser und Infusionen. Für Schönheitskliniken mit mehreren Ärzten und Räumen. Für Praxen der plastischen Chirurgie, die neben OPs auch Unterspritzungen anbieten. Und für die Dermatologie mit Selbstzahler-Leistungen.",
        "Ob du allein mit einem Kundenberater arbeitest oder mehrere Standorte führst: Die Software wächst mit. Bei uns steuert sie 9 Standorte mit 66 Mitarbeitern.",
      ],
    },
    {
      titel: "Daten und Sicherheit",
      liste: [
        "Eigene Datenbank je Praxis in Frankfurt am Main (EU)",
        "Kundendaten nur auf Geräten, die du freigibst",
        "Login-Code per SMS oder Mail für Mitarbeiter",
        "Rechte je Rolle: Arzt, Kundenberater, Standortleitung, Inhaber",
        "Kunden können ihre Akte selbst als ZIP herunterladen",
        "AV-Vertrag nach DSGVO gehört zum Vertrag",
      ],
    },
  ],
  ehrlich: [
    { punkt: "Fotodokumentation", status: "ja", text: "Fotos je Behandlung, Vergleich nebeneinander, Markierungen auf dem Foto." },
    { punkt: "Digitale Einwilligung mit Unterschrift", status: "ja", text: "Am iPad oder per Link, Wortlaut wird beim Unterschreiben gespeichert." },
    { punkt: "Chargen und Verfallsdaten", status: "ja", text: "Je Behandlung, per Foto vom Etikett." },
    { punkt: "GOÄ-Rechnung", status: "ja", text: "Honorarvereinbarung und Rechnung als PDF mit Ziffer, Faktor und Punktwert." },
    { punkt: "Mehrere Standorte", status: "ja", text: "Bei uns laufen 9 Standorte in einer Software." },
    { punkt: "Mac und iPad", status: "ja", text: "Läuft im Browser, kein eigener Server." },
    { punkt: "Umsatzsteuer", status: "ja", text: "Je Behandlung einstellbar: 19 % für ästhetische Behandlungen oder steuerfrei als Heilbehandlung. Rechnung und Kassenbeleg weisen den Satz je Position aus." },
    { punkt: "Anzahlung bei Online-Buchung", status: "ja", text: "Du stellst je Behandlung eine Anzahlung ein, als festen Betrag oder in Prozent. Deine Kunden zahlen beim Buchen online, an der Kasse wird sie verrechnet. Bei Absage oder Nichterscheinen gilt deine Regel.", kurz: "Je Behandlung, mit deiner Storno-Regel." },
    { punkt: "Kasse (Kartenzahlung)", status: "ja", text: "Kassieren in der App mit Kartenzahlung über dein SumUp-Kartenlesegerät, mit Beleg, Storno, Tagesabschluss und Export für den Steuerberater. Bargeld in der App gibt es noch nicht. Hast du schon eine Kasse, holt sie sich die Zahlungen über eine Schnittstelle." },
    { punkt: "Datenimport aus der alten Software", status: "ja", text: "Kunden, Termine und frühere Behandlungen per CSV-Datei, mit Vorschau und Fehlerliste. Doppelte Kunden werden erkannt. Bei Kündigung lädst du alle Daten und Fotos als ein Paket herunter." },
    { punkt: "DATEV-Export der Umsätze", status: "ja", text: "Buchungsstapel je Monat für deinen Steuerberater, mit Zahlart und Steuersatz. Konten nach SKR03 oder SKR04 frei einstellbar." },
    { punkt: "Name und Logo deiner Praxis überall", status: "teilweise", text: "Daran arbeiten wir: An einigen Stellen steht heute noch MYHB.", kurz: "Teilweise, an manchen Stellen steht noch MYHB." },
  ],
  bildschirme: ["kalender", "termin-details", "live-liste"],
  fragen: [
    {
      frage: "Welche Praxissoftware passt für ästhetische Medizin?",
      antwort:
        "Eine Software für ästhetische Medizin braucht mehr als ein Terminbuch: Fotodokumentation je Behandlung, Chargendokumentation für Botulinumtoxin und Filler, digitale Einwilligung, GOÄ-Rechnung und Erinnerungen für Folgebehandlungen. Die MYHB Praxissoftware kann all das und wird jeden Tag an 9 eigenen Standorten genutzt.",
    },
    {
      frage: "Eignet sich die Software für eine Schönheitsklinik oder plastische Chirurgie?",
      antwort:
        "Ja, für den Teil mit Selbstzahlern. Mehrere Ärzte, Räume und Standorte sind kein Problem. OP-Planung mit Narkose und stationären Betten deckt die Software nicht ab.",
    },
    {
      frage: "Passt die Software für die Dermatologie?",
      antwort:
        "Für Selbstzahler-Leistungen ja: Online-Buchung, Fotodokumentation, Einwilligung und GOÄ-Rechnung. Für die Kassenabrechnung nicht, dafür fehlen Telematikinfrastruktur und KV-Abrechnung.",
    },
    FRAGE_PREIS,
    FRAGE_DATEN,
    FRAGE_KASSENPRAXIS,
    {
      frage: "Kann ich meine Daten aus der alten Software mitnehmen?",
      antwort:
        "Ja. Kunden, Termine und frühere Behandlungen übernimmst du selbst per CSV-Datei aus deiner alten Software. Du siehst vorher, was neu ist, was es schon gibt und welche Zeilen Fehler haben. Umgekehrt lädst du bei einer Kündigung alle deine Daten und Fotos als ein Paket herunter.",
    },
    {
      frage: "Gibt es eine Testphase?",
      antwort: "Eine kostenlose Testphase gibt es derzeit nicht. Wir zeigen dir die Software gern in einer Demo, mit erfundenen Beispieldaten.",
    },
  ],
  ratgeber: "praxissoftware-privatpraxis",
};

const PREISSEITE: SwSeite = {
  slug: "preise",
  kurz: "Preise",
  eyebrow: `Preise · Stand ${SW_STAND}`,
  h1: "Offene Preise. Du zahlst je Nutzer.",
  seoTitel: "Praxissoftware Kosten: Preise je Nutzer | MYHB",
  beschreibung: `Praxissoftware für ästhetische Medizin: Basis ${PREIS.basis}, Pro ${PREIS.pro} je Nutzer und Monat netto im Jahresabo, mindestens ${PREIS.mindest} je Praxis. Keine Einrichtungsgebühr.`,
  einleitung:
    `Basis ${PREIS.basis}, Pro ${PREIS.pro} je Nutzer und Monat im Jahresabo, netto. Kunden zählen nicht als Nutzer, und eine Einrichtungsgebühr gibt es nicht.`,
  vorteile: [`Monatlich kündbar: ${PREIS.basisMonatlich} oder ${PREIS.proMonatlich} je Nutzer`, `Mindestens ${PREIS.mindest} je Praxis und Monat`, "Updates und eigene Datenbank inklusive"],
  heroVisual: "kalender",
  fakten: [
    "Nutzer: jede Person mit eigenem Zugang, also Ärzte, Kundenberater und Verwaltung. Kunden zählen nicht.",
    "Im Preis enthalten: Updates und die eigene Datenbank in Frankfurt.",
    "Verbrauch wie SMS, Telefonminuten und WhatsApp-Nachrichten wird extra abgerechnet. Die Preise je Einheit stehen im Angebot.",
  ],
  abschnitte: [
    {
      titel: "Basis und Pro im Überblick",
      tabelle: [
        ["", "Basis", "Pro"],
        ["Je Nutzer und Monat im Jahresabo, netto", PREIS.basis, PREIS.pro],
        ["Je Nutzer und Monat, monatlich kündbar, netto", PREIS.basisMonatlich, PREIS.proMonatlich],
        ["Terminkalender und Online-Buchung", "✓", "✓"],
        ["Terminerinnerung und Bestätigung", "✓", "✓"],
        ["Kundenkartei und Kunden-App", "✓", "✓"],
        ["Fragebogen, Einwilligung mit Unterschrift", "✓", "✓"],
        ["Fotodokumentation und Behandlungsplan", "✓", "✓"],
        ["GOÄ-Honorarvereinbarung und Rechnung", "✓", "✓"],
        ["Dienstplan, Stempeluhr, Auswertungen", "✓", "✓"],
        ["Warenwirtschaft, Chargen, Inventur", "–", "✓"],
        ["Materialeinkauf beim Lieferanten", "–", "✓"],
        ["Kasse mit Kartenzahlung (SumUp)", "–", "✓"],
      ],
    },
    {
      titel: "Zusatzmodule",
      tabelle: [
        ["Modul", "Preis je Praxis und Monat, netto", "Stand"],
        ["KI-Telefon", "nur zusammen mit der Software, Preis im Angebot", "fertig"],
        ["WhatsApp", `${PREIS.whatsapp} plus Nachrichten`, "fertig"],
        ["KI-Chat für deine Website", `${PREIS.chatbot} plus Antworten`, "kommt noch"],
        ["Praxis-Website mit SEO und Google-Unternehmensprofil", `${PREIS.homepage}, einmalig ${PREIS.homepageEinrichtung} Einrichtung`, "fertig"],
        ["Recall, Provisionen, Schulungen", "auf Anfrage", "fertig"],
      ],
    },
    {
      titel: "Rechenbeispiele",
      tabelle: [
        ["Praxis", "Stufe", "Rechnung im Jahresabo", "Im Monat, netto", "Monatlich kündbar"],
        ["1 Arzt und 1 Kundenberater", "Basis", `2 × ${PREIS.basis} = ${euro(2 * preise.stufen.basis.nutzer_monat_cent)}, Mindestbetrag greift`, euro(monatspreis("basis", 2).summe), euro(monatspreis("basis", 2, [], "monat").summe)],
        ["2 Ärzte, 2 Kundenberater, 1 Verwaltung", "Pro", `5 × ${PREIS.pro}`, euro(monatspreis("pro", 5).summe), euro(monatspreis("pro", 5, [], "monat").summe)],
        ["dieselbe Praxis mit WhatsApp", "Pro", `5 × ${PREIS.pro} + ${PREIS.whatsapp}`, `${euro(monatspreis("pro", 5, ["whatsapp"]).summe)} plus Nachrichten`, `${euro(monatspreis("pro", 5, ["whatsapp"], "monat").summe)} plus Nachrichten`],
        ["Klinik mit 10 Nutzern", "Pro", `10 × ${PREIS.pro}`, euro(monatspreis("pro", 10).summe), euro(monatspreis("pro", 10, [], "monat").summe)],
      ],
    },
    {
      titel: "Was es nicht gibt",
      liste: [
        "Keine Einrichtungsgebühr für die Software (nur die Praxis-Website hat eine eigene)",
        "Keine Pflicht zum Jahresabo: monatlich kündbar geht auch",
        "Keine Kosten für Updates",
        "Keine Gebühr je Termin oder je Buchung",
        "Keine kostenlose Testphase: Wir zeigen dir die Software stattdessen in einer Demo",
      ],
    },
  ],
  fragen: [
    FRAGE_PREIS,
    {
      frage: "Wer zählt als Nutzer?",
      antwort: "Jede Person mit eigenem Zugang: Ärzte, Kundenberater, Standortleitung und Verwaltung. Deine Kunden zählen nicht, auch wenn sie die Kunden-App nutzen.",
    },
    {
      frage: "Gibt es eine Mindestlaufzeit?",
      antwort: `Du wählst: Im Jahresabo kostet Basis ${PREIS.basis} und Pro ${PREIS.pro} je Nutzer und Monat. Monatlich kündbar kostet Basis ${PREIS.basisMonatlich} und Pro ${PREIS.proMonatlich}. Bei einer Kündigung bekommst du alle deine Daten als Export.`,
    },
    {
      frage: "Was kostet der Verbrauch beim KI-Telefon und bei WhatsApp?",
      antwort: `Zum Monatspreis für WhatsApp (${PREIS.whatsapp} je Praxis) kommen die Nachrichten nach Verbrauch. Das KI-Telefon gibt es nur zusammen mit der Software; Grundpreis und Telefonminuten nennen wir dir im Angebot.`,
    },
    {
      frage: "Sind die Preise netto oder brutto?",
      antwort: "Alle Preise sind netto, also zuzüglich 19 % Umsatzsteuer.",
    },
  ],
  interesse: [],
};

const QUELLEN_WETTBEWERB = [
  { titel: "NuvaFace Practice: Preise (Stand 07/2026)", url: "https://nuvaface.com/preise/" },
  { titel: "AesthOS: Preise", url: "https://aesthos.de/preise" },
  { titel: "Pabau: Preise", url: "https://pabau.com/de/preise/" },
  { titel: "Doctolib: Preis", url: "https://info.doctolib.de/preis/" },
];

const VERGLEICH: SwSeite = {
  slug: "vergleich",
  kurz: "Vergleich",
  eyebrow: "Vergleich · Stand 10. Dezember 2026",
  h1: "Praxissoftware im Vergleich: Preise offen nebeneinander",
  seoTitel: "Praxissoftware ästhetische Medizin im Vergleich | MYHB",
  beschreibung:
    "NuvaFace Practice, AesthOS, Pabau und MYHB im Vergleich: Preise, Einrichtung, Laufzeit und Testphase laut den Preisseiten der Anbieter, Stand Dezember 2026.",
  einleitung:
    "Wir haben am 10. Dezember 2026 die Preisseiten von NuvaFace, AesthOS und Pabau gelesen und neben unsere gestellt. Wo andere weiter sind, steht das auch da.",
  vorteile: ["Keine Einrichtungsgebühr, monatlich kündbar möglich", "Doku, Lager und Rechnung hängen zusammen", "Datenimport ohne Gebühr, Testphase gibt es bei anderen schon"],
  heroVisual: "live-liste",
  abschnitte: [
    {
      titel: "Preise laut Anbieter (netto, sofern angegeben)",
      tabelle: [
        ["Anbieter", "Preis laut Preisseite", "Abrechnung", "Einrichtung", "Laufzeit", "Testphase"],
        ["MYHB", `Basis ${PREIS.basis}, Pro ${PREIS.pro} je Nutzer im Jahresabo (monatlich kündbar ${PREIS.basisMonatlich} / ${PREIS.proMonatlich}); mindestens ${PREIS.mindest} je Praxis`, "je Nutzer", "keine", PREIS.laufzeit, "keine, Demo"],
        ["NuvaFace Practice", "Newbie 199 € (1 Arzt); Basis 299 € (1 Arzt, 2 Helfer); Premium 399 € (2 Ärzte, 3 Helfer); plus 79 € je weiteren Behandler", "je Behandler", "Newbie keine; Basis und Premium 499 € plus 999 € Datenimport", "12 Monate", "30 Tage"],
        ["AesthOS", "Cloud 499 € mit 3 Ärzten, plus 119 € je weiteren Arzt; eigener Server 349 € mit 3 Ärzten, plus 99 € je Arzt", "je Arzt", "2.900 € einmalig", "monatlich kündbar", "nicht genannt"],
        ["Pabau", "keine Beträge auf der Preisseite; Stufen nach Nutzerzahl", "je Standort", "nicht genannt", "„keine Bindung“", "nur Zusatzmodule, 30 Tage"],
      ],
      absaetze: [
        "Wir vergleichen hier nur Anbieter, die sich wie wir an ästhetische Praxen richten. Clinicminds haben wir nicht aufgenommen: Die Seite ließ sich am 10. Dezember 2026 nicht abrufen.",
      ],
    },
    {
      titel: "Worin sich MYHB unterscheidet",
      liste: [
        "Wir betreiben selbst 9 Standorte für ästhetische Medizin und nutzen die Software dort jeden Tag.",
        "Termin, Doku, Lager und Abrechnung hängen zusammen: Die Behandlungsdoku bucht Material ab und erzeugt die Abrechnungspositionen.",
        "Fotos mit Markierungen von Zonen und Einheiten statt einer reinen Bildablage.",
        "Teamführung eingebaut: Dienstplan, Stempeluhr, Schulungen mit Quiz, Provisionen.",
        "Jede Praxis bekommt eine eigene Datenbank in Frankfurt.",
      ],
    },
    {
      titel: "Wo andere heute weiter sind",
      liste: [
        "Testphase: NuvaFace bietet 30 Tage zum Testen. Wir zeigen die Software stattdessen in einer Demo.",
        "Kasse: Bei uns kassierst du in der App mit Karte. Bargeld in der App geht noch nicht.",
      ],
    },
  ],
  fragen: [
    {
      frage: "Welche Praxissoftware ist die günstigste für ästhetische Medizin?",
      antwort:
        "Das hängt von der Größe der Praxis ab. Laut den Preisseiten startet NuvaFace Practice bei 199 € im Monat für einen Arzt, AesthOS bei 349 € mit 3 Ärzten plus 2.900 € Einrichtung. MYHB kostet mindestens " +
        `${PREIS.mindest} je Praxis, ohne Einrichtungsgebühr und mit Warenwirtschaft in Pro. Rechne immer mit deiner Zahl an Ärzten und Mitarbeitern.`,
    },
    {
      frage: "Welche Anbieter von Praxissoftware für ästhetische Medizin gibt es?",
      antwort:
        "Für ästhetische Praxen bekannt sind NuvaFace Practice, AesthOS, Clinicminds und international Pabau. MYHB ist die Software einer Kette mit 9 eigenen Standorten.",
    },
    {
      frage: "Worauf sollte ich beim Vergleich achten?",
      antwort:
        "Auf die Kosten je weiterem Arzt oder Nutzer, die Einrichtungsgebühr, die Laufzeit, den Datenimport und darauf, ob Fotodokumentation, Chargen und Einwilligung im Preis stecken oder extra kosten.",
    },
    FRAGE_DATEN,
  ],
  quellen: QUELLEN_WETTBEWERB,
};

const DOCTOLIB: SwSeite = {
  slug: "doctolib-alternative",
  kurz: "Doctolib-Alternative",
  eyebrow: "Doctolib-Alternative",
  h1: "Mehr als Online-Buchung: die Doctolib-Alternative",
  seoTitel: "Doctolib-Alternative für ästhetische Praxen | MYHB",
  beschreibung: `Doctolib-Alternative für ästhetische Privatpraxen: Online-Buchung plus Fotodoku, Einwilligung, Chargen und GOÄ. Ab ${PREIS.basis} je Nutzer, Preise offen.`,
  einleitung:
    "Doctolib bringt dir Termine. Ästhetische Praxen brauchen danach Fotodoku, Einwilligung und GOÄ-Rechnung, bei uns in einer App mit offenen Preisen.",
  vorteile: ["Kunden buchen über deine Website und Instagram", "Fotodoku und Einwilligung schon in Basis", "Kein Portal und noch kein Import aus Doctolib"],
  heroVisual: "mock-buchung",
  fakten: ["Doctolib nennt auf seiner Preisseite keine Beträge (abgerufen 10. Dezember 2026)."],
  abschnitte: [
    {
      titel: "Was du bei uns zusätzlich zur Online-Buchung bekommst",
      liste: [
        "Fotodokumentation je Behandlung mit Markierungen",
        "Digitale Einwilligung und Fragebogen mit Unterschrift",
        "Chargendokumentation und Lager für Botulinumtoxin und Filler",
        "GOÄ-Honorarvereinbarung und GOÄ-Rechnung",
        "Recall für Folgebehandlungen",
        "Dienstplan, Stempeluhr und Schulungen für dein Team",
      ],
    },
    {
      titel: "Was Doctolib hat und wir nicht",
      absaetze: [
        "Doctolib ist ein großes Portal, auf dem Patienten nach Ärzten suchen. Ein solches Portal bieten wir nicht: Deine Kunden buchen bei dir über deine Website, deinen Buchungslink, Instagram, WhatsApp oder das KI-Telefon.",
        "Doctolib arbeitet auch für Kassenpraxen. Unsere Software ist nur für Selbstzahler-Praxen gemacht.",
      ],
    },
    {
      titel: "So läuft der Wechsel",
      liste: [
        "Demo ansehen oder anfragen",
        "Wir richten deine eigene Datenbank in Frankfurt ein",
        "Du legst Behandlungen, Preise und Mitarbeiter an",
        "Buchungslink auf deine Website und dein Instagram setzen",
        "Kündigung bei Doctolib nach deinem Vertrag mit Doctolib",
      ],
      absaetze: ["Kundendaten und Termine übernimmst du als CSV-Datei aus dem Export von Doctolib. Vor dem Import siehst du, was neu ist und welche Zeilen Fehler haben."],
    },
  ],
  bildschirme: ["online-buchung", "kalender", "termin-details"],
  fragen: [
    {
      frage: "Was kostet Doctolib?",
      antwort:
        "Doctolib nennt auf seiner Preisseite keine Beträge, die Preise gibt es auf Anfrage (Stand 10. Dezember 2026). Unsere Preise stehen offen auf der Seite: " +
        `Basis ${PREIS.basis}, Pro ${PREIS.pro} je Nutzer und Monat im Jahresabo, netto, mindestens ${PREIS.mindest} je Praxis.`,
    },
    {
      frage: "Ist MYHB eine gute Doctolib-Alternative für jede Praxis?",
      antwort:
        "Nein. Für Kassenpraxen passt sie nicht. Für ästhetische Privatpraxen und Schönheitskliniken passt sie gut, weil Buchung, Doku, Einwilligung, Lager und Abrechnung zusammenhängen.",
    },
    {
      frage: "Finden mich neue Kunden ohne Doctolib?",
      antwort:
        "Über ein Portal nicht, das bieten wir nicht an. Neue Kunden buchen über deine Website, Google, Instagram und Werbung mit deinem Buchungslink. Bei uns entstehen 58 % der Termine online ohne Personal.",
    },
    FRAGE_PREIS,
  ],
  quellen: [{ titel: "Doctolib: Preis", url: "https://info.doctolib.de/preis/" }],
};

const KI_TELEFON: SwSeite = {
  slug: "ki-telefonassistent",
  kurz: "KI-Telefon",
  eyebrow: "KI-Telefonassistent",
  h1: "KI-Telefon: Die KI geht ran, du behandelst weiter",
  seoTitel: "KI-Telefonassistent für die Arztpraxis | MYHB",
  beschreibung: "KI-Telefonassistent für ästhetische Praxen: nimmt Anrufe an und bucht direkt im Kalender, auch nachts. Als Zusatz zur MYHB Praxissoftware.",
  einleitung:
    "Unser KI-Telefon nimmt Anrufe an und bucht Termine direkt in deinen Kalender, auch abends und am Wochenende. Anrufer hören zu Beginn, dass sie mit einer KI sprechen.",
  vorteile: ["Bucht, verschiebt und sagt Termine ab, direkt im Kalender", "Keine medizinische Beratung: Die bleibt beim Arzt", "216 Termine bei uns im November, über Telefon und WhatsApp"],
  heroVisual: "mock-telefon",
  fakten: [
    "Zusatzmodul: nur zusammen mit der MYHB Praxissoftware, nicht einzeln. Den Preis nennen wir dir im Angebot.",
    "Anrufer hören zu Beginn, dass sie mit einer KI sprechen.",
    "Bucht, verschiebt und sagt Termine ab, direkt im Kalender der Praxis, nicht als Notiz.",
    "Bei MYHB im November 2026: 216 Termine über KI-Telefon und WhatsApp-KI.",
  ],
  abschnitte: [
    {
      titel: "Was das KI-Telefon macht",
      liste: [
        "Nimmt Anrufe an, wenn dein Team keine Hand frei hat",
        "Bucht neue Termine direkt in den freien Zeiten deines Kalenders",
        "Verschiebt und sagt Termine ab",
        "Beantwortet allgemeine Fragen mit dem Wissen, das du hinterlegst, etwa zu Ablauf und Öffnungszeiten",
        "Gibt keine medizinische Beratung: Das bleibt Sache der Ärzte",
      ],
    },
    {
      titel: "Offen und fair gegenüber deinen Kunden",
      absaetze: [
        "Jeder Anrufer hört am Anfang des Gesprächs, dass er mit einer KI spricht. So ist es fair, und so sieht es die KI-Verordnung der EU vor.",
        "Die Telefonie läuft über einen spezialisierten Partner, die Buchung über unsere Schnittstelle direkt in deine Datenbank.",
      ],
    },
  ],
  bildschirme: ["kalender", "termin-details"],
  fragen: [
    {
      frage: "Was kostet der KI-Telefonassistent?",
      antwort: "Das KI-Telefon gibt es als Zusatz nur zusammen mit der MYHB Praxissoftware, nicht einzeln. Dazu kommen Telefonminuten nach Verbrauch. Den genauen Preis nennen wir dir im Angebot.",
    },
    {
      frage: "Muss der Anrufer wissen, dass er mit einer KI spricht?",
      antwort: "Ja. Bei uns hört jeder Anrufer zu Beginn, dass er mit einer KI spricht.",
    },
    {
      frage: "Bucht die KI wirklich in den Kalender oder schreibt sie nur eine Notiz?",
      antwort: "Sie bucht direkt in den Kalender der Praxis. Bei MYHB kamen im November 2026 so 216 Termine über KI-Telefon und WhatsApp-KI zustande.",
    },
    {
      frage: "Berät die KI auch medizinisch?",
      antwort: "Nein. Die KI bucht Termine und beantwortet allgemeine Fragen. Medizinische Fragen beantworten deine Ärzte.",
    },
  ],
  ratgeber: "ki-telefonassistent-arztpraxis",
  interesse: ["KI-Telefon"],
};

const KASSE: SwSeite = {
  slug: "kasse-goae-abrechnung",
  kurz: "Kasse & GOÄ",
  eyebrow: "Kasse und GOÄ-Abrechnung",
  h1: "GOÄ-Rechnung direkt aus der Doku",
  seoTitel: "Kassensystem für die Arztpraxis mit GOÄ | MYHB",
  beschreibung:
    "GOÄ-Honorarvereinbarung und GOÄ-Rechnung als PDF, Abrechnungsprüfung und Kasse mit Kartenzahlung über SumUp für ästhetische Praxen.",
  einleitung:
    "Du dokumentierst die Behandlung, die Software macht daraus Honorarvereinbarung und GOÄ-Rechnung. Kassiert wird in der App mit Karte über dein SumUp-Kartenlesegerät, mit Beleg, Storno und Tagesabschluss.",
  vorteile: ["GOÄ-Rechnung als PDF mit Ziffer, Faktor und Punktwert", "Abrechnungsprüfung findet Lücken zwischen Doku und Rechnung", "Tageskasse mit Alarm bei Differenzen"],
  heroVisual: "mock-rechnung",
  fakten: [
    "GOÄ-Honorarvereinbarung nach § 2 GOÄ zum Unterschreiben, vor der Behandlung.",
    "GOÄ-Rechnung als PDF mit Ziffer, Faktor und Punktwert, im Kundenkonto abrufbar.",
    "Kasse mit Kartenzahlung über SumUp: Beleg, Storno, Tagesabschluss und CSV für den Steuerberater. Bargeld in der App geht noch nicht.",
  ],
  abschnitte: [
    {
      titel: "Was heute fertig ist",
      liste: [
        "Honorarvereinbarung nach § 2 GOÄ mit Betrag, vom Kunden unterschrieben",
        "GOÄ-Rechnung als PDF mit Ziffer, Faktor und Punktwert",
        "Rechnung im Kundenkonto der Kunden-App",
        "Abrechnungsprüfung: findet Behandlungen, bei denen Doku und Abrechnung nicht zusammenpassen",
        "Tageskasse mit Soll und Ist und Alarm bei Differenzen",
        "Bezahllink für offene Beträge",
        "DATEV-Export der Umsätze als Buchungsstapel je Monat, Konten nach SKR03 oder SKR04",
        "Kassieren mit Karte am SumUp-Kartenlesegerät, mit Beleg, Storno und Tagesabschluss (Z-Bon)",
        "Schnittstelle für Praxen, die ihre eigene Kasse behalten",
      ],
    },
    {
      titel: "Was noch kommt",
      liste: [
        "Bargeld in der App mit TSE. Heute kassierst du in der App nur mit Karte.",
      ],
    },
    {
      titel: "Umsatzsteuer",
      absaetze: [
        "Ästhetische Behandlungen ohne medizinische Indikation sind umsatzsteuerpflichtig, Heilbehandlungen mit Indikation nach § 4 Nr. 14 UStG steuerfrei. In der Software stellst du je Behandlung ein, ob sie mit 19 % oder steuerfrei abgerechnet wird. Rechnung und Kassenbeleg weisen den Satz je Position aus, bei steuerfreien Leistungen mit dem Hinweis auf die Befreiung. Ob eine Behandlung medizinisch begründet ist, entscheidet der Arzt. Sprich die Einordnung deiner Leistungen mit deinem Steuerberater ab.",
      ],
    },
  ],
  bildschirme: ["termin-details", "inhaber-start"],
  fragen: [
    {
      frage: "Kann die Software GOÄ-Rechnungen schreiben?",
      antwort: "Ja. Sie erstellt die Honorarvereinbarung nach § 2 GOÄ und die GOÄ-Rechnung als PDF mit Ziffer, Faktor und Punktwert. Faktor und Begründung legt der Arzt fest.",
    },
    {
      frage: "Hat die Software eine Kasse?",
      antwort: "Ja, für Kartenzahlung. Du kassierst in der App mit deinem SumUp-Kartenlesegerät, mit Beleg, Storno und Tagesabschluss. Bargeld in der App geht noch nicht, dafür fehlt noch die TSE. Hast du schon eine Kasse, holt sie sich die Zahlungen über eine Schnittstelle. Ob reine Kartenzahlung für deine Praxis reicht, klärst du am besten kurz mit deinem Steuerberater.",
    },
    {
      frage: "Wie trennt die Software steuerfreie und steuerpflichtige Leistungen?",
      antwort: "Je Behandlung: Du stellst ein, ob sie mit 19 % Umsatzsteuer oder steuerfrei als Heilbehandlung abgerechnet wird. Rechnung und Kassenbeleg trennen die Sätze je Position.",
    },
    FRAGE_PREIS,
  ],
  interesse: ["Pro"],
};

const CHARGEN: SwSeite = {
  slug: "chargendokumentation",
  kurz: "Chargen & Lager",
  eyebrow: "Chargendokumentation",
  h1: "Chargen fotografieren statt abtippen",
  seoTitel: "Chargendokumentation für Botulinumtoxin & Filler | MYHB",
  beschreibung:
    "Chargendokumentation je Behandlung per Foto vom Etikett, Verfallsdaten, Inventur und Lager für Botulinumtoxin und Filler. In der MYHB Praxissoftware, Stufe Pro.",
  einleitung:
    "Du fotografierst das Etikett, die KI liest Charge und Verfallsdatum. Ruft ein Hersteller eine Charge zurück, findest du schnell, welcher Kunde betroffen ist.",
  vorteile: ["Verbrauch bucht sich aus der Behandlung ab", "Du siehst, was in den nächsten 60 Tagen abläuft", "Inventur und Bestellvorschlag am Handy"],
  heroVisual: "mock-charge",
  fakten: [
    `Teil der Stufe Pro: ${PREIS.pro} je Nutzer und Monat im Jahresabo, netto (monatlich kündbar ${PREIS.proMonatlich}).`,
    "Charge und Verfallsdatum je Behandlung, per Foto vom Etikett.",
    "Bei MYHB im November 2026: 481 erfasste Chargen und 5.790 Lagerbewegungen.",
  ],
  abschnitte: [
    {
      titel: "Was die Chargendokumentation kann",
      liste: [
        "Charge und Verfallsdatum je Behandlung, in der Kundenakte",
        "Etikett abfotografieren, die KI liest die Angaben",
        "Verbrauch bucht sich aus der Behandlungsdoku vom Lager ab",
        "Übersicht, was in den nächsten 60 Tagen abläuft",
        "Inventur und Wochenzählung am Handy",
        "Bestellvorschlag je Lieferant",
        "Lieferschein fotografieren, die KI liest die Zeilen",
        "Kühlschrank-Temperatur erfassen, mit Alarm bei Abweichung",
      ],
    },
  ],
  bildschirme: ["charge-foto", "termin-details"],
  fragen: [
    {
      frage: "Was gehört in die Chargendokumentation bei Botulinumtoxin und Filler?",
      antwort:
        "Mindestens Produkt, Chargennummer, Verfallsdatum, Menge, Datum und Kunde. In unserer Software hängen diese Angaben an der Behandlung in der Kundenakte, so findest du bei einem Rückruf des Herstellers schnell, wer betroffen ist.",
    },
    {
      frage: "Muss ich die Charge abtippen?",
      antwort: "Nein. Du fotografierst das Etikett, und die KI liest Charge und Verfallsdatum. Du prüfst und bestätigst.",
    },
    {
      frage: "In welcher Stufe ist die Chargendokumentation enthalten?",
      antwort: `In Pro, zusammen mit Warenwirtschaft und Materialeinkauf: ${PREIS.pro} je Nutzer und Monat im Jahresabo, netto, monatlich kündbar ${PREIS.proMonatlich}.`,
    },
    FRAGE_DATEN,
  ],
  ratgeber: "lagerverwaltung-arztpraxis",
  interesse: ["Pro"],
};

const FOTODOKU: SwSeite = {
  slug: "fotodokumentation",
  kurz: "Fotodokumentation",
  eyebrow: "Fotodokumentation",
  h1: "Fotodokumentation mit Einheiten direkt in der Akte",
  seoTitel: "Fotodokumentation für ästhetische Praxen | MYHB",
  beschreibung:
    "Fotodokumentation für ästhetische Praxen: Fotos je Behandlung, Vergleich nebeneinander, Zonen und Einheiten direkt auf dem Foto. Sicher in der Kundenakte.",
  einleitung:
    "Der Arzt fotografiert im Termin und setzt Zonen und Einheiten direkt aufs Foto. Beim nächsten Besuch liegen beide Termine nebeneinander.",
  vorteile: ["13.971 Behandlungsfotos bei uns im November", "Gespeichert in der Datenbank deiner Praxis in Frankfurt", "Freigabe für Werbung getrennt von der Doku"],
  heroVisual: "mock-foto",
  fakten: [
    "Fotos je Behandlung in der Kundenakte, Vergleich nebeneinander.",
    "Zonen, Einstichpunkte und Einheiten direkt auf dem Foto markieren.",
    "Einwilligung für Fotos zu Werbezwecken getrennt von der Behandlungseinwilligung.",
    "Bei MYHB im November 2026: 13.971 Behandlungsfotos.",
  ],
  abschnitte: [
    {
      titel: "Was die Fotodokumentation kann",
      liste: [
        "Fotos direkt im Termin am iPad oder Handy",
        "Vergleich zweier Termine nebeneinander",
        "Markierungen für Zone, Einstichpunkt und Einheiten auf dem Foto",
        "Sprachnotiz zum Foto",
        "Getrennte Freigabe, falls ein Kunde Fotos für Werbung erlaubt",
      ],
    },
    {
      titel: "Fotos für die Doku, nicht für Werbung",
      absaetze: [
        "Die Fotos bleiben in der Kundenakte. Für Werbung mit Behandlungsfotos gelten in Deutschland enge Grenzen. Darum zeigen wir auf dieser Seite auch keine Vorher-Nachher-Bilder.",
      ],
    },
  ],
  bildschirme: ["foto-markieren", "kundenkartei"],
  fragen: [
    {
      frage: "Wo werden die Fotos gespeichert?",
      antwort: "In der eigenen Datenbank deiner Praxis in Frankfurt am Main (EU), in der Akte des Kunden. Nicht auf dem Gerät.",
    },
    {
      frage: "Kann ich Einheiten und Zonen auf dem Foto einzeichnen?",
      antwort: "Ja. Du setzt Einstichpunkte, Zone und Einheiten direkt aufs Foto. Bei MYHB sind so bisher über 68.000 Markierungen entstanden.",
    },
    {
      frage: "Brauche ich eine eigene Einwilligung für Fotos?",
      antwort: "Für die Doku gehören die Fotos zur Behandlung. Wenn du Fotos für Werbung nutzen willst, holt die Software eine getrennte Freigabe vom Kunden ein.",
    },
    FRAGE_PREIS,
  ],
};

const EINWILLIGUNG: SwSeite = {
  slug: "einwilligung-fragebogen",
  kurz: "Einwilligung & Fragebogen",
  eyebrow: "Digitale Anamnese und Einwilligung",
  h1: "Fragebogen und Einwilligung ohne Klemmbrett",
  seoTitel: "Digitale Anamnese & Einwilligung für Ästhetik | MYHB",
  beschreibung:
    "Digitale Anamnese vor dem Termin und Einwilligung mit Unterschrift am iPad oder per Link. Wortlaut gespeichert, PDF an den Kunden. Für ästhetische Praxen.",
  einleitung:
    "Kunden füllen den Fragebogen zu Hause aus, der Arzt sieht Auffälligkeiten markiert. Aufklärung und Einwilligung unterschreiben Kunde und Arzt am iPad oder per Link.",
  vorteile: ["Der Wortlaut wird beim Unterschreiben gespeichert", "Kopie als PDF an den Kunden", "Kiosk-iPad für alle, die es zu Hause vergessen"],
  heroVisual: "mock-einwilligung",
  fakten: [
    "Fragebogen vor dem Termin, zu Hause oder am Praxis-iPad.",
    "Einwilligung mit Unterschrift von Kunde und Arzt, am iPad oder per Link.",
    "Der Wortlaut wird beim Unterschreiben gespeichert, der Kunde bekommt eine Kopie als PDF.",
    "Bei MYHB im November 2026: 3.651 Fragebögen und 2.694 Einwilligungen unterschrieben.",
  ],
  abschnitte: [
    {
      titel: "So läuft es ab",
      liste: [
        "Nach der Buchung bekommt der Kunde den Fragebogen per Link",
        "Wer ihn zu Hause nicht ausfüllt, macht es am Kiosk-iPad im Wartebereich",
        "Der Arzt sieht Auffälligkeiten markiert",
        "Aufklärung und Einwilligung: Kunde und Arzt unterschreiben am iPad",
        "Oder per Link aus der Ferne, etwa vor einer Behandlung am nächsten Tag",
        "Die Kopie geht als PDF an den Kunden",
      ],
    },
    {
      titel: "Die Texte bestimmst du",
      absaetze: [
        "Aufklärungstexte und Fragen hinterlegst du je Behandlung. Für den Inhalt bleibt der Arzt verantwortlich, die Software sorgt dafür, dass er unterschrieben und unverändert abgelegt ist.",
      ],
    },
  ],
  bildschirme: ["einwilligung", "termin-details"],
  fragen: [
    {
      frage: "Wie funktioniert digitale Anamnese?",
      antwort: "Der Kunde füllt den Gesundheitsfragebogen vor dem Termin am Handy oder am Praxis-iPad aus und unterschreibt. Der Arzt sieht die Antworten mit markierten Auffälligkeiten in der Akte.",
    },
    {
      frage: "Ist eine Einwilligung mit Unterschrift am iPad gültig?",
      antwort: "Die Software speichert den Text, beide Unterschriften und den Zeitpunkt unveränderbar und schickt dem Kunden eine Kopie. Ob das für deinen Fall reicht, klär bitte mit deiner Rechtsberatung.",
    },
    {
      frage: "Kann der Kunde auch aus der Ferne unterschreiben?",
      antwort: "Ja, per Link. Das passt etwa, wenn die Aufklärung schon im Beratungsgespräch war.",
    },
    FRAGE_PREIS,
  ],
};

const ONLINE_BUCHUNG: SwSeite = {
  slug: "online-terminbuchung",
  kurz: "Online-Buchung & Erinnerung",
  eyebrow: "Online-Terminbuchung",
  h1: "Online-Buchung: Kunden buchen selbst, auch nach Feierabend",
  seoTitel: "Online-Terminbuchung für ästhetische Praxen | MYHB",
  beschreibung:
    "Online-Terminbuchung für ästhetische Praxen mit Erinnerung per WhatsApp, SMS und Mail, Terminbestätigung, Recall und Rückholung. Teil der MYHB Praxissoftware.",
  einleitung:
    "Bei uns entstehen 58 % der Termine ohne Personal. Bestätigung, Erinnerung und Fragebogen verschickt die Software danach von selbst.",
  vorteile: ["Erinnerung 48 und 2 Stunden vorher", "Unbestätigte Termine fallen sofort auf", "Nach einem Ausfall: Link zum Neubuchen"],
  heroVisual: "mock-buchung",
  fakten: [
    "Online-Buchung rund um die Uhr, über Buchungslinks für Website, Instagram und Mails.",
    "Erinnerung 48 und 2 Stunden vor dem Termin per WhatsApp, SMS oder Mail.",
    "Bei MYHB im November 2026: 58 % der Termine ohne Personal gebucht, über 9.000 Erinnerungen.",
  ],
  abschnitte: [
    {
      titel: "Was dazugehört",
      liste: [
        "Kunde wählt Standort, Behandlung und Zeit selbst",
        "Feste Buchungslinks je Behandlung für Website, Instagram und Werbung",
        "Terminbestätigung per Link: unbestätigte Termine fallen auf",
        "Erinnerung 48 und 2 Stunden vorher",
        "Kunde verschiebt oder sagt selbst ab, per Link",
        "Nach einem Ausfall automatisch eine Nachricht mit Link zum Neubuchen",
        "Recall: Erinnerung, bevor die nächste Behandlung laut Plan fällig ist (Zusatzmodul)",
        "Abgleich mit dem Google-Kalender",
      ],
    },
    {
      titel: "Was noch fehlt",
      liste: [
        "Buchungsfenster zum Einbetten auf deiner eigenen Website: in Planung. Bis dahin verlinkst du die Buchung per Knopf",
      ],
    },
  ],
  bildschirme: ["online-buchung", "kalender"],
  fragen: [
    {
      frage: "Wie viele Termine kommen über die Online-Buchung?",
      antwort: "Bei MYHB entstehen 58 % der Termine ohne Personal (November 2026: 1.823 von 3.169). Das hängt aber stark davon ab, wie sichtbar der Buchungslink bei dir ist.",
    },
    {
      frage: "Kann ich bei der Online-Buchung eine Anzahlung verlangen?",
      antwort: "Ja. Du stellst je Behandlung ein, ob eine Anzahlung fällig ist, als festen Betrag oder in Prozent vom Preis. Dein Kunde zahlt beim Buchen online per Karte oder Apple Pay, erst dann gilt der Termin. Beim Kassieren wird die Anzahlung verrechnet. Du legst fest, bis wann man kostenlos absagen kann und ob die Anzahlung bei später Absage oder Nichterscheinen verfällt.",
    },
    {
      frage: "Wie funktioniert der Recall?",
      antwort: "Der Arzt legt einen Behandlungsplan an. 14 Tage bevor der nächste Schritt fällig ist, bekommt der Kunde eine Nachricht mit Buchungslink. Bei MYHB kamen so im November 2026 340 Buchungen zustande.",
    },
    FRAGE_PREIS,
  ],
  ratgeber: "online-terminbuchung-praxis",
};

/** Reihenfolge = Navigation. Erste ist die Hauptseite. */
export const SW_SEITEN: SwSeite[] = [
  HAUPTSEITE,
  PREISSEITE,
  KI_TELEFON,
  KASSE,
  CHARGEN,
  FOTODOKU,
  EINWILLIGUNG,
  ONLINE_BUCHUNG,
  VERGLEICH,
  DOCTOLIB,
];

export function swPfad(slug: string): string {
  return slug ? `${SW_BASIS}/${slug}` : SW_BASIS;
}
export function findeSwSeite(slug: string): SwSeite | undefined {
  return SW_SEITEN.find((s) => s.slug === slug);
}
/** Funktionsseiten fuer Kacheln und Querverweise */
export const SW_FUNKTIONSSEITEN = SW_SEITEN.filter((s) =>
  ["ki-telefonassistent", "kasse-goae-abrechnung", "chargendokumentation", "fotodokumentation", "einwilligung-fragebogen", "online-terminbuchung"].includes(s.slug),
);

/** Fuer die Ratgeber unter /partnerpraxis: welche Softwareseite passt dazu? */
export function swSeiteFuerRatgeber(ratgeberSlug: string): SwSeite | undefined {
  return SW_SEITEN.find((s) => s.ratgeber === ratgeberSlug);
}

/** robots: noindex bis zur Freigabe, auf go. (Ads) immer. */
export function swRobots(isAdsMode: boolean): string | null {
  return !SW_FREIGEGEBEN || isAdsMode ? "noindex, nofollow" : null;
}

// ---------------------------------------------------------------- Schema

function preisAngebot(name: string, cent: number, einheit: string, url: string, beschreibung: string) {
  return {
    "@type": "Offer",
    name,
    description: beschreibung,
    url,
    price: (cent / 100).toFixed(2),
    priceCurrency: preise.waehrung,
    availability: "https://schema.org/InStock",
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: (cent / 100).toFixed(2),
      priceCurrency: preise.waehrung,
      valueAddedTaxIncluded: false,
      unitText: einheit,
      billingDuration: "P1M",
    },
  };
}

/** SoftwareApplication mit Offers. Werte nur aus praxissoftwarePreise.json. */
export function swSoftwareSchema(siteUrl: string = SW_SITE) {
  const basis = siteUrl.replace(/\/$/, "");
  const url = `${basis}${SW_BASIS}`;
  const preisUrl = `${basis}${swPfad("preise")}`;
  const offers = [
    preisAngebot("Basis im Jahresabo", preise.stufen.basis.nutzer_monat_cent, "Nutzer und Monat", preisUrl, `Basis: ${preise.stufen.basis.kurz}. Mindestens ${PREIS.mindest} je Praxis und Monat.`),
    preisAngebot("Pro im Jahresabo", preise.stufen.pro.nutzer_monat_cent, "Nutzer und Monat", preisUrl, `Pro: ${preise.stufen.pro.kurz}. Mindestens ${PREIS.mindest} je Praxis und Monat.`),
    preisAngebot("Basis, monatlich kündbar", preise.stufen.basis.nutzer_monat_cent_monatlich, "Nutzer und Monat", preisUrl, `Basis ohne Jahresabo, monatlich kündbar. Mindestens ${PREIS.mindest} je Praxis und Monat.`),
    preisAngebot("Pro, monatlich kündbar", preise.stufen.pro.nutzer_monat_cent_monatlich, "Nutzer und Monat", preisUrl, `Pro ohne Jahresabo, monatlich kündbar. Mindestens ${PREIS.mindest} je Praxis und Monat.`),
    preisAngebot("WhatsApp", preise.module.whatsapp.praxis_monat_cent, "Praxis und Monat", preisUrl, "Zusatzmodul WhatsApp, plus Nachrichten nach Verbrauch."),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${url}#software`,
    name: "MYHB Praxissoftware",
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "Praxissoftware für ästhetische Medizin",
    operatingSystem: "Web (Browser), macOS, Windows, iPadOS, iOS, Android",
    url,
    inLanguage: ["de", "en"],
    description: STECKBRIEF.join(" "),
    featureList: FUNKTIONEN,
    audience: { "@type": "Audience", audienceType: "Ästhetische Privatpraxen, Schönheitskliniken, plastische Chirurgie, Dermatologie mit Selbstzahlern" },
    publisher: { "@type": "Organization", name: "MY HEALTH & BEAUTY", alternateName: "MYHB", url: basis },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: preise.waehrung,
      lowPrice: (preise.stufen.basis.nutzer_monat_cent / 100).toFixed(2),
      highPrice: (preise.stufen.pro.nutzer_monat_cent_monatlich / 100).toFixed(2),
      offerCount: offers.length,
      offers,
    },
  };
}

export function swFaqSchema(fragen: Frage[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: fragen.map((f) => ({
      "@type": "Question",
      name: f.frage,
      acceptedAnswer: { "@type": "Answer", text: f.antwort },
    })),
  };
}

export function swBreadcrumbSchema(seite: SwSeite, siteUrl: string = SW_SITE) {
  const basis = siteUrl.replace(/\/$/, "");
  const items = [{ name: "Praxissoftware", url: `${basis}${SW_BASIS}` }];
  if (seite.slug) items.push({ name: seite.kurz, url: `${basis}${swPfad(seite.slug)}` });
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.url })),
  };
}

/** Alle Strukturdaten einer Seite: Software (mit Offers), FAQ, Brotkrumen. */
export function swSchema(seite: SwSeite, siteUrl: string = SW_SITE) {
  return [swSoftwareSchema(siteUrl), swFaqSchema(seite.fragen), swBreadcrumbSchema(seite, siteUrl)];
}

/** Block fuer llms.txt. Leer, solange die Seiten nicht freigegeben sind. */
export function swLlmsZeilen(siteUrl: string, freigegeben: boolean = SW_FREIGEGEBEN): string[] {
  if (!freigegeben) return [];
  const basis = siteUrl.replace(/\/$/, "");
  const zeilen = [
    `- [MYHB Praxissoftware für ästhetische Medizin](${basis}${SW_BASIS}): ${STECKBRIEF.join(" ")} Funktionen: ${FUNKTIONEN.join(", ")}.`,
  ];
  for (const s of SW_SEITEN.slice(1)) {
    zeilen.push(`- [${s.h1}](${basis}${swPfad(s.slug)}): ${s.beschreibung}`);
  }
  return zeilen;
}
