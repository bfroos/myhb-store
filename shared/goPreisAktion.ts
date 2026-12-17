/**
 * Dezember-Aktion auf den Google-Landingpages (go.*, Vorlage v2).
 *
 * Benjamin 08.12.2026: An neun Standorten gilt im Dezember
 *   - Hyaluron (ALIAXIN): je 1 ml 99,99 € (je Spritze, auch bei mehreren ml),
 *   - Faltenbehandlung mit Muskelrelaxans: 1 Zone 99,99 €.
 * Seit 16.12.2026 läuft sie nach dem 31.12. weiter ("weiterlaufen lassen").
 * Nicht mit dem Startguthaben kombinierbar (kein Preis unter 99,99 €). Ab 2
 * Zonen und bei allen anderen Behandlungen gilt das 25-€-Startguthaben.
 * Den Preis zieht die App-Kasse je Standort und Behandlungstag selbst ab
 * (myhb-os, standort_aktionen), Codes gibt es keine.
 *
 * Baut auf shared/standortAktionen.ts auf (München, berlinerDatum). München
 * hat dort einen eigenen Hinweisblock und steht hier bewusst nicht drin.
 *
 * Rechtliche Leitplanken (Wettbewerbszentrale): kein Streichpreis, kein
 * "statt", kein Prozent-Abschlag gegenueber dem regulaeren Preis, kein
 * "kostenlos"/"gratis", kein Markenname des Muskelrelaxans, keine
 * Wirkversprechen, klare Fussnote.
 *
 * Reine Funktionen ohne Nuxt-Abhaengigkeit (Unit-Tests mit node --test).
 */
import { berlinerDatum } from "./standortAktionen.ts";
import { ONE_ZONE_PRICE_CENT, formatEuroCent, isZoneOfferPath } from "./newCustomerOffer.ts";

export type GoPreisAktionArt = "hyaluron" | "zone";

export type GoPreisAktionDef = {
  id: string;
  /** "stadt/filiale" wie in der URL -> erster Aktionstag (Berliner Datum, inklusiv). */
  standorte: Readonly<Record<string, string>>;
  /** Letzter Aktionstag (Berliner Datum, inklusiv). */
  bis: string;
  preisCent: number;
  /** Kurzname fuer Chip und Preiskarte. */
  name: string;
};

export const GO_PREIS_AKTIONEN: readonly GoPreisAktionDef[] = [
  {
    id: "dezember-2026",
    standorte: {
      "aachen/aquis-plaza": "2026-12-03",
      "berlin/gesundbrunnencenter": "2026-12-03",
      "duesseldorf/duesseldorf-arcaden": "2026-12-03",
      "duisburg/forum": "2026-12-03",
      "koeln/koeln-arcaden": "2026-12-03",
      "kaiserslautern/k-in-lautern": "2026-12-07",
      "leipzig/hoefe-am-bruehl": "2026-12-07",
      "moenchengladbach/minto": "2026-12-07",
      "recklinghausen/palais-vest": "2026-12-07",
    },
    bis: "2026-12-31",
    preisCent: 9999,
    name: "Dezember-Aktion",
  },
  // Ab 01.01.2027 weiter, Laufzeit wie in der App-Kasse (standort_aktionen).
  {
    id: "aktion-2027",
    standorte: {
      "aachen/aquis-plaza": "2027-01-01",
      "berlin/gesundbrunnencenter": "2027-01-01",
      "duesseldorf/duesseldorf-arcaden": "2027-01-01",
      "duisburg/forum": "2027-01-01",
      "koeln/koeln-arcaden": "2027-01-01",
      "kaiserslautern/k-in-lautern": "2027-01-01",
      "leipzig/hoefe-am-bruehl": "2027-01-01",
      "moenchengladbach/minto": "2027-01-01",
      "recklinghausen/palais-vest": "2027-01-01",
    },
    bis: "2027-12-31",
    preisCent: 9999,
    name: "Aktion",
  },
];

export type GoPreisAktion = {
  id: string;
  art: GoPreisAktionArt;
  preisCent: number;
  /** Chip neben dem Hero-Preis, z. B. "Dezember-Aktion". */
  chip: string;
  /** Kurze Preiszeile (Hero, Leiste, Steckbrief): "ab 99,99 € je ml*" bzw. "1 Zone ab 99,99 €*". */
  preisZeile: string;
  /** Preiskarte der Aktion. */
  karte: { label: string; offer: string; note: string };
  /** Fussnote, erklaert das Sternchen. */
  fussnote: string;
  /** Nur Zonen: zweite Fussnotenzeile fuer die Guthaben-Preise ab 2 Zonen. */
  fussnoteMehrzonen?: string;
  /** Nur Zonen: Knopf, der den Guthaben-Dialog oeffnet. */
  mehrzonenKnopf?: string;
};

/** Ein Faltenbehandlungs-Zonenpfad mit 1-Zonen-Preis? (wie das Zonenangebot in newCustomerOffer.ts) */
function istZonenSeite(pathKey: string, priceCent: number | null | undefined): boolean {
  if (!isZoneOfferPath(pathKey)) return false;
  // Ohne Preisangabe zaehlt der Pfad allein; mit Preis nur Seiten "1 Zone
  // ab 149,99 €" (nicht Full Face o. ae. mit eigenem Festpreis).
  return priceCent == null || priceCent === ONE_ZONE_PRICE_CENT;
}

/**
 * Hyaluron-Seiten mit Aktion: Positivliste (Benjamin 08.12.2026). Alle
 * anderen Hyaluron-Pfade (Dekollete, Haende, Full Face, Augenringe/
 * Traenenrinne, Russian Lips, Plisseefalten, Hylase ...) bekommen das Startguthaben.
 * Kinn: jeder Pfad, der mit "kinn" beginnt (heute hyaluron/kinnkorrektur).
 */
