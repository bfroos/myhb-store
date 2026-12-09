/**
 * Eigene Einstiegsseiten fuer Lid und Brust-OP (/lp/lidstraffung, /lp/brust-op).
 * Ersetzen die Perspective-Funnels "Termin - Lid" und "Termin - Brust Op"
 * (myhb-app/myhb-os#1462, Benjamin 09.12.2026: "bau die LPs fuer Lid und Brust-OP").
 *
 * Bewusst im Code statt in Strapi: Die Fragen entsprechen den Perspective-
 * Fragen wortgleich, damit die Antworten in der App auf dieselben Felder
 * fallen (supabase/functions/_shared/leadFelder.ts: "Seit wann" ->
 * interesse_seit, "Budget" -> budget, "Wann" -> zeithorizont, ...) und beide
 * Wege im A/B-Vergleich dieselben Daten liefern.
 *
 * Abgeschickt wird wie bei /lp/op-anfrage ueber /api/lead-anfrage; die
 * Anfrage landet im Lead-Board mit quelle=landingpage und seite=/lp/<slug>.
 * Fakten (Preis ab, Dauer, Narkose, Ort) stammen von den Behandlungsseiten
 * /behandlungen/schoenheitsoperationen/{lidstraffung,brustvergroesserung,bruststraffung}.
 */

export type OpLpOption = { label: string; hint?: string };
export type OpLpStep = {
  question: string;
  fieldKey: string;
  layout: "list" | "tiles";
  options: OpLpOption[];
};
export type OpLpFaq = { q: string; a: string };

export type OpLandingpage = {
  slug: string;
  /** Name im Lead-Board, wie in shared/klinik.ts (BEHANDLUNG_JE_SEITE). */
  behandlung: "Lidstraffung" | "Brust-OP";
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  heroHeadline: string;
  heroText: string;
  checks: string[];
  trustItems: string[];
  funnelHeadline: string;
  steps: OpLpStep[];
  faqHeadline: string;
  faq: OpLpFaq[];
  schlussHeadline: string;
  schlussText: string;
};

const ZEIT_LISTE = (op: string): OpLpStep => ({
  question: `Wann stellst du dir deine ${op} vor?`,
  fieldKey: "zeithorizont",
  layout: "list",
  options: [
    { label: "So bald wie möglich" },
    { label: "In den nächsten 3-6 Monaten" },
    { label: "Innerhalb des nächsten Jahres" },
    { label: "Ich informiere mich erst einmal" },
  ],
});

const SEIT_WANN = (thema: string): OpLpStep => ({
  question: `Seit wann beschäftigst du dich mit dem Thema ${thema}?`,
  fieldKey: "interesse_seit",
  layout: "list",
  options: [
    { label: "Weniger als 6 Monate" },
    { label: "6 Monate bis 2 Jahre" },
    { label: "Mehr als 2 Jahre" },
    { label: "Ich informiere mich nur" },
  ],
});

const SELBST = (op: string): OpLpStep => ({
  question: "Wie würdest du dich am besten beschreiben?",
  fieldKey: "selbstbeschreibung",
  layout: "list",
  options: [
    { label: `Ich denke konkret über eine ${op} nach` },
    { label: "Ich bin noch unsicher und brauche professionelle Beratung" },
    { label: "Ich möchte erst einmal wissen, was es kostet" },
  ],
});

const GEMEINSAME_FAQ: OpLpFaq[] = [
  {
    q: "Kostet die Erstberatung etwas?",
    a: "Nein. Die Erstberatung ist kostenlos und unverbindlich. Du entscheidest erst danach, ob du den Eingriff machen möchtest.",
  },
  {
    q: "Wo findet der Eingriff statt?",
    a: "Schönheitsoperationen machen wir ausschließlich in unserer Klinik im MediaPark in Köln. Dort finden Beratung, Operation und Nachsorge statt.",
  },
  {
    q: "Wie geht es nach meiner Anfrage weiter?",
    a: "Wir melden uns persönlich bei dir, so wie du es dir gewünscht hast: per Anruf, WhatsApp oder E-Mail. Gemeinsam vereinbaren wir einen Termin für deine Erstberatung in Köln.",
  },
];

