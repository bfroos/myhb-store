/**
 * E24 #346: lokale Ergaenzung fuer bestehende Stadtseiten (Benjamin,
 * 23.10.2026: "Seite behalten, ergaenzen").
 *
 * Anders als beim Lippen-Pilot (shared/seoPilotLippen.ts) bleibt die
 * Strapi-Seite unveraendert stehen - sie rankt schon und ist kein duenner
 * Klon (Botox Köln vs. Düsseldorf: Wortfolge-Aehnlichkeit 0,41). Unter
 * den Strapi-Bloecken kommt ein Abschnitt dazu, den es nur an diesem
 * Standort gibt: eigener Text mit Link zum Hub, naechster freier Termin
 * live, Parken/Barrierefreiheit/Einzugsgebiet aus den Standortfakten
 * (Strapi localFacts, sonst Code) und lokale Fragen. Die Fragen gehen ins
 * selbe FAQPage-Schema wie die Strapi-Fragen (nur eins je Seite).
 *
 * Regeln wie im Pilot: du-Form, keine Heilversprechen ("kann", "meist"),
 * keine Aerztenamen im Text, kein Neukundenrabatt, Preise nur ueber Links
 * (die Preise stehen in Strapi). Jeder Satz soll nur hier stimmen.
 */
import { SEO_CITY_LIPPEN, paragraphText, type SeoCityContent, type SeoFaq, type SeoParagraph } from "./seoPilotLippen.ts";

export type SeoCityExtra = {
  /** "pathKey@stadt/standort" */
  key: string;
  pathKey: string;
  citySlug: string;
  locationSlug: string;
  /** Hub der Behandlung (bundesweite Seite). */
  hubPath: string;
  headline: string;
  intro: SeoParagraph[];
  /** Ueberschrift ueber Parken, Barrierefreiheit, Einzugsgebiet. */
  factsHeadline: string;
  faqHeadline: string;
  faqs: SeoFaq[];
};

const BOTOX_HUB = "/behandlungen/botox";
const BOTOX_KOSTEN = "/p/botox-kosten";
const HYALURON_HUB = "/behandlungen/hyaluron";
const HYALURON_KOSTEN = "/p/hyaluron-spritzen-kosten";
const KOELN = "/standorte/koeln/koeln-arcaden/hyaluron";
const MASSETER_HUB = "/behandlungen/botox/masseter";
const BRUXISMUS_HUB = "/behandlungen/botox/zaehneknirschen-bruxismus";
const LIPPEN_HUB = "/behandlungen/hyaluron/lippen-aufspritzen";
const BERLIN = "/standorte/berlin/gesundbrunnencenter";