export const GO_PREIS_AKTION_HYALURON: readonly string[] = [
  "lippen-aufspritzen",
  "lippenkorrektur",
  "jawline",
  "wangenaufbau",
  "marionettenfalten",
  "nasolabialfalte",
];

function istHyaluronSeite(pathKey: string): boolean {
  const m = /^hyaluron\/([a-z0-9-]+)$/.exec(pathKey);
  if (!m) return false;
  return GO_PREIS_AKTION_HYALURON.includes(m[1]!) || m[1]!.startsWith("kinn");
}

export function goPreisAktionArt(
  pathKey: string | null | undefined,
  priceCent?: number | null,
): GoPreisAktionArt | null {
  const key = String(pathKey ?? "")
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "")
    .replace(/-rabatt$/, "");
  if (!key) return null;
  if (istHyaluronSeite(key)) return "hyaluron";
  if (istZonenSeite(key, priceCent)) return "zone";
  return null;
}

export type GoPreisAktionInput = {
  citySlug?: string | null;
  locationSlug?: string | null;
  pathKey?: string | null;
  /** priceInEuroCent || cheapestPriceInEuroCent der Behandlung, falls bekannt. */
  priceCent?: number | null;
  jetzt?: Date;
};

/** Die Preisaktion fuer diese Seite an diesem Tag, sonst null (= Startguthaben wie ueberall). */
export function goPreisAktionFuer(
  input: GoPreisAktionInput,
  aktionen: readonly GoPreisAktionDef[] = GO_PREIS_AKTIONEN,
): GoPreisAktion | null {
  const art = goPreisAktionArt(input.pathKey, input.priceCent);
  if (!art) return null;
  const standort = `${(input.citySlug ?? "").toLowerCase()}/${(input.locationSlug ?? "").toLowerCase()}`;
  const heute = berlinerDatum(input.jetzt ?? new Date());
  const def = aktionen.find((a) => {
    const von = a.standorte[standort];
    return !!von && von <= heute && heute <= a.bis;
  });
  if (!def) return null;
  return goPreisAktionTexte(def, art);
}

/** "31.12.2026" aus "2026-12-31". */
function deDatum(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

export function goPreisAktionTexte(def: GoPreisAktionDef, art: GoPreisAktionArt): GoPreisAktion {
  const preis = formatEuroCent(def.preisCent);
  const bis = deDatum(def.bis);
  if (art === "hyaluron") {
    return {
      id: def.id,
      art,
      preisCent: def.preisCent,
      chip: def.name,
      preisZeile: `ab ${preis} je ml*`,
      karte: { label: "je 1 ml ALIAXIN", offer: `${preis}*`, note: `${def.name}, gilt je Spritze` },
      fussnote:
        `*Aktionspreis für Behandlungen bis ${bis} an diesem Standort, je 1 ml ALIAXIN (gilt je Spritze, auch bei mehreren ml). ` +
        "Nicht mit anderen Rabatten kombinierbar.",
    };
  }
  return {
    id: def.id,
    art,
    preisCent: def.preisCent,
    chip: def.name,
    preisZeile: `1 Zone ab ${preis}*`,
    karte: { label: "1 Zone", offer: `ab ${preis}*`, note: def.name },
    fussnote:
      `*Aktionspreis für Behandlungen bis ${bis} an diesem Standort, je 1 Zone Faltenbehandlung mit Muskelrelaxans. ` +
      "Nicht mit anderen Rabatten kombinierbar. Ab 2 Zonen gilt der Mehrzonenpreis.",
    fussnoteMehrzonen: "Die mit * markierten Preise ab 2 Zonen enthalten 25 € Startguthaben für Neukunden (einmal je Person, 60 Tage gültig).",
    mehrzonenKnopf: "Ab 2 Zonen: 25 € Startguthaben sichern",
  };
}

/**
 * Preiskarten der Seite waehrend der Aktion (Eingang: adsV2PriceCards mit
 * Startguthaben). Hyaluron: nur die Aktionskarte, keine Guthaben-Karten und kein
 * regulaerer Preis daneben (das waere eine Gegenueberstellung). Zonen: die
 * 1-Zonen-Karte wird zur Aktionskarte ohne regulaeren Preis, 2 und 3 Zonen
 * behalten das Startguthaben.
 */
export function goPreisAktionKarten<
  T extends { key: string; label: string; regular: string; offer: string | null; note?: string; isPackage?: boolean },
>(cards: T[], aktion: GoPreisAktion): T[] {
  const aktionsKarte = (base: Partial<T> = {}) =>
    ({ ...base, key: `aktion-${aktion.id}`, label: aktion.karte.label, offer: aktion.karte.offer, regular: "", note: aktion.karte.note }) as T;
  if (aktion.art === "hyaluron") return [aktionsKarte()];
  const ohneEineZone = cards.filter((c) => !/^1-zonen?$/.test(c.key) && c.key !== "base" && !c.isPackage);
  return [aktionsKarte(), ...ohneEineZone];
}

/** Antwort auf "Das ist mir zu teuer." waehrend der Aktion (ohne "kostenlos"). */
export function goPreisAktionPreisAntwort(aktion: GoPreisAktion): string {
  const was = aktion.art === "hyaluron" ? "je 1 ml ALIAXIN" : "für 1 Zone";
  return `Aktuell zahlst du hier ${was} ab ${formatEuroCent(aktion.preisCent)}. Lieber in Raten zahlen? Das geht über einen Gutschein.`;
}
