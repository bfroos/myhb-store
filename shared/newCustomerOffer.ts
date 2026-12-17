/**
 * Neukundenpreis fuer go.* (Ads-Modus) und die Meta-Seiten /aktion/...
 *
 * Seit 16.12.2026 (Benjamin): 25 € Startguthaben statt 20 % Neukundenrabatt.
 * Regel: Preis minus 25 €, aber nie unter 99,99 €. Behandlungen bis 99,99 €
 * zeigen nur ihren regulaeren Preis. Die Kasse der App rechnet genauso
 * (myhb-os, _startguthaben_spielraum_cents).
 *
 * Das Guthaben gibt es einmal je Person. Darum wird es nur auf den Preis EINER
 * Behandlung angerechnet, nie auf einen Preis "je Zone" oder "je weiterer ml",
 * und Preise im Fliesstext bleiben regulaer.
 */

/** Startguthaben fuer Neukunden in Cent (App: werbeangebote.start25). */
export const START_CREDIT_CENT = 2500;
/** Tiefer faellt kein Preis durch das Guthaben (App: startguthaben_mindestpreis_cents). */
export const START_CREDIT_FLOOR_CENT = 9999;
/** "25 €" mit geschuetztem Leerzeichen. */
export const START_CREDIT_LABEL = "25\u00a0€";
export const START_CREDIT_CTA = `${START_CREDIT_LABEL} Startguthaben sichern`;
export const START_CREDIT_CTA_SHORT = `${START_CREDIT_LABEL} sichern`;

/**
 * Muskelrelaxans-Seiten mit eigener Preisstruktur (Festpreis je Behandlung,
 * nicht je Zone), siehe isZoneOfferPath.
 */
const ZONE_OFFER_EXCLUDED =
  /(?:^|\/)(?:masseter|zaehneknirschen-bruxismus|hyperhidrose-starkes-schwitzen|migraenebehandlung)(?:-rabatt)?$/;

/** 1 Zone Muskelrelaxans; Seiten mit diesem ab-Preis sind Zonenseiten. */
export const ONE_ZONE_PRICE_CENT = 14999;

export type NewCustomerOffer = {
  /** Regulaerer Preis, z. B. "regulär ab 149,99 €". */
  regular: string;
  /** Preiszeile mit Sternchen: "Neukunden ab 124,99 €*". */
  heroLine: string;
  /** Fussnote fuers Seitenende: erklaert das Sternchen, nennt den regulaeren Preis. */
  pageFootnote: string;
  /** Angezeigter Neukundenpreis in Cent. */
  priceCent: number;
};

export type NewCustomerOfferInput = {
  pathKey?: string | null;
  /** priceInEuroCent || cheapestPriceInEuroCent der Behandlung. */
  priceCent?: number | null;
  isStartingPrice?: boolean | null;
};

/** Preis nach Startguthaben, nie unter 99,99 €. `null`, wenn es nichts abzuziehen gibt. */
export function newCustomerPriceCent(cent: number | null | undefined): number | null {
  if (!cent || cent <= START_CREDIT_FLOOR_CENT) return null;
  return Math.max(cent - START_CREDIT_CENT, START_CREDIT_FLOOR_CENT);
}

export function formatEuroCent(cent: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(cent / 100)
    .replace(/ /g, " ");
}

export function isZoneOfferPath(pathKey: string | null | undefined): boolean {
  if (!pathKey) return false;
  if (pathKey !== "muskelrelaxans" && !pathKey.startsWith("muskelrelaxans/"))
    return false;
  return !ZONE_OFFER_EXCLUDED.test(pathKey);
}

export function buildNewCustomerOffer(
  input: NewCustomerOfferInput,
): NewCustomerOffer | null {
  if (isSurgeryPathKey(input.pathKey)) return null;
  const nk = newCustomerPriceCent(input.priceCent);
  if (!nk) return null;
  const ab = input.isStartingPrice ? "ab " : "";
  const regular = `regulär ${ab}${formatEuroCent(input.priceCent!)}`;
  return {
    regular,
    heroLine: `Neukunden ${ab}${formatEuroCent(nk)}*`,
    pageFootnote: `${newCustomerFootnote()}, ${regular}.`,
    priceCent: nk,
  };
}

export function newCustomerFootnote(): string {
  return `*inkl. ${START_CREDIT_LABEL} Startguthaben für Neukunden (einmal je Person, 60 Tage gültig, kein Preis unter ${formatEuroCent(START_CREDIT_FLOOR_CENT)})`;
}

/** "ab 124,99 €*" fuer einen regulaeren Preis in Cent, oder `null` (dann bleibt der regulaere Preis). */
export function newCustomerPriceLabel(
  cent: number | null | undefined,
  prefix?: string | null,
): string | null {
  const nk = newCustomerPriceCent(cent);
  if (!nk) return null;
  const p = (prefix ?? "").trim();
  return `${p ? `${p} ` : ""}${formatEuroCent(nk)}*`;
}

export function isSurgeryPathKey(pathKey: unknown): boolean {
  return (
    typeof pathKey === "string" && pathKey.startsWith("schoenheitsoperationen")
  );
}

/**
 * Buchung nach „25 € Startguthaben sichern": Die App bucht das Guthaben aufs
 * Konto des Kunden (myhb-os, Tabelle werbeangebote). Geht als `?offer=` an die App (bewusst nicht
 * `?promo=` — das zeigt die App als „Rabattcode … sichern" an, und den echten
 * Code aus der Mail kennt die Website nicht).
 */
export const NEUKUNDEN_OFFER = "start25";

/**
 * Wert einer Buchung mit Startguthaben: 25 € weniger, nie unter 99,99 €.
 * Ohne Angebot oder ohne Wert bleibt alles, wie es ist.
 */
export function offerValue(
  value: number | undefined,
  offer: string | undefined,
): number | undefined {
  if (value === undefined || offer !== NEUKUNDEN_OFFER) return value;
  return (newCustomerPriceCent(Math.round(value * 100)) ?? Math.round(value * 100)) / 100;
}