export const SEO_CITY_EXTRAS: Record<string, SeoCityExtra> = {
  "botox@koeln/koeln-arcaden": {
    key: "botox@koeln/koeln-arcaden",
    pathKey: "botox",
    citySlug: "koeln",
    locationSlug: "koeln-arcaden",
    hubPath: BOTOX_HUB,
    headline: "Botox in Köln-Kalk: kurz behandelt, abends geöffnet",
    intro: [
      [
        "Eine Faltenbehandlung mit Muskelrelaxans dauert bei uns meist nur 10 bis 20 Minuten. Deshalb passt sie gut in einen Besuch in den Köln Arcaden: Unsere Lounge liegt auf Ebene −1 zwischen dm und Apollo Optik, montags bis donnerstags haben wir bis 20 Uhr geöffnet, freitags und samstags wie das Center bis 21 Uhr. Praktisch, wenn du nach der Arbeit kommen möchtest: mit der Stadtbahn 1 oder 9 bis Kalk Post oder mit dem Auto ins Parkhaus der Arcaden.",
      ],
      [
        "Plane etwas Vorlauf ein, wenn du zu einem bestimmten Termin frisch aussehen möchtest, etwa zum Sessionsauftakt am 11.11., zu Weiberfastnacht oder zu einer Hochzeit: Die Wirkung setzt nach einigen Tagen ein und lässt sich nach etwa 10 bis 14 Tagen beurteilen. Komm deshalb lieber zwei bis drei Wochen vorher, dann bleibt Zeit für die ärztliche Kontrolle und, falls nötig, eine kleine Anpassung.",
      ],
      [
        "Was die Zonen kosten, steht unter ",
        { text: "Botox Kosten: Preise pro Zone", href: BOTOX_KOSTEN },
        ". Wie das Muskelrelaxans wirkt, für wen es nicht geeignet ist und welche Nebenwirkungen möglich sind, erklären wir ausführlich auf unserer Seite ",
        { text: "Botox-Behandlung beim Arzt", href: BOTOX_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parken, Barrierefreiheit und Anreise aus dem Umland",
    faqHeadline: "Botox in den Köln Arcaden: Fragen zu Zeit und Anfahrt",
    faqs: [
      {
        question: "Kann ich mir in Köln nach Feierabend Botox spritzen lassen?",
        answer: [
          "Ja. Montags bis donnerstags haben wir in den Köln Arcaden bis 20 Uhr geöffnet, freitags und samstags bis 21 Uhr. Die Behandlung selbst dauert meist 10 bis 20 Minuten, für das ärztliche Gespräch vorher plane etwas zusätzliche Zeit ein. Ohne Termin geht es nach Verfügbarkeit.",
        ],
      },
      {
        question: "Wie lange vor Karneval oder einer Hochzeit sollte ich zur Botox-Behandlung kommen?",
        answer: [
          "Am besten zwei bis drei Wochen vorher. Die Wirkung setzt nach einigen Tagen ein und lässt sich nach etwa 10 bis 14 Tagen beurteilen. So bleibt Zeit für die ärztliche Kontrolle und eine eventuelle Anpassung vor dem großen Tag.",
        ],
      },
      {
        question: "Wo parke ich an den Köln Arcaden und was kostet das?",
        answer: [
          "Im Parkhaus der Köln Arcaden mit rund 1.800 Plätzen, Einfahrt über die Barcelona-Allee oder die Vietorstraße. Laut Center kosten die 1. und 2. Stunde je 1,00 €, jede weitere 1,50 €, höchstens 10,00 € am Tag. Bezahlt wird ohne Ticket über die Kennzeichenerkennung.",
        ],
      },
      {
        question: "Komme ich barrierefrei zu eurer Lounge in Kalk?",
        answer: [
          "Ja. Vom Parkhaus kommst du barrierefrei ins Center, Aufzüge fahren auf jede Ebene, auch auf Ebene −1 zu uns. Die Stadtbahn-Haltestelle Kalk Post ist ebenfalls barrierefrei.",
        ],
      },
    ],
  },
  "botox@duesseldorf/duesseldorf-arcaden": {
    key: "botox@duesseldorf/duesseldorf-arcaden",
    pathKey: "botox",
    citySlug: "duesseldorf",
    locationSlug: "duesseldorf-arcaden",
    hubPath: BOTOX_HUB,
    headline: "Botox in Düsseldorf-Bilk: direkt am S-Bahnhof, ohne langen Vorlauf",
    intro: [
      [
        "Unsere Lounge in den Düsseldorf Arcaden liegt in Bilk auf Ebene −1, gegenüber von ALDI. Der Bahnhof Düsseldorf-Bilk ist direkt vor dem Center: S8, S11 und S28, die Regionalzüge und die Stadtbahnen U71, U72, U73 und U83 halten dort. Aus dem Medienhafen, aus Unterbilk oder von der Uni bist du in wenigen Minuten da, aus Neuss oder Kaarst ohne Umsteigen. Mit dem Auto fährst du über die Bachstraße ins Parkhaus der Arcaden.",
      ],
      [
        "Montags bis samstags haben wir von 10 bis 20 Uhr geöffnet. Die Behandlung mit dem Muskelrelaxans selbst ist meist nach 10 bis 20 Minuten vorbei, dazu kommt das ärztliche Gespräch. Wenn du in der Mittagspause oder nach der Arbeit kommen willst, buch dir am besten vorher einen Termin; spontan geht es nach Verfügbarkeit.",
      ],
      [
        "Du willst zu Altweiber, zum Rosenmontagszug oder zu einer Hochzeit glatter aussehen? Dann komm zwei bis drei Wochen vorher. Die Wirkung baut sich über einige Tage auf, nach etwa 10 bis 14 Tagen siehst du das Ergebnis, und bis zum Termin bleibt Zeit für die Kontrolle. Die Preise pro Zone findest du unter ",
        { text: "Botox Kosten: Preise pro Zone", href: BOTOX_KOSTEN },
        ". Wirkung, Gegenanzeigen und mögliche Nebenwirkungen erklären wir auf der Seite ",
        { text: "Botox-Behandlung beim Arzt", href: BOTOX_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parkhaus, Bahn und Anreise vom Niederrhein",
    faqHeadline: "Botox in den Düsseldorf Arcaden: Fragen zu Zeit und Anfahrt",
    faqs: [
      {
        question: "Wann habt ihr in den Düsseldorf Arcaden geöffnet?",
        answer: [
          "Montags bis samstags von 10 bis 20 Uhr, sonntags ist geschlossen. Für die Behandlung selbst rechne mit 10 bis 20 Minuten, das ärztliche Gespräch kommt dazu.",
        ],
      },
      {
        question: "Welche Bahn hält direkt bei euch in Bilk?",
        answer: [
          "Am Bahnhof Düsseldorf-Bilk direkt am Center halten die S-Bahnen S8, S11 und S28, die Regionalzüge RE 4, RE 6, RE 10 und RE 13 und die Stadtbahnen U71, U72, U73 und U83. Von dort sind es nur wenige Schritte bis zu uns auf Ebene −1.",
        ],
      },
      {
        question: "Was kostet das Parken an den Düsseldorf Arcaden?",
        answer: [
          "Das Parkhaus hat über 800 Plätze, die Einfahrt liegt an der Bachstraße (Navi: Bachstraße 141). Laut Center kostet jede angefangene Stunde 1,60 €, höchstens 13,00 € am Tag. Die Einfahrt ist höchstens 2 m hoch.",
        ],
      },
      {
        question: "Wie lange vor Altweiber oder einer Hochzeit sollte ich kommen?",
        answer: [
          "Zwei bis drei Wochen vorher ist ideal. Nach etwa 10 bis 14 Tagen lässt sich das Ergebnis beurteilen, und falls nötig, bleibt Zeit für eine kleine Anpassung.",
        ],
      },
    ],
  },
  "hyaluron@koeln/koeln-arcaden": {
    key: "hyaluron@koeln/koeln-arcaden",
    pathKey: "hyaluron",
    citySlug: "koeln",
    locationSlug: "koeln-arcaden",
    hubPath: HYALURON_HUB,
    headline: "Hyaluron in Köln-Kalk: erst Beratung, dann Schritt für Schritt",
    intro: [
      [
        "Bei Hyaluron geht es selten um eine einzelne Falte. Meist schaut die Ärztin oder der Arzt in den Köln Arcaden auf das ganze Gesicht: Wirkt die Nasolabialfalte tiefer, weil die Wange an Volumen verloren hat? Passt ein kleiner Kinnaufbau besser als mehr Volumen in den Lippen? Deshalb beginnt jede Behandlung bei uns mit einem Gespräch, und oft wird lieber mit wenig Hyaluron angefangen und nach der Kontrolle ergänzt.",
      ],
      [
        "Unsere Lounge liegt in Kalk auf Ebene −1 zwischen dm und Apollo Optik. Von Deutz bist du mit der Stadtbahn 1 oder 9 in wenigen Minuten an der Haltestelle Kalk Post, aus dem Umland kommst du über das Parkhaus der Arcaden. Montags bis donnerstags haben wir bis 20 Uhr geöffnet, freitags und samstags bis 21 Uhr. Für Beratung und Behandlung zusammen plane etwa eine Stunde ein.",
      ],
      [
        "Die häufigsten Bereiche haben eigene Seiten: ",
        { text: "Nasolabialfalte", href: `${KOELN}/nasolabialfalte` },
        ", ",
        { text: "Wangenaufbau", href: `${KOELN}/wangenaufbau` },
        ", ",
        { text: "Kinnkorrektur", href: `${KOELN}/kinnkorrektur` },
        " und ",
        { text: "Lippen aufspritzen in Köln", href: `${KOELN}/lippen-aufspritzen` },
        ". Was Hyaluron kostet, steht unter ",
        { text: "Hyaluron Kosten", href: HYALURON_KOSTEN },
        ", wie es wirkt und welche Risiken es gibt, auf der Seite ",
        { text: "Hyaluron-Behandlung beim Arzt", href: HYALURON_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parken, Barrierefreiheit und Anreise aus dem Umland",
    faqHeadline: "Hyaluron in den Köln Arcaden: Fragen vor dem ersten Termin",
    faqs: [
      {
        question: "Wie viel Zeit brauche ich für Hyaluron in den Köln Arcaden?",
        answer: [
          "Rechne mit etwa einer Stunde für Gespräch, Betäubung und Behandlung. Die Injektion selbst dauert meist 20 bis 40 Minuten, je nach Bereich. Wir haben montags bis donnerstags bis 20 Uhr und freitags und samstags bis 21 Uhr geöffnet.",
        ],
      },
      {
        question: "Kann ich nach der Behandlung gleich weiter shoppen oder zur Arbeit?",
        answer: [
          "Meist ja. Kleine Rötungen, Schwellungen oder Einstichstellen sind in den ersten Tagen möglich. Sport, Sauna und starken Druck auf die behandelte Stelle solltest du ein bis zwei Tage meiden. Was genau für dich gilt, sagt dir die Ärztin oder der Arzt.",
        ],
      },
      {
        question: "Gibt es nach der Hyaluron-Behandlung eine Kontrolle?",
        answer: [
          "Ja. Nach etwa 14 Tagen schaut sich die Ärztin oder der Arzt das Ergebnis noch einmal an. Ist das Hyaluron gut verteilt, kann bei Bedarf in kleinen Schritten ergänzt werden.",
        ],
      },
      {
        question: "Wie komme ich ohne Auto zu euch nach Kalk?",
        answer: [
          "Mit der Stadtbahn 1 oder 9 bis Kalk Post, die Haltestelle ist barrierefrei. Von dort sind es wenige Schritte ins Center, Aufzüge fahren bis Ebene −1.",
        ],
      },
    ],
  },
  "botox@leipzig/hoefe-am-bruehl": {
    key: "botox@leipzig/hoefe-am-bruehl",
    pathKey: "botox",
    citySlug: "leipzig",
    locationSlug: "hoefe-am-bruehl",
    hubPath: BOTOX_HUB,
    headline: "Botox in Leipzig: in den Höfen am Brühl, nah am Hauptbahnhof",
    intro: [
      [
        "Unsere Lounge liegt in den Höfen am Brühl auf Ebene −1, gleich neben LIDL. Wer aus der Innenstadt kommt, ist zu Fuß schnell da, vom Hauptbahnhof sind es nur wenige Minuten. Mit dem Auto fährst du ins Parkhaus des Centers, montags bis samstags haben wir von 10 bis 20 Uhr geöffnet.",
      ],
      [
        "Beim ersten Termin klärst du mit der Ärztin oder dem Arzt, welche Zonen bei dir sinnvoll sind: Stirn, Zornesfalte, Krähenfüße oder eine Kombination. Die Injektion selbst dauert dann meist nur 10 bis 20 Minuten. Das Ergebnis lässt sich nach etwa 10 bis 14 Tagen beurteilen, dann gibt es auf Wunsch eine Kontrolle.",
      ],
      [
        "Die Preise pro Zone stehen unter ",
        { text: "Botox Kosten: Preise pro Zone", href: BOTOX_KOSTEN },
        ". Wie das Muskelrelaxans wirkt und welche Nebenwirkungen möglich sind, erklären wir auf der Seite ",
        { text: "Botox-Behandlung beim Arzt", href: BOTOX_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parkhaus und Anreise zu den Höfen am Brühl",
    faqHeadline: "Botox in Leipzig: Fragen zu Lage und Anfahrt",
    faqs: [
      {
        question: "Wo genau finde ich euch in den Höfen am Brühl?",
        answer: ["Auf Ebene −1, gleich neben LIDL. Die Aufzüge im Center fahren alle Ebenen an."],
      },
      {
        question: "Was kostet das Parken an den Höfen am Brühl?",
        answer: [
          "Laut Center kostet im Parkhaus jede angefangene Stunde 2,50 €, höchstens 18,00 € am Tag. Montags zwischen 10 und 14 Uhr gibt es an der Information eine Stunde kostenlos.",
        ],
      },
      {
        question: "Wann habt ihr in Leipzig geöffnet?",
        answer: ["Montags bis samstags von 10 bis 20 Uhr, sonntags ist geschlossen. Ohne Termin geht es nach Verfügbarkeit."],
      },
    ],
  },
  "botox@recklinghausen/palais-vest": {
    key: "botox@recklinghausen/palais-vest",
    pathKey: "botox",
    citySlug: "recklinghausen",
    locationSlug: "palais-vest",
    hubPath: BOTOX_HUB,
    headline: "Botox in Recklinghausen: im Palais Vest am Hauptbahnhof",
    intro: [
      [
        "Du findest uns im Palais Vest im 1. Obergeschoss neben C&A. Vom Hauptbahnhof Recklinghausen sind es rund fünf Minuten zu Fuß, mit dem Auto fährst du über den Kaiserwall ins Parkhaus des Centers. Geöffnet haben wir montags bis donnerstags von 13 bis 18 Uhr, freitags von 13 bis 19 Uhr und samstags von 11 bis 19 Uhr.",
      ],
      [
        "Wer zum ersten Mal kommt, spricht zuerst mit der Ärztin oder dem Arzt über die Wunschzone und mögliche Gegenanzeigen. Erst dann wird behandelt, was meist nicht länger als 20 Minuten dauert. Nach etwa zwei Wochen zeigt sich das Ergebnis, und bei Bedarf wird bei der Kontrolle nachgebessert.",
      ],
      [
        "Was eine Zone kostet, steht unter ",
        { text: "Botox Kosten: Preise pro Zone", href: BOTOX_KOSTEN },
        ". Alles zu Wirkung, Ablauf und Risiken findest du auf unserer Seite ",
        { text: "Botox-Behandlung beim Arzt", href: BOTOX_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parken am Palais Vest und Anreise mit Bahn und Bus",
    faqHeadline: "Botox im Palais Vest: Fragen zu Lage und Parken",
    faqs: [
      {
        question: "Auf welcher Ebene im Palais Vest seid ihr?",
        answer: ["Im 1. Obergeschoss, direkt neben C&A."],
      },
      {
        question: "Wie parke ich am Palais Vest?",
        answer: [
          "Die Einfahrt ins Parkhaus liegt am Kaiserwall (Navi: Hermann-Bresser-Straße 10). Laut Center kostet jede Stunde 1,50 €, höchstens 12,00 € am Tag. Ein Ticket brauchst du nicht, das Kennzeichen wird erkannt.",
        ],
      },
      {
        question: "Komme ich mit dem Bus bis vor die Tür?",
        answer: [
          "Ja. Direkt am Center halten unter anderem die Linien SB20, SB23, SB24, 214, 220 und 223. Der Hauptbahnhof ist etwa fünf Gehminuten entfernt.",
        ],
      },
    ],
  },
  "botox@duisburg/forum": {
    key: "botox@duisburg/forum",
    pathKey: "botox",
    citySlug: "duisburg",
    locationSlug: "forum",
    hubPath: BOTOX_HUB,
    headline: "Botox in Duisburg: im Forum, direkt an der Stadtbahn",
    intro: [
      [
        "Unsere Lounge im Forum Duisburg liegt im 1. Untergeschoss zwischen McPaper und Cosmo. Praktisch: Die Stadtbahn-Haltestelle König-Heinrich-Platz hat einen eigenen Eingang genau auf dieser Ebene, die Linien U79, 901 und 903 bringen dich ohne Umweg bis zu uns. Vom Hauptbahnhof läufst du etwa fünf Minuten.",
      ],
      [
        "Montags bis donnerstags sind wir von 13 bis 18 Uhr da, freitags bis 19 Uhr und samstags von 11 bis 19 Uhr. Für eine Faltenbehandlung mit Muskelrelaxans reicht oft eine knappe halbe Stunde inklusive Gespräch, die Injektion selbst ist meist nach 10 bis 20 Minuten vorbei.",
      ],
      [
        "Eine Übersicht der Preise je Zone findest du unter ",
        { text: "Botox Kosten: Preise pro Zone", href: BOTOX_KOSTEN },
        ". Wirkung, Gegenanzeigen und Nachsorge erklären wir ausführlich auf der Seite ",
        { text: "Botox-Behandlung beim Arzt", href: BOTOX_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parkhaus Forum und Anreise mit der Stadtbahn",
    faqHeadline: "Botox im Forum Duisburg: Fragen zur Anfahrt",
    faqs: [
      {
        question: "Welche Bahn hält direkt am Forum Duisburg?",
        answer: [
          "Die Stadtbahn-Linien U79, 901 und 903 an der Haltestelle König-Heinrich-Platz. Von dort gibt es einen eigenen Eingang ins 1. Untergeschoss, wo unsere Lounge liegt.",
        ],
      },
      {
        question: "Wo parke ich am Forum?",
        answer: [
          "Im Parkhaus des Forums, Einfahrt über die Lenzmannstraße. Laut Center kostet jede Stunde 2,50 €, höchstens 18,00 € am Tag. Die Einfahrt ist höchstens 2,10 m hoch.",
        ],
      },
      {
        question: "Ist das Forum barrierefrei?",
        answer: [
          "Laut Center sind fast alle Eingänge barrierefrei, in der Tiefgarage liegen Behindertenparkplätze direkt an den Eingängen.",
        ],
      },
    ],
  },
  "botox@moenchengladbach/minto": {
    key: "botox@moenchengladbach/minto",
    pathKey: "botox",
    citySlug: "moenchengladbach",
    locationSlug: "minto",
    hubPath: BOTOX_HUB,
    headline: "Botox in Mönchengladbach: im Minto, ein paar Schritte vom Hauptbahnhof",
    intro: [
      [
        "Im Minto findest du uns auf Ebene 1, gegenüber von Müller. Der Hauptbahnhof Mönchengladbach ist nur wenige Gehminuten entfernt, und mit dem Auto parkst du im Parkhaus des Centers ganz ohne Ticket, weil das Kennzeichen erkannt wird. Wir haben montags bis samstags von 10 bis 20 Uhr geöffnet.",
      ],
      [
        "Vor jeder Behandlung steht ein Gespräch mit der Ärztin oder dem Arzt: Welche Falte stört dich, und wie viel Mimik soll bleiben? Danach geht es schnell, die Behandlung selbst dauert meist 10 bis 20 Minuten. Viele kommen deshalb direkt nach dem Einkauf oder in der Mittagspause.",
      ],
      [
        "Was eine Zone kostet, steht unter ",
        { text: "Botox Kosten: Preise pro Zone", href: BOTOX_KOSTEN },
        ". Wie Botox wirkt und für wen es nicht geeignet ist, liest du auf der Seite ",
        { text: "Botox-Behandlung beim Arzt", href: BOTOX_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parken im Minto und Anreise mit der Bahn",
    faqHeadline: "Botox im Minto: Fragen zu Lage und Parken",
    faqs: [
      {
        question: "Wo im Minto ist eure Lounge?",
        answer: ["Auf Ebene 1, gegenüber von Müller. Mehrere Aufzüge fahren jede Ebene an."],
      },
      {
        question: "Was kostet das Parken im Minto?",
        answer: [
          "Laut Center kostet jede Stunde je nach Auslastung 1,90 € oder 2,40 €, höchstens 10,00 € am Tag. Wer innerhalb von 30 Minuten nach der Einfahrt am Automaten bucht, parkt 6 Stunden für 8,00 €.",
        ],
      },
      {
        question: "Gibt es Ladesäulen für E-Autos?",
        answer: ["Ja, laut Center gibt es vier Ladesäulen auf Parkebene P5 bei Eingang 5."],
      },
    ],
  },
  "botox@aachen/aquis-plaza": {
    key: "botox@aachen/aquis-plaza",
    pathKey: "botox",
    citySlug: "aachen",
    locationSlug: "aquis-plaza",
    hubPath: BOTOX_HUB,
    headline: "Botox in Aachen: im Aquis Plaza am Kaiserplatz",
    intro: [
      [
        "Unsere Lounge im Aquis Plaza liegt im Untergeschoss, gegenüber von dm. Direkt vor dem Center hält am Kaiserplatz ein großer Teil der Aachener Buslinien, mit dem Auto fährst du ins Parkhaus des Centers. Geöffnet haben wir montags bis donnerstags von 13 bis 18 Uhr, freitags bis 19 Uhr und samstags von 11 bis 19 Uhr.",
      ],
      [
        "Ob Stirn, Zornesfalte oder Krähenfüße: Welche Zone bei dir passt, besprichst du vorab mit der Ärztin oder dem Arzt. Die Behandlung ist danach meist in 10 bis 20 Minuten erledigt. Die Wirkung baut sich über einige Tage auf, nach etwa 14 Tagen siehst du das Ergebnis.",
      ],
      [
        "Die Preise pro Zone stehen unter ",
        { text: "Botox Kosten: Preise pro Zone", href: BOTOX_KOSTEN },
        ". Mehr zu Wirkung und möglichen Nebenwirkungen auf der Seite ",
        { text: "Botox-Behandlung beim Arzt", href: BOTOX_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parkhaus Aquis Plaza und Anreise mit dem Bus",
    faqHeadline: "Botox im Aquis Plaza: Fragen zu Lage und Parken",
    faqs: [
      {
        question: "Wo finde ich euch im Aquis Plaza?",
        answer: ["Im Untergeschoss, gegenüber von dm. Vier Personenaufzüge verbinden alle Ebenen."],
      },
      {
        question: "Wie teuer ist das Parkhaus am Aquis Plaza?",
        answer: [
          "Laut Center kostet jede Stunde 2,00 €, höchstens 15,00 € am Tag. Die Durchfahrtshöhe ist auf 1,90 m begrenzt, auf Parkdeck 2 gibt es Ladepunkte für E-Autos.",
        ],
      },
      {
        question: "Welcher Bus hält am Aquis Plaza?",
        answer: [
          "An der Haltestelle Kaiserplatz direkt vor dem Center halten unter anderem die Linien 2, 3A, 3B, 4, 5, 12, 22, 25 und 35.",
        ],
      },
    ],
  },
  "botox@kaiserslautern/k-in-lautern": {
    key: "botox@kaiserslautern/k-in-lautern",
    pathKey: "botox",
    citySlug: "kaiserslautern",
    locationSlug: "k-in-lautern",
    hubPath: BOTOX_HUB,
    headline: "Botox in Kaiserslautern: im K in Lautern in der Stadtmitte",
    intro: [
      [
        "Das K in Lautern liegt mitten in der Stadt am Fackelrondell, unsere Lounge findest du im Untergeschoss gegenüber von dm. Mit dem Auto fährst du über die Humboldtstraße ins Parkhaus, bezahlt wird dort ticketlos. Wir sind montags bis samstags von 10 bis 20 Uhr für dich da.",
      ],
      [
        "Eine Faltenbehandlung mit Muskelrelaxans beginnt bei uns immer mit einem ärztlichen Gespräch. Erst wenn klar ist, welche Zone sinnvoll ist und nichts dagegen spricht, wird behandelt. Das dauert meist 10 bis 20 Minuten, das Ergebnis lässt sich nach rund zwei Wochen beurteilen.",
      ],
      [
        "Was eine Zone kostet, findest du unter ",
        { text: "Botox Kosten: Preise pro Zone", href: BOTOX_KOSTEN },
        ". Wirkung, Gegenanzeigen und Nachsorge erklären wir auf der Seite ",
        { text: "Botox-Behandlung beim Arzt", href: BOTOX_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parkhaus K in Lautern und Barrierefreiheit",
    faqHeadline: "Botox im K in Lautern: Fragen zu Lage und Parken",
    faqs: [
      {
        question: "Wo ist eure Lounge im K in Lautern?",
        answer: ["Im Untergeschoss, gegenüber von dm."],
      },
      {
        question: "Was kostet das Parken im K in Lautern?",
        answer: [
          "Laut Center kostet die erste Stunde 1,30 €, die zweite 1,50 € und jede weitere 2,00 €. Die Einfahrt liegt an der Humboldtstraße, das Parkhaus ist montags bis samstags von 7 bis 22 Uhr geöffnet.",
        ],
      },
      {
        question: "Ist das Center barrierefrei?",
        answer: [
          "Laut Center liegen auf allen Parkebenen Behindertenparkplätze nahe den Aufzügen, von dort geht es barrierefrei ins Center. Rollstühle gibt es am Info Desk.",
        ],
      },
    ],
  },
  "botox@berlin/gesundbrunnencenter": {
    key: "botox@berlin/gesundbrunnencenter",
    pathKey: "botox",
    citySlug: "berlin",
    locationSlug: "gesundbrunnencenter",
    hubPath: BOTOX_HUB,
    headline: "Botox in Berlin: im Gesundbrunnen-Center direkt am Bahnhof",
    intro: [
      [
        "Unsere Berliner Lounge liegt im Gesundbrunnen-Center im Obergeschoss, gegenüber von H&M. Das Center steht direkt am Bahnhof Gesundbrunnen: S-Bahn, U8 und Regionalzüge halten vor der Tür, die Ringbahn S41 und S42 eingeschlossen. Geöffnet haben wir montags bis samstags von 10 bis 20 Uhr.",
      ],
      [
        "Viele Berliner kommen auf dem Weg nach Hause vorbei. Vor der ersten Behandlung klärst du mit der Ärztin oder dem Arzt, welche Zonen sinnvoll sind und ob etwas dagegen spricht. Die Injektion dauert dann meist 10 bis 20 Minuten, nach etwa zwei Wochen lässt sich das Ergebnis beurteilen.",
      ],
      [
        "Die Preise pro Zone stehen unter ",
        { text: "Botox Kosten: Preise pro Zone", href: BOTOX_KOSTEN },
        ". Wie Botox wirkt und welche Risiken es gibt, erklären wir auf der Seite ",
        { text: "Botox-Behandlung beim Arzt", href: BOTOX_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parkhaus Gesundbrunnen-Center und Anreise mit S- und U-Bahn",
    faqHeadline: "Botox im Gesundbrunnen-Center: Fragen zu Lage und Anfahrt",
    faqs: [
      {
        question: "Welche Bahnen halten am Gesundbrunnen-Center?",
        answer: [
          "Am Bahnhof Gesundbrunnen direkt am Center halten die S-Bahnen S1, S2, S25, S26, S41 und S42, die U8 und Regionalzüge. Der Bus 247 hält vor dem Center.",
        ],
      },
      {
        question: "Wo parke ich am Gesundbrunnen-Center?",
        answer: [
          "Im Parkhaus des Centers, Einfahrt über die Bellermannstraße. Laut Center kosten die ersten drei Stunden je 1,50 €, jede weitere 2,00 €, höchstens 15,00 € am Tag. Das Kennzeichen wird erkannt, ein Ticket brauchst du nicht.",
        ],
      },
      {
        question: "Auf welcher Ebene finde ich euch?",
        answer: ["Im Obergeschoss, gegenüber von H&M."],
      },
    ],
  },
  // 03.12.2026 (Benjamin: umsatzstaerkste Behandlungen in den grossen Staedten
  // nach vorne). Berlin hatte fuer beide Seiten weder Pilot noch eigenen Text
  // und stand nicht in den Top 100 (SISTRIX 30.11.: "lippen aufspritzen berlin"
  // 900/Monat, "masseter botox berlin" 450/Monat).
  "hyaluron/lippen-aufspritzen@berlin/gesundbrunnencenter": {
    key: "hyaluron/lippen-aufspritzen@berlin/gesundbrunnencenter",
    pathKey: "hyaluron/lippen-aufspritzen",
    citySlug: "berlin",
    locationSlug: "gesundbrunnencenter",
    hubPath: LIPPEN_HUB,
    headline: "Lippen aufspritzen in Berlin: Gesundbrunnen, S- und U-Bahn vor der Tür",
    intro: [
      [
        "In Berlin behandeln wir im Gesundbrunnen-Center an der Badstraße, im Obergeschoss gegenüber von H&M. Der Bahnhof Gesundbrunnen liegt direkt am Center: Ringbahn, weitere S-Bahnen, die U8 und Regionalzüge halten dort. Aus Wedding, Mitte, Pankow oder Prenzlauer Berg bist du meist in wenigen Minuten da, aus Reinickendorf oder Spandau ohne großen Umweg.",
      ],
      [
        "Vor dem ersten Einstich schaut sich die Ärztin oder der Arzt deine Lippenform, die Proportionen zu Kinn und Nase und deine Mimik an. Oft wird mit wenig Hyaluron begonnen, weil die Lippen in den ersten Tagen noch etwas geschwollen sind und das Ergebnis erst nach etwa 10 bis 14 Tagen richtig zu beurteilen ist. Dann ist Zeit für die Kontrolle und, wenn du möchtest, für eine kleine Ergänzung. Für Gespräch, Betäubung und Behandlung plane etwa 30 bis 45 Minuten ein.",
      ],
      [
        "Was eine Lippenbehandlung kostet und wie viel Hyaluron üblich ist, steht auf der Seite ",
        { text: "Lippen aufspritzen: Ablauf, Kosten und Risiken", href: LIPPEN_HUB },
        ". Wenn du eher die Kontur der Oberlippe betonen möchtest, ohne Volumen, kann auch ein ",
        { text: "Lip Flip in Berlin", href: `${BERLIN}/botox/lipflip` },
        " passen. Das klärt ihr im Gespräch.",
      ],
    ],
    factsHeadline: "Parkhaus Gesundbrunnen-Center und Anreise mit S- und U-Bahn",
    faqHeadline: "Lippen aufspritzen im Gesundbrunnen-Center: Fragen vor dem Termin",
    faqs: [
      {
        question: "Wie lange sind die Lippen nach dem Aufspritzen geschwollen?",
        answer: [
          "Meist zwei bis drei Tage, manchmal etwas länger. Kleine blaue Flecken sind möglich. Plane einen wichtigen Termin in Berlin, ein Fotoshooting oder eine Feier deshalb lieber mit zwei Wochen Abstand, dann ist auch die Kontrolle schon vorbei.",
        ],
      },
      {
        question: "Kann ich mit der Bahn direkt zu euch kommen?",
        answer: [
          "Ja. Am Bahnhof Gesundbrunnen direkt am Center halten die S-Bahnen S1, S2, S25, S26, S41 und S42, die U8 und Regionalzüge. Im Center fährst du ins Obergeschoss, wir sind gegenüber von H&M.",
        ],
      },
      {
        question: "Wann habt ihr in Berlin geöffnet?",
        answer: [
          "Montags bis samstags von 10 bis 20 Uhr. Für die Lippenbehandlung buchst du am besten vorher einen Termin, damit genug Zeit für das ärztliche Gespräch bleibt.",
        ],
      },
    ],
  },
  "botox/masseter@berlin/gesundbrunnencenter": {
    key: "botox/masseter@berlin/gesundbrunnencenter",
    pathKey: "botox/masseter",
    citySlug: "berlin",
    locationSlug: "gesundbrunnencenter",
    hubPath: MASSETER_HUB,
    headline: "Masseter Botox in Berlin: wenn der Kiefer verspannt ist oder das Gesicht breit wirkt",
    intro: [
      [
        "Zu uns ins Gesundbrunnen-Center kommen zwei Gruppen mit derselben Behandlung: Die einen pressen nachts die Zähne aufeinander und wachen mit müdem Kiefer auf, die anderen stört ein kantiger, breiter Unterkiefer. In beiden Fällen ist der Kaumuskel, der Masseter, kräftig ausgebildet. Ein Muskelrelaxans kann ihn entspannen. Das Muskelvolumen nimmt dann über einige Wochen ab, das Gesicht kann schmaler wirken und das Pressen nachlassen.",
      ],
      [
        "Die Injektion selbst dauert meist 15 bis 20 Minuten, vorher tastet die Ärztin oder der Arzt den Muskel ab und bittet dich, kräftig zuzubeißen. Kauen und Sprechen gehen danach normal, sehr harte Lebensmittel können sich anfangs etwas anders anfühlen. Das Ergebnis hält meist drei bis sechs Monate. Wer wegen Zähneknirschen kommt, sollte die Behandlung mit seiner Zahnärztin oder seinem Zahnarzt abstimmen, etwa wenn schon eine Aufbissschiene genutzt wird.",
      ],
      [
        "Wie die Behandlung wirkt und was sie kostet, erklären wir auf der Seite ",
        { text: "Masseter Botox: Wirkung, Ablauf und Kosten", href: MASSETER_HUB },
        ". Geht es dir vor allem um nächtliches Knirschen, lies auch ",
        { text: "Botox gegen Zähneknirschen (Bruxismus)", href: BRUXISMUS_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parkhaus Gesundbrunnen-Center und Anreise mit S- und U-Bahn",
    faqHeadline: "Masseter Botox im Gesundbrunnen-Center: Fragen vor dem Termin",
    faqs: [
      {
        question: "Wann sehe ich nach Masseter Botox ein schmaleres Gesicht?",
        answer: [
          "Die Entspannung des Muskels setzt nach einigen Tagen ein. Dass das Gesicht schmaler wirkt, siehst du meist erst nach einigen Wochen, weil der Muskel langsam an Volumen verliert. Nach etwa zwei Wochen kommst du zur Kontrolle.",
        ],
      },
      {
        question: "Kann ich nach der Behandlung normal essen?",
        answer: [
          "Ja. Die Beißkraft kann anfangs leicht reduziert sein, normales Kauen, Sprechen und Essen gehen aber weiter. Sehr zähe oder harte Speisen fühlen sich in den ersten Wochen manchmal anders an.",
        ],
      },
      {
        question: "Wo parke ich in Berlin-Gesundbrunnen?",
        answer: [
          "Im Parkhaus des Gesundbrunnen-Centers, Einfahrt über die Bellermannstraße. Laut Center kosten die ersten drei Stunden je 1,50 €, jede weitere 2,00 €, höchstens 15,00 € am Tag. Ein Ticket brauchst du nicht, das Kennzeichen wird erkannt.",
        ],
      },
    ],
  },
};

/** Standortfakten fuer Staedte ohne Lippen-Pilot (02.12.2026, Quelle je Eintrag). */
export type SeoCityFacts = {
  parking: string[];
  accessibility: string;
  serviceAreaText: string;
  serviceArea: string[];
  factsSource: string;
};

export const SEO_CITY_FACTS: Record<string, SeoCityFacts> = {
  "leipzig/hoefe-am-bruehl": {
    parking: [
      "Parkhaus Höfe am Brühl mit 820 Plätzen, Einfahrtshöhe 2,10 m",
      "Jede angefangene Stunde 2,50 €, höchstens 18,00 € am Tag",
      "Montags von 10 bis 14 Uhr eine Stunde kostenlos (an der Information einlösen)",
      "29 Behindertenparkplätze, E-Ladestation im Parkhaus",
    ],
    accessibility: "Über die Aufzüge kommst du laut Center barrierefrei in alle Bereiche.",
    serviceAreaText: "Die Höfe am Brühl liegen mitten in der Leipziger Innenstadt, der Hauptbahnhof ist wenige Gehminuten entfernt.",
    serviceArea: [],
    factsSource: "Parken laut Höfe am Brühl, Stand Dezember 2026. Angaben ohne Gewähr.",
  },
  "recklinghausen/palais-vest": {
    parking: [
      "Parkhaus Palais Vest mit über 950 Plätzen, Einfahrt über den Kaiserwall (Navi: Hermann-Bresser-Straße 10)",
      "Jede Stunde 1,50 €, höchstens 12,00 € am Tag",
      "Ohne Ticket: Das Kennzeichen wird erkannt, bezahlt wird bis 24 Stunden nach der Ausfahrt",
      "Schwerbehinderte parken während der Öffnungszeiten kostenlos (Ausweis an der Rezeption zeigen)",
    ],
    accessibility: "Behindertenparkplätze liegen im 2. und 3. Obergeschoss des Parkhauses.",
    serviceAreaText: "Das Palais Vest liegt in der Innenstadt, der Hauptbahnhof ist rund fünf Minuten zu Fuß entfernt. Am Center halten unter anderem diese Buslinien:",
    serviceArea: ["SB20", "SB23", "SB24", "214", "220", "223", "224", "230"],
    factsSource: "Parken und Buslinien laut Palais Vest, Stand Dezember 2026. Angaben ohne Gewähr.",
  },
  "duisburg/forum": {
    parking: [
      "Parkhaus Forum mit rund 600 Plätzen, Einfahrt Lenzmannstraße, Einfahrtshöhe 2,10 m",
      "Jede Stunde 2,50 €, höchstens 18,00 € am Tag",
      "Behindertenparkplätze direkt an den Eingängen in der Tiefgarage",
    ],
    accessibility: "Laut Center sind fast alle Eingänge barrierefrei, es gibt ein Behinderten-WC und einen Rollstuhlverleih.",
    serviceAreaText: "Mit der Stadtbahn kommst du ohne Umsteigen bis ins Untergeschoss des Forums:",
    serviceArea: ["Linie U79", "Linie 901", "Linie 903", "Duisburg Hbf (5 Gehminuten)"],
    factsSource: "Parken und Linien laut Forum Duisburg, Stand Dezember 2026. Angaben ohne Gewähr.",
  },
  "moenchengladbach/minto": {
    parking: [
      "Parkhaus Minto mit rund 500 Plätzen auf P5 und P6, Einfahrt Am Minto 3, Einfahrtshöhe 2,00 m",
      "Jede Stunde 1,90 € (bei hoher Auslastung 2,40 €), höchstens 10,00 € am Tag",
      "Ticketlos mit Kennzeichenerkennung",
      "Vier Ladesäulen für E-Autos auf P5 bei Eingang 5",
    ],
    accessibility: "Laut Center kommst du über die Aufzüge barrierefrei auf jede Ebene.",
    serviceAreaText: "Das Minto liegt in der Innenstadt, der Hauptbahnhof Mönchengladbach ist wenige Gehminuten entfernt.",
    serviceArea: [],
    factsSource: "Parken laut Minto, Stand Dezember 2026. Angaben ohne Gewähr.",
  },
  "aachen/aquis-plaza": {
    parking: [
      "Parkhaus Aquis Plaza mit rund 600 Plätzen, Durchfahrtshöhe höchstens 1,90 m",
      "Jede Stunde 2,00 €, höchstens 15,00 € am Tag",
      "Ladepunkte für E-Autos auf Parkdeck 2",
      "Barrierefreie Parkplätze nahe den Aufzügen",
    ],
    accessibility: "Laut Center verbinden vier Personenaufzüge alle Shopping- und Parkebenen.",
    serviceAreaText: "Direkt vor dem Center, an der Haltestelle Kaiserplatz, halten unter anderem diese Buslinien:",
    serviceArea: ["2", "3A", "3B", "4", "5", "12", "22", "25", "35"],
    factsSource: "Parken und Buslinien laut Aquis Plaza, Stand Dezember 2026. Angaben ohne Gewähr.",
  },
  "kaiserslautern/k-in-lautern": {
    parking: [
      "Parkhaus K in Lautern mit 490 Plätzen, Einfahrt Humboldtstraße, Höhe höchstens 2,00 m",
      "1. Stunde 1,30 €, 2. Stunde 1,50 €, ab der 3. Stunde 2,00 € je Stunde",
      "Geöffnet montags bis samstags von 7 bis 22 Uhr, ticketlos mit APCOA FLOW",
    ],
    accessibility: "Auf allen Parkebenen liegen Behindertenparkplätze nahe den Aufzügen, barrierefreie WCs gibt es im 2. OG.",
    serviceAreaText: "Das K in Lautern liegt in der Stadtmitte von Kaiserslautern am Fackelrondell.",
    serviceArea: [],
    factsSource: "Parken laut K in Lautern, Stand Dezember 2026. Angaben ohne Gewähr.",
  },
  "berlin/gesundbrunnencenter": {
    parking: [
      "Parkhaus Gesundbrunnen-Center mit 1.000 Plätzen, Einfahrt Bellermannstraße, Höhe höchstens 2 m",
      "1. bis 3. Stunde je 1,50 €, jede weitere 2,00 €, höchstens 15,00 € am Tag",
      "Ticketlos mit Kennzeichenerkennung, E-Ladestationen im Parkhaus",
      "Geöffnet montags bis samstags von 8 bis 22 Uhr",
    ],
    accessibility: "Laut Center gibt es barrierefreie WCs und Behindertenparkplätze nahe den Eingängen.",
    serviceAreaText: "Am Bahnhof Gesundbrunnen direkt am Center halten:",
    serviceArea: ["S1", "S2", "S25", "S26", "S41", "S42", "U8", "Regionalzüge RE3 und RE5"],
    factsSource: "Parken und Linien laut Gesundbrunnen-Center, Stand Dezember 2026. Angaben ohne Gewähr.",
  },
};

function normKey(pathKey: string | null | undefined): string {
  return String(pathKey ?? "").replace(/^\/+|\/+$/g, "");
}

/** Lokale Ergaenzung fuer diese Stadtseite oder null. */
export function seoCityExtra(
  pathKey: string | null | undefined,
  citySlug: string | null | undefined,
  locationSlug: string | null | undefined,
): SeoCityExtra | null {
  return SEO_CITY_EXTRAS[`${normKey(pathKey)}@${citySlug}/${locationSlug}`] ?? null;
}

/**
 * Standortfakten aus dem Code (Lippen-Pilot), die fuer alle Behandlungen
 * gelten: Parken, Barrierefreiheit, Einzugsgebiet, Quelle. Die Seite legt
 * Strapi-localFacts darueber (applyLocalFacts).
 */
export function cityFactsBase(citySlug: string, locationSlug: string): SeoCityContent | null {
  const key = `${citySlug}/${locationSlug}`;
  const lippen = SEO_CITY_LIPPEN[key];
  if (lippen) return lippen;
  const f = SEO_CITY_FACTS[key];
  if (!f) return null;
  // Nur die Felder, die LocalExtra zeigt; der Rest bleibt leer (kein Lippen-Pilot fuer diese Stadt).
  return {
    key, citySlug, locationSlug, city: "", district: "", center: "", metaTitle: "", metaDescription: "",
    h1: "", subline: "", intro: [], costLocal: "", whereHeadline: "", whereSteps: [], transit: [], car: [],
    parking: f.parking, accessibility: f.accessibility, factsSource: f.factsSource,
    serviceAreaText: f.serviceAreaText, serviceArea: f.serviceArea, languages: "", processLocal: "",
    profileHeadline: "", profile: [], faqs: [],
  };
}

/** Fragen als Strapi-Rich-Text fuer das gemeinsame FAQPage-Schema. */
export function extraFaqsForSchema(extra: SeoCityExtra | null) {
  return (extra?.faqs ?? []).map((f) => ({
    question: f.question,
    answer: [{ type: "paragraph", children: [{ type: "text", text: paragraphText(f.answer) }] }],
  }));
}

/** Eigener Text des Abschnitts (Einleitung + Fragen), fuer den Aehnlichkeitstest. */
export function extraOwnText(extra: SeoCityExtra): string {
  return [
    extra.headline,
    ...extra.intro.map(paragraphText),
    ...extra.faqs.flatMap((f) => [f.question, paragraphText(f.answer)]),
  ].join(" ");
}
