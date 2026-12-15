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
const LEIPZIG = "/standorte/leipzig/hoefe-am-bruehl";
const AACHEN = "/standorte/aachen/aquis-plaza";
const DUESSELDORF = "/standorte/duesseldorf/duesseldorf-arcaden";
const KOELN_BOTOX = "/standorte/koeln/koeln-arcaden/botox";
const ZORNESFALTE_HUB = "/behandlungen/botox/zornesfalte";
const DREI_ZONEN_HUB = "/behandlungen/botox/3-zonen-botox-preise";
const JAWLINE_HUB = "/behandlungen/hyaluron/jawline";
const KINN_HUB = "/behandlungen/hyaluron/kinnkorrektur";
const WANGEN_HUB = "/behandlungen/hyaluron/wangenaufbau";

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
  // 15.12.2026, Runde 1 (#346/#396): Seiten, die schon gut ranken. Der
  // Strapi-Text bleibt, der Abschnitt beantwortet Fragen, die dort fehlen.
  // Lippen Leipzig bewusst ohne Kosten: dafuer soll der Hub ranken.
  "hyaluron/lippen-aufspritzen@leipzig/hoefe-am-bruehl": {
    key: "hyaluron/lippen-aufspritzen@leipzig/hoefe-am-bruehl",
    pathKey: "hyaluron/lippen-aufspritzen",
    citySlug: "leipzig",
    locationSlug: "hoefe-am-bruehl",
    hubPath: LIPPEN_HUB,
    headline: "Das erste Mal Lippen aufspritzen in Leipzig: so bereitest du dich vor",
    intro: [
      [
        "Überleg dir vor dem Termin, was dich an deinen Lippen stört: zu wenig Volumen, eine unscharfe Kontur oder ein Unterschied zwischen links und rechts? Je genauer du das beschreiben kannst, desto leichter wird das Gespräch. Fotos von dir selbst aus früheren Jahren helfen dabei oft mehr als Bilder von fremden Lippen, denn Form und Breite deines Mundes geben vor, was natürlich wirkt.",
      ],
      [
        "Komm möglichst ungeschminkt zu uns in die Höfe am Brühl. Sag der Ärztin oder dem Arzt, welche Medikamente du nimmst und ob deine Lippen schon einmal behandelt wurden. Wer mit der Bahn aus dem Umland anreist, hat es vom Leipziger Hauptbahnhof nicht weit: Wir sind nur wenige Gehminuten entfernt, auf Ebene −1 neben LIDL.",
      ],
      [
        "Du möchtest mehr Höhe statt mehr Fülle? Dann schau dir ",
        { text: "Russian Lips in Leipzig", href: `${LEIPZIG}/hyaluron/russian-lips` },
        " an. Ganz ohne Volumen arbeitet der ",
        { text: "Lip Flip", href: `${LEIPZIG}/botox/lipflip` },
        ". Alles Grundsätzliche zu Menge, Haltbarkeit und Risiken steht auf der Seite ",
        { text: "Lippen aufspritzen mit Hyaluron", href: LIPPEN_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parkhaus und Anreise zu den Höfen am Brühl",
    faqHeadline: "Lippen aufspritzen in Leipzig: Fragen vor dem ersten Termin",
    faqs: [
      {
        question: "Ich bekomme öfter Lippenherpes. Kann ich mir trotzdem die Lippen aufspritzen lassen?",
        answer: [
          "Bei einem akuten Herpes wird nicht behandelt, dann verschieben wir den Termin. Wenn du früher schon öfter Herpes hattest, sag das unbedingt im Vorgespräch. Die Ärztin oder der Arzt entscheidet dann, ob und wann eine Behandlung infrage kommt.",
        ],
      },
      {
        question: "Kann ich nach der Behandlung mit der Bahn nach Hause fahren?",
        answer: [
          "Ja, in der Regel spricht nichts dagegen. Deine Lippen können direkt danach geschwollen und gerötet sein. Wenn dich das stört, leg den Termin auf einen Tag, an dem du anschließend nichts mehr vorhast.",
        ],
      },
      {
        question: "Wann sollte ich vor einer Hochzeit oder einem Fotoshooting kommen?",
        answer: [
          "Plane mindestens zwei, besser drei Wochen ein. Nach etwa 10 bis 14 Tagen lässt sich das Ergebnis beurteilen, und danach ist noch Zeit, falls bei der Kontrolle etwas angepasst wird.",
        ],
      },
    ],
  },
  "hyaluron@leipzig/hoefe-am-bruehl": {
    key: "hyaluron@leipzig/hoefe-am-bruehl",
    pathKey: "hyaluron",
    citySlug: "leipzig",
    locationSlug: "hoefe-am-bruehl",
    hubPath: HYALURON_HUB,
    headline: "Hyaluron-Unterspritzung in Leipzig: Welcher Bereich zuerst?",
    intro: [
      [
        "Die Stelle, die dir im Spiegel auffällt, ist nicht immer die Ursache. Eine Falte neben der Nase kann tiefer wirken, weil der Wange darüber Volumen fehlt. Ein weiches Profil liegt manchmal am Kinn und nicht am Kiefer. In unserer Lounge in den Höfen am Brühl wird deshalb zuerst das ganze Gesicht angeschaut, von vorn und von der Seite.",
      ],
      [
        "Danach legt ihr eine Reihenfolge fest. Oft ist es sinnvoll, mit einem Bereich zu beginnen und das Ergebnis abzuwarten, bevor der nächste folgt. So siehst du in Ruhe, was sich verändert, und brauchst am Ende vielleicht weniger Hyaluron als gedacht.",
      ],
      [
        "Wenn du dich vorab einlesen möchtest: ",
        { text: "Nasolabialfalte", href: `${LEIPZIG}/hyaluron/nasolabialfalte` },
        ", ",
        { text: "Wangenaufbau", href: `${LEIPZIG}/hyaluron/wangenaufbau` },
        ", ",
        { text: "Jawline", href: `${LEIPZIG}/hyaluron/jawline` },
        " und ",
        { text: "Lippen aufspritzen in Leipzig", href: `${LEIPZIG}/hyaluron/lippen-aufspritzen` },
        " haben eigene Seiten. Die Preise findest du unter ",
        { text: "Hyaluron Kosten", href: HYALURON_KOSTEN },
        ", Wirkung und Risiken auf der Seite ",
        { text: "Hyaluron-Behandlung beim Arzt", href: HYALURON_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parkhaus und Anreise zu den Höfen am Brühl",
    faqHeadline: "Hyaluron in Leipzig: Fragen zur Planung",
    faqs: [
      {
        question: "Kann ich mehrere Bereiche an einem Termin behandeln lassen?",
        answer: [
          "Das ist möglich, wenn es ärztlich sinnvoll ist. Je mehr Bereiche behandelt werden, desto mehr Schwellungen können gleichzeitig auftreten. Deshalb wird manchmal bewusst auf zwei Termine verteilt.",
        ],
      },
      {
        question: "Muss ich blutverdünnende Medikamente vorher absetzen?",
        answer: [
          "Setz nichts auf eigene Faust ab. Sag uns im Vorgespräch, was du nimmst, auch wenn es nur gelegentlich Aspirin ist. Das Risiko für blaue Flecken kann dadurch höher sein, und die Ärztin oder der Arzt bespricht mit dir, was das für die Behandlung bedeutet.",
        ],
      },
      {
        question: "Wo finde ich die Lounge in den Höfen am Brühl?",
        answer: [
          "Auf Ebene −1 neben LIDL. Vom Leipziger Hauptbahnhof läufst du nur wenige Minuten. Geöffnet haben wir montags bis samstags von 10 bis 20 Uhr.",
        ],
      },
    ],
  },
  "hyaluron@aachen/aquis-plaza": {
    key: "hyaluron@aachen/aquis-plaza",
    pathKey: "hyaluron",
    citySlug: "aachen",
    locationSlug: "aquis-plaza",
    hubPath: HYALURON_HUB,
    headline: "Filler in Aachen: gut zu wissen, wenn du schon einmal behandelt wurdest",
    intro: [
      [
        "Filler und Hyaluron meinen bei uns dasselbe: ein Gel aus Hyaluronsäure, das Volumen gibt oder eine Falte von unten anhebt. Hast du so eine Behandlung schon hinter dir, ist das für die Planung im Aquis Plaza wichtig. Hyaluron baut sich langsam ab, und Reste können länger im Gewebe bleiben, als man von außen sieht.",
      ],
      [
        "Bring deshalb mit, was du noch hast: den Namen des Präparats, die Menge und das ungefähre Datum. Viele Praxen geben dafür einen kleinen Pass mit. Fehlt er, ist das kein Hindernis. Die Ärztin oder der Arzt tastet den Bereich ab und bespricht mit dir, ob aufgefrischt, abgewartet oder vorhandenes Hyaluron zuerst ",
        { text: "mit Hylase aufgelöst", href: `${AACHEN}/hyaluron/hylase` },
        " werden sollte.",
      ],
      [
        "Eigene Seiten gibt es für Aachen zu den Themen ",
        { text: "Nasolabialfalte", href: `${AACHEN}/hyaluron/nasolabialfalte` },
        ", ",
        { text: "Kinnkorrektur", href: `${AACHEN}/hyaluron/kinnkorrektur` },
        " und ",
        { text: "Lippen aufspritzen", href: `${AACHEN}/hyaluron/lippen-aufspritzen` },
        ". Was die Bereiche kosten, steht unter ",
        { text: "Hyaluron Kosten", href: HYALURON_KOSTEN },
        ". Wie Hyaluron wirkt und für wen es nicht geeignet ist, erklärt die Seite ",
        { text: "Hyaluron-Behandlung beim Arzt", href: HYALURON_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parkhaus Aquis Plaza und Anreise mit dem Bus",
    faqHeadline: "Hyaluron im Aquis Plaza: Fragen zu Filler und Termin",
    faqs: [
      {
        question: "Könnt ihr eine Filler-Behandlung aus einer anderen Praxis korrigieren?",
        answer: [
          "Häufig ja, aber nicht immer am selben Tag. Zuerst wird untersucht, was gespritzt wurde und wo es liegt. Handelt es sich um Hyaluron, lässt es sich mit dem Enzym Hylase auflösen. Andere Filler können damit nicht entfernt werden.",
        ],
      },
      {
        question: "Ich arbeite bis 17 Uhr. Wann kann ich in Aachen kommen?",
        answer: [
          "Montags bis donnerstags haben wir bis 18 Uhr geöffnet, das kann knapp werden. Entspannter sind der Freitag bis 19 Uhr oder der Samstag von 11 bis 19 Uhr. Buch am besten vorher einen Termin.",
        ],
      },
      {
        question: "Woran merke ich, dass eine Auffrischung sinnvoll ist?",
        answer: [
          "Wenn Volumen oder Kontur sichtbar nachlassen. Einen festen Rhythmus gibt es nicht, weil jeder Körper Hyaluron unterschiedlich schnell abbaut. Ein Vergleich mit Fotos vom letzten Termin hilft bei der Entscheidung.",
        ],
      },
    ],
  },
  "botox/zornesfalte@berlin/gesundbrunnencenter": {
    key: "botox/zornesfalte@berlin/gesundbrunnencenter",
    pathKey: "botox/zornesfalte",
    citySlug: "berlin",
    locationSlug: "gesundbrunnencenter",
    hubPath: ZORNESFALTE_HUB,
    headline: "Zornesfalte in Berlin behandeln: Mimikfalte oder schon eingeprägt?",
    intro: [
      [
        "Ein einfacher Test vor dem Spiegel zeigt dir, womit du es zu tun hast. Zieh die Augenbrauen zusammen und entspann das Gesicht danach wieder. Verschwinden die Linien, ist vor allem der Muskel beteiligt. Genau dort setzt das Muskelrelaxans an. Bleibt auch in Ruhe eine Kerbe zu sehen, hat sich die Falte schon in die Haut eingeprägt. Sie kann dann weicher werden, ist danach aber meist nicht ganz weg.",
      ],
      [
        "Beim Lesen am Bildschirm zieht man leicht unbewusst die Brauen zusammen und merkt es erst in der Videokonferenz oder auf einem Foto. Im Gesundbrunnen-Center bittet dich die Ärztin oder der Arzt deshalb, mehrmals böse zu schauen und wieder locker zu lassen. So wird sichtbar, welche Muskeln ziehen und ob beide Seiten gleich stark sind.",
      ],
      [
        "Ziehen sich auch quer über die Stirn Linien, lies zusätzlich die Seite zur ",
        { text: "Stirnfalte in Berlin", href: `${BERLIN}/botox/stirnfalte` },
        ". Ablauf, Risiken und Gegenanzeigen findest du unter ",
        { text: "Zornesfalte mit Botox behandeln", href: ZORNESFALTE_HUB },
        ", die Preise aller Zonen unter ",
        { text: "Botox Kosten", href: BOTOX_KOSTEN },
        ".",
      ],
    ],
    factsHeadline: "Parkhaus Gesundbrunnen-Center und Anreise mit S- und U-Bahn",
    faqHeadline: "Zornesfalte in Berlin: Fragen aus dem Alltag",
    faqs: [
      {
        question: "Kann ich nach der Behandlung gleich zurück ins Büro?",
        answer: [
          "Meist ja. Die Behandlung dauert 15 bis 20 Minuten. Kleine rote Punkte an den Einstichstellen können noch eine Weile zu sehen sein. Mit Sport und Make-up im behandelten Bereich wartest du besser 48 Stunden.",
        ],
      },
      {
        question: "Warum ist meine Zornesfalte auf einer Seite tiefer?",
        answer: [
          "Das ist häufig, denn kaum jemand bewegt beide Gesichtshälften genau gleich. Die Ärztin oder der Arzt kann die Menge je Seite anpassen. Ganz symmetrisch muss und wird ein Gesicht dadurch nicht.",
        ],
      },
      {
        question: "Was passiert, wenn ich die Behandlung nicht wiederhole?",
        answer: [
          "Die Wirkung lässt nach einigen Monaten nach, und der Muskel bewegt sich wieder wie vorher. Du kannst also jederzeit aufhören oder länger pausieren.",
        ],
      },
    ],
  },
  "botox/zornesfalte@koeln/koeln-arcaden": {
    key: "botox/zornesfalte@koeln/koeln-arcaden",
    pathKey: "botox/zornesfalte",
    citySlug: "koeln",
    locationSlug: "koeln-arcaden",
    hubPath: ZORNESFALTE_HUB,
    headline: "Zornesfalte in Köln: eine Zone oder besser mehrere?",
    intro: [
      [
        "„Du siehst müde aus“ oder „Bist du sauer?“: Wer solche Sätze öfter hört, obwohl es ihm gut geht, hat vielleicht nur einen kräftigen Muskel zwischen den Augenbrauen. Wer ausschließlich diese Stelle loswerden möchte, kommt in unserer Lounge in Kalk häufig mit einer einzigen Zone aus.",
      ],
      [
        "Anders sieht es aus, wenn du beim Reden zugleich die Stirn hochziehst. Dann arbeiten mehrere Muskeln gegeneinander: Die einen ziehen die Brauen nach unten, die anderen heben sie an. Wird nur eine Seite dieses Zusammenspiels entspannt, kann sich die Höhe der Augenbrauen leicht verändern. In den Köln Arcaden schaut sich die Ärztin oder der Arzt deshalb immer die ganze obere Gesichtshälfte an, auch wenn am Ende nur die Zornesfalte behandelt wird.",
      ],
      [
        "Sollen Stirn und Krähenfüße dazukommen, ist die Seite ",
        { text: "3 Zonen Botox in Köln", href: `${KOELN_BOTOX}/3-zonen-botox-preise` },
        " der richtige Einstieg. Wie die Behandlung wirkt und wann davon abgeraten wird, steht unter ",
        { text: "Zornesfalte mit Botox behandeln", href: ZORNESFALTE_HUB },
        ". Alle Preise findest du unter ",
        { text: "Botox Kosten", href: BOTOX_KOSTEN },
        ".",
      ],
    ],
    factsHeadline: "Parken, Barrierefreiheit und Anreise aus dem Umland",
    faqHeadline: "Zornesfalte in den Köln Arcaden: Fragen vor der Entscheidung",
    faqs: [
      {
        question: "Kann ich mit einer Zone anfangen und später erweitern?",
        answer: [
          "Ja. Das ist sogar ein guter Weg, wenn du noch unsicher bist. Nach etwa zwei Wochen siehst du, wie dein Gesicht auf die erste Behandlung reagiert, und kannst bei der Kontrolle besprechen, ob eine weitere Zone sinnvoll ist.",
        ],
      },
      {
        question: "Kann ich nach der Behandlung noch böse gucken?",
        answer: [
          "Weniger stark als vorher, denn genau diese Bewegung wird gedämpft. Lachen, Sprechen und Augen schließen sind davon normalerweise nicht betroffen. Wie viel Beweglichkeit bleiben soll, besprichst du vorher.",
        ],
      },
      {
        question: "Hilft Hyaluron besser gegen eine tiefe Zornesfalte?",
        answer: [
          "Nicht als erster Schritt. Zuerst wird in der Regel der Muskel entspannt. Ob danach überhaupt noch etwas aufgefüllt werden sollte, beurteilt die Ärztin oder der Arzt, denn Hyaluron zwischen den Augenbrauen birgt ein erhöhtes Risiko für die Blutgefäße.",
        ],
      },
    ],
  },
  "hyaluron/jawline@berlin/gesundbrunnencenter": {
    key: "hyaluron/jawline@berlin/gesundbrunnencenter",
    pathKey: "hyaluron/jawline",
    citySlug: "berlin",
    locationSlug: "gesundbrunnencenter",
    hubPath: JAWLINE_HUB,
    headline: "Jawline in Berlin: erst klären, warum die Kontur fehlt",
    intro: [
      [
        "Eine weiche Kieferlinie kann vier Gründe haben: wenig Knochenvorsprung, ein Fettpolster unter dem Kinn, nachlassende Spannung der Haut oder ein kräftiger Kaumuskel, der das Gesicht breit macht. Hyaluron hilft vor allem beim ersten Punkt. Es baut am Kieferrand eine klarere Kante auf und kann kleine Unterbrechungen der Linie ausgleichen.",
      ],
      [
        "Bei den anderen Ursachen kommen eher andere Wege infrage. Für ein kleines Fettpolster gibt es die ",
        { text: "Fettwegspritze am Doppelkinn", href: `${BERLIN}/fettwegspritze/lemon-bottle-doppelkinn` },
        ", bei einem starken Kaumuskel ",
        { text: "Masseter Botox", href: `${BERLIN}/botox/masseter` },
        ". Ist die Haut deutlich erschlafft, sagen wir dir im Gesundbrunnen-Center offen, dass eine Unterspritzung allein wenig bringt.",
      ],
      [
        "Manchmal reicht es auch, das Kinn etwas zu betonen, damit der Kiefer definierter aussieht. Mehr dazu auf der Seite ",
        { text: "Kinnkorrektur in Berlin", href: `${BERLIN}/hyaluron/kinnkorrektur` },
        ". Technik, Haltbarkeit und Risiken beschreibt die Seite ",
        { text: "Jawline unterspritzen", href: JAWLINE_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parkhaus Gesundbrunnen-Center und Anreise mit S- und U-Bahn",
    faqHeadline: "Jawline-Filler im Gesundbrunnen-Center: Fragen und Grenzen",
    faqs: [
      {
        question: "Unterscheidet sich die Behandlung bei Männern und Frauen?",
        answer: [
          "Die Technik ist ähnlich, das Ziel oft nicht. Männer wünschen sich häufiger einen kantigen Kieferwinkel, Frauen eher einen sanften Übergang zum Kinn. Entscheidend ist, was zu deinem Gesicht passt, nicht eine Regel.",
        ],
      },
      {
        question: "Worauf sollte ich nach der Jawline-Behandlung achten?",
        answer: [
          "Vermeide 48 Stunden lang anstrengenden Sport und etwa eine Woche Sauna und starke Sonne. Drück oder massiere den Kiefer nicht, solange er noch empfindlich ist, außer die Ärztin oder der Arzt rät dir dazu.",
        ],
      },
      {
        question: "Wann ratet ihr von einer Jawline-Unterspritzung ab?",
        answer: [
          "Zum Beispiel bei einer Entzündung im Behandlungsbereich, in der Schwangerschaft und Stillzeit oder wenn das gewünschte Ergebnis mit Hyaluron nicht erreichbar ist. Auch wenn schon viel Filler im Gesicht liegt, kann Abwarten die bessere Empfehlung sein.",
        ],
      },
    ],
  },
  "hyaluron/kinnkorrektur@berlin/gesundbrunnencenter": {
    key: "hyaluron/kinnkorrektur@berlin/gesundbrunnencenter",
    pathKey: "hyaluron/kinnkorrektur",
    citySlug: "berlin",
    locationSlug: "gesundbrunnencenter",
    hubPath: KINN_HUB,
    headline: "Kinn unterspritzen in Berlin: Das Profil entscheidet",
    intro: [
      [
        "Von vorn fällt ein kleines Kinn kaum auf, von der Seite schon. Deshalb beginnt die Kinnkorrektur bei uns in Gesundbrunnen mit dem Blick auf dein Profil: Wie stehen Stirn, Nase, Lippen und Kinn zueinander? Schon wenig Hyaluron kann diese Linie verändern. Dadurch wirkt manchmal sogar die Nase kleiner, obwohl an ihr nichts gemacht wurde.",
      ],
      [
        "Mach vorab am besten ein Foto von der Seite, mit geradem Blick und geschlossenem Mund. Daran lässt sich gut besprechen, ob das Kinn länger, spitzer oder nur etwas weiter vorn sein soll. Liegt es weit zurück oder passt der Biss nicht, kann eine Unterspritzung das nur optisch abmildern. Dann ist eine Praxis für Kieferorthopädie oder Kieferchirurgie die richtige Adresse.",
      ],
      [
        "Wirkt dein Kinn eher unruhig und gepunktet, ist nicht fehlendes Volumen das Thema, sondern ein aktiver Muskel: Dafür gibt es die Seite ",
        { text: "Erdbeerkinn in Berlin", href: `${BERLIN}/botox/erdbeerkinn` },
        ". Geht es dir um den Mund, lies bei ",
        { text: "Lippen aufspritzen in Berlin", href: `${BERLIN}/hyaluron/lippen-aufspritzen` },
        " weiter. Ablauf und Risiken stehen unter ",
        { text: "Kinnkorrektur mit Hyaluron", href: KINN_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parkhaus Gesundbrunnen-Center und Anreise mit S- und U-Bahn",
    faqHeadline: "Kinnkorrektur im Gesundbrunnen-Center: Fragen zum Ergebnis",
    faqs: [
      {
        question: "Kann Hyaluron ein fliehendes Kinn ausgleichen?",
        answer: [
          "Ein leicht zurückliegendes Kinn lässt sich oft sichtbar nach vorn bringen. Bei einer stärkeren Fehlstellung des Kiefers reicht Hyaluron nicht aus. Was bei dir realistisch ist, zeigt die ärztliche Untersuchung.",
        ],
      },
      {
        question: "Kann ich das Ergebnis vorher sehen?",
        answer: [
          "Eine sichere Vorschau gibt es nicht. Auf deinem Profilfoto kann die Ärztin oder der Arzt aber zeigen, wo aufgebaut würde. Außerdem lässt sich mit wenig beginnen und später ergänzen.",
        ],
      },
      {
        question: "Fühlt sich das Kinn nach der Behandlung anders an?",
        answer: [
          "In den ersten Tagen kann es fester oder druckempfindlich sein. Das lässt in der Regel nach, wenn die Schwellung abklingt. Starke oder zunehmende Schmerzen und helle oder bläuliche Verfärbungen der Haut sind nicht normal, melde dich dann sofort bei uns.",
        ],
      },
    ],
  },
  "hyaluron/wangenaufbau@berlin/gesundbrunnencenter": {
    key: "hyaluron/wangenaufbau@berlin/gesundbrunnencenter",
    pathKey: "hyaluron/wangenaufbau",
    citySlug: "berlin",
    locationSlug: "gesundbrunnencenter",
    hubPath: WANGEN_HUB,
    headline: "Wangenaufbau in Berlin: für hohle Wangen oder mehr Wangenknochen?",
    intro: [
      [
        "Hinter dem Wunsch nach volleren Wangen stecken zwei verschiedene Ziele. Die einen finden ihr Gesicht eingefallen, etwa nach einer Gewichtsabnahme oder mit den Jahren. Die anderen möchten die Wangenknochen stärker betonen. Das Hyaluron kommt dabei an unterschiedliche Stellen: einmal in die Vertiefung unterhalb des Jochbeins, einmal oben auf den Knochen.",
      ],
      [
        "Zeig im Gesundbrunnen-Center am besten mit dem Finger, welche Stelle dich stört, und zwar im Sitzen und bei Tageslicht. Im Liegen verteilt sich das Gewebe anders. Wenn dein Gewicht sich gerade noch stark verändert, kann es sinnvoll sein, mit dem Aufbau zu warten, bis es eine Weile stabil ist.",
      ],
      [
        "Mehr Volumen in der Wange kann auch die Falte neben der Nase etwas entlasten. Ob das bei dir reicht oder die ",
        { text: "Nasolabialfalte", href: `${BERLIN}/hyaluron/nasolabialfalte` },
        " selbst behandelt wird, klärt das Gespräch. Wie die Behandlung abläuft und welche Risiken sie hat, liest du auf der Seite ",
        { text: "Wangenaufbau mit Hyaluron", href: WANGEN_HUB },
        ", die Preise stehen unter ",
        { text: "Hyaluron Kosten", href: HYALURON_KOSTEN },
        ".",
      ],
    ],
    factsHeadline: "Parkhaus Gesundbrunnen-Center und Anreise mit S- und U-Bahn",
    faqHeadline: "Wangen aufspritzen im Gesundbrunnen-Center: Fragen vor dem Termin",
    faqs: [
      {
        question: "Hilft ein Wangenaufbau nach starkem Gewichtsverlust?",
        answer: [
          "Er kann verlorenes Volumen teilweise ersetzen und das Gesicht frischer wirken lassen. Überschüssige Haut strafft er nicht. Wie viel sich erreichen lässt, hängt davon ab, wie fest deine Haut noch ist.",
        ],
      },
      {
        question: "Darf ich nach der Behandlung auf der Seite schlafen?",
        answer: [
          "Versuch in den ersten Nächten, auf dem Rücken zu schlafen, damit kein Druck auf die Wangen kommt. Wenn du dich im Schlaf drehst, ist das kein Grund zur Sorge. Massieren solltest du die Stellen nicht.",
        ],
      },
      {
        question: "Sieht man beim Lachen, dass die Wangen aufgefüllt sind?",
        answer: [
          "Bei zu viel Hyaluron kann das passieren, weil sich die Wange beim Lachen ohnehin nach oben schiebt. Deshalb wird die Wange auch in Bewegung beurteilt und lieber in kleinen Schritten aufgebaut.",
        ],
      },
    ],
  },
  "botox/3-zonen-botox-preise@duesseldorf/duesseldorf-arcaden": {
    key: "botox/3-zonen-botox-preise@duesseldorf/duesseldorf-arcaden",
    pathKey: "botox/3-zonen-botox-preise",
    citySlug: "duesseldorf",
    locationSlug: "duesseldorf-arcaden",
    hubPath: DREI_ZONEN_HUB,
    headline: "3 Zonen Botox in Düsseldorf: Brauchst du wirklich alle drei?",
    intro: [
      [
        "Mit den drei Zonen sind Stirn, Zornesfalte und Krähenfüße gemeint. Zusammen decken sie die obere Gesichtshälfte ab. Trotzdem braucht nicht jeder alle drei. Wer viel lacht und kaum die Stirn runzelt, ist mit den Krähenfüßen allein oft gut bedient. Wer am Bildschirm ständig die Brauen zusammenzieht, denkt eher über Zornesfalte und Stirn nach.",
      ],
      [
        "In den Düsseldorf Arcaden gehst du mit der Ärztin oder dem Arzt jede Zone einzeln durch: Was bewegt sich, was davon stört dich, und was gehört zu deinem Ausdruck? Erst daraus ergibt sich die Zahl der Zonen. Werden alle drei gemeinsam behandelt, lässt sich die Dosis gut aufeinander abstimmen, und du hast nur einen Termin.",
      ],
      [
        "Zum Einlesen: ",
        { text: "Stirnfalte", href: `${DUESSELDORF}/botox/stirnfalte` },
        ", ",
        { text: "Zornesfalte", href: `${DUESSELDORF}/botox/zornesfalte` },
        " und ",
        { text: "Krähenfüße in Düsseldorf", href: `${DUESSELDORF}/botox/kraehenfuesse` },
        ". Was eine, zwei oder drei Zonen kosten, zeigt die Übersicht ",
        { text: "Botox Kosten", href: BOTOX_KOSTEN },
        ". Grundlagen und Risiken stehen unter ",
        { text: "3 Zonen Botox", href: DREI_ZONEN_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parkhaus, Bahn und Anreise vom Niederrhein",
    faqHeadline: "3 Zonen in den Düsseldorf Arcaden: Fragen zur Auswahl",
    faqs: [
      {
        question: "Kann ich auch nur zwei der drei Zonen behandeln lassen?",
        answer: [
          "Ja. Häufig werden Stirn und Zornesfalte zusammen behandelt, weil die Muskeln dort eng zusammenspielen. Welche Kombination bei dir passt, hängt von deiner Mimik ab.",
        ],
      },
      {
        question: "Wann kann ich wieder am Rhein joggen?",
        answer: [
          "Gönn dir 48 Stunden Pause vom Sport. Auf Sauna und intensive Sonne verzichtest du besser etwa eine Woche.",
        ],
      },
      {
        question: "Lassen alle drei Zonen gleichzeitig nach?",
        answer: [
          "Nicht unbedingt. Kräftige oder viel bewegte Muskeln werden oft früher wieder aktiv. Beim nächsten Termin muss deshalb nicht automatisch alles wiederholt werden.",
        ],
      },
    ],
  },
  "botox/3-zonen-botox-preise@koeln/koeln-arcaden": {
    key: "botox/3-zonen-botox-preise@koeln/koeln-arcaden",
    pathKey: "botox/3-zonen-botox-preise",
    citySlug: "koeln",
    locationSlug: "koeln-arcaden",
    hubPath: DREI_ZONEN_HUB,
    headline: "Botox für 3 Zonen in Köln: was beim Termin passiert",
    intro: [
      [
        "Du kommst in den Köln Arcaden auf Ebene −1 an, meldest dich am Empfang und füllst den Fragebogen zu Gesundheit und Medikamenten aus. Im Behandlungsraum sollst du dann Grimassen schneiden: Brauen hoch, Brauen zusammen, kräftig lächeln. Was albern aussieht, ist der wichtigste Teil, denn so erkennt die Ärztin oder der Arzt, wo deine Muskeln am stärksten ziehen.",
      ],
      [
        "Anschließend werden die Punkte festgelegt und mit einer sehr feinen Nadel behandelt. Für Stirn, Zornesfalte und Krähenfüße zusammen dauert das etwa 15 bis 20 Minuten. Danach kannst du aufstehen und gehen. Zu sehen ist zunächst nichts, außer vielleicht kleinen Rötungen. Erste Veränderungen bemerkst du meist nach drei bis sieben Tagen.",
      ],
      [
        "Dir geht es nur um eine Stelle? Dann lies bei ",
        { text: "Stirnfalte", href: `${KOELN_BOTOX}/stirnfalte` },
        ", ",
        { text: "Zornesfalte", href: `${KOELN_BOTOX}/zornesfalte` },
        " oder ",
        { text: "Krähenfüße in Köln", href: `${KOELN_BOTOX}/kraehenfuesse` },
        " weiter. Die Preise je Zonenzahl stehen unter ",
        { text: "Botox Kosten", href: BOTOX_KOSTEN },
        ", mögliche Nebenwirkungen unter ",
        { text: "3 Zonen Botox", href: DREI_ZONEN_HUB },
        ".",
      ],
    ],
    factsHeadline: "Parken, Barrierefreiheit und Anreise aus dem Umland",
    faqHeadline: "3 Zonen in den Köln Arcaden: Fragen zum Termin",
    faqs: [
      {
        question: "Was ist der Unterschied zwischen 3 Zonen und Full Face Botox?",
        answer: [
          "Die drei Zonen Stirn, Zornesfalte und Krähenfüße betreffen nur die obere Gesichtshälfte. Bei ",
          { text: "Full Face Botox", href: `${KOELN_BOTOX}/full-face-botox` },
          " wählst du mit der Ärztin oder dem Arzt fünf Zonen aus, zum Beispiel zusätzlich Browlift oder Erdbeerkinn. Dafür solltest du 40 bis 60 Minuten einplanen.",
        ],
      },
      {
        question: "Soll ich geschminkt zum Termin kommen?",
        answer: [
          "Besser ungeschminkt, zumindest an Stirn und Augen. Nach der Behandlung solltest du an diesen Stellen 48 Stunden lang kein Make-up auftragen.",
        ],
      },
      {
        question: "Was muss ich beim Vorgespräch angeben?",
        answer: [
          "Alle Medikamente, Allergien, Muskel- und Nervenerkrankungen und ob du schwanger bist oder stillst. Auch frühere Botox-Behandlungen sind wichtig, am besten mit ungefährem Datum. In manchen Fällen darf nicht behandelt werden.",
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