export const OP_LANDINGPAGES: Record<string, OpLandingpage> = {
  lidstraffung: {
    slug: "lidstraffung",
    behandlung: "Lidstraffung",
    metaTitle: "Lidstraffung in Köln: kostenlose Erstberatung anfragen | MY HEALTH & BEAUTY",
    metaDescription:
      "Schlupflider oder überschüssige Haut am Oberlid? Stell in einer Minute deine kostenlose, unverbindliche Anfrage für eine Lidstraffung in unserer Klinik in Köln.",
    eyebrow: "Lidstraffung in Köln",
    heroHeadline: "Für einen offenen, frischen Blick",
    heroText:
      "Schlupflider oder überschüssige Haut am Oberlid lassen die Augen müde wirken. Erzähl uns kurz, was dich stört. Wir melden uns persönlich und besprechen mit dir, ob eine Lidstraffung für dich infrage kommt.",
    checks: [
      "Kostenlose, unverbindliche Erstberatung",
      "Ärztlich durchgeführt in unserer Klinik in Köln",
      "Örtliche Betäubung, ohne Übernachtung",
      "Ab 1.499 €, Ratenzahlung möglich",
    ],
    trustItems: ["Kostenlose Erstberatung", "Klinik im MediaPark Köln", "Persönliche Nachsorge"],
    funnelHeadline: "Kostenlose Anfrage",
    steps: [
      SEIT_WANN("Lidstraffung"),
      {
        question: "Welcher Bereich an deinen Augenlidern stört dich am meisten?",
        fieldKey: "problembereich",
        layout: "list",
        options: [
          { label: "Überschüssige Haut" },
          { label: "Schlupflider / hängende Oberlider" },
          { label: "Tränensäcke / Schwellungen" },
          { label: "Müder Blick insgesamt" },
        ],
      },
      {
        question: "Welche Art der Lidstraffung interessiert dich?",
        fieldKey: "ziel",
        layout: "tiles",
        options: [
          { label: "Oberlidstraffung" },
          { label: "Unterlidstraffung" },
          { label: "Ober- und Unterlid" },
          { label: "Weiß ich noch nicht" },
        ],
      },
      {
        question: "Hattest du bereits eine Oberlidstraffung oder ähnliche Behandlung an den Augenlidern?",
        fieldKey: "voroperiert",
        layout: "tiles",
        options: [{ label: "NEIN" }, { label: "JA" }],
      },
      ZEIT_LISTE("Lidstraffung"),
      {
        question: "Welches Budget hast du dir für deine Lidstraffung vorgestellt?",
        fieldKey: "budget",
        layout: "list",
        options: [
          { label: "Bis 1.500€" },
          { label: "1.500€ - 2.500€" },
          { label: "Mehr als 2.500€" },
          { label: "Weiß ich noch nicht" },
        ],
      },
      SELBST("Lidstraffung"),
    ],
    faqHeadline: "Häufige Fragen zur Lidstraffung",
    faq: [
      {
        q: "Was kostet eine Lidstraffung?",
        a: "Eine Oberlidstraffung kostet bei uns ab 1.499 €. Den verbindlichen Preis bekommst du nach der ärztlichen Untersuchung, weil er vom Umfang des Eingriffs abhängt. Ratenzahlung ist möglich.",
      },
      {
        q: "Wie lange dauert der Eingriff?",
        a: "In der Regel 45 bis 60 Minuten. Die Lidstraffung erfolgt unter örtlicher Betäubung, auf Wunsch im Dämmerschlaf. Du kannst die Klinik noch am selben Tag verlassen.",
      },
      {
        q: "Wann bin ich wieder gesellschaftsfähig?",
        a: "Meist nach 5 bis 7 Tagen. Die Fäden werden nach etwa einer Woche entfernt, das endgültige Ergebnis zeigt sich nach 4 bis 6 Wochen.",
      },
      ...GEMEINSAME_FAQ,
    ],
    schlussHeadline: "Bereit für den ersten Schritt?",
    schlussText: "Stell deine Anfrage in einer Minute. Wir melden uns persönlich bei dir.",
  },

  "brust-op": {
    slug: "brust-op",
    behandlung: "Brust-OP",
    metaTitle: "Brust-OP in Köln: kostenlose Erstberatung anfragen | MY HEALTH & BEAUTY",
    metaDescription:
      "Brustvergrößerung oder Bruststraffung in unserer Klinik in Köln. Stell in einer Minute deine kostenlose, unverbindliche Anfrage.",
    eyebrow: "Brust-OP in Köln",
    heroHeadline: "Deine Brust-OP, ehrlich beraten",
    heroText:
      "Ob Brustvergrößerung oder Bruststraffung: Erzähl uns kurz, was du dir wünschst. Wir melden uns persönlich und besprechen mit dir, ob und wie ein Eingriff für dich infrage kommt.",
    checks: [
      "Kostenlose, unverbindliche Erstberatung",
      "Ärztlich durchgeführt in unserer Klinik in Köln",
      "Implantat, Eigenfett oder Straffung",
      "Ab 2.499 €, Ratenzahlung möglich",
    ],
    trustItems: ["Kostenlose Erstberatung", "Klinik im MediaPark Köln", "Persönliche Nachsorge"],
    funnelHeadline: "Kostenlose Anfrage",
    steps: [
      SEIT_WANN("Brust-OP"),
      {
        question: "Welcher Bereich an deiner Brust stört dich am meisten?",
        fieldKey: "problembereich",
        layout: "list",
        options: [
          { label: "Größe - zu klein" },
          { label: "Form - hängend / erschlafft" },
          { label: "Ungleiche Brüste (Asymmetrie)" },
          { label: "Größe - zu groß" },
        ],
      },
      {
        question: "Was stellst du dir für deine Brust vor?",
        fieldKey: "ziel",
        layout: "tiles",
        options: [
          { label: "Vergrößerung" },
          { label: "Straffung" },
          { label: "Straffung mit Implantat" },
          { label: "Weiß ich noch nicht" },
        ],
      },
      {
        question: "Hattest du bereits eine Brust-OP?",
        fieldKey: "voroperiert",
        layout: "tiles",
        options: [{ label: "NEIN" }, { label: "JA" }],
      },
      ZEIT_LISTE("Brust-OP"),
      {
        question: "Welches Budget hast du dir für deine Brust-OP vorgestellt?",
        fieldKey: "budget",
        layout: "list",
        options: [
          { label: "1.000€ - 2.500€" },
          { label: "2.500€ - 5.000€" },
          { label: "5.000€ - 7.000€" },
          { label: "Weiß ich noch nicht" },
        ],
      },
      SELBST("Brust-OP"),
    ],
    faqHeadline: "Häufige Fragen zur Brust-OP",
    faq: [
      {
        q: "Was kostet eine Brust-OP?",
        a: "Brustvergrößerung und Bruststraffung beginnen bei uns ab 2.499 €. Der genaue Preis hängt von der Methode und vom Aufwand ab. Ihn nennt dir der Arzt nach dem Beratungsgespräch. Ratenzahlung ist möglich.",
      },
      {
        q: "Implantat oder Eigenfett: Was passt zu mir?",
        a: "Mit Implantaten lässt sich deutlich mehr Volumen erreichen, Größe und Form sind gut planbar. Mit Eigenfett wird die Brust eher moderat größer, dafür ohne Fremdmaterial. Welche Methode zu dir passt, klärt der Arzt in der Beratung.",
      },
      {
        q: "Wie lange dauert die Operation?",
        a: "Je nach Eingriff etwa 1 bis 3 Stunden unter Vollnarkose. Auf Wunsch bleibst du eine Nacht zur Beobachtung in der Klinik. Arbeitsfähig bist du meist nach 1 bis 2 Wochen.",
      },
      ...GEMEINSAME_FAQ,
    ],
    schlussHeadline: "Bereit für den ersten Schritt?",
    schlussText: "Stell deine Anfrage in einer Minute. Wir melden uns persönlich bei dir.",
  },
};
