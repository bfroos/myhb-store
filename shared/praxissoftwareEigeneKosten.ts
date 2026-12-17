/**
 * Vergleichsrechner, Teil „Was zahlst du heute?“ (E34, myhb-app/myhb-os#4058).
 *
 * Die Praxis trägt ihre eigenen Kosten im Monat ein, wir rechnen aufs Jahr und
 * stellen MYHB daneben. Regeln aus docs/praxissoftware-auftritt.md:
 *  - Alle Felder sind freiwillig und starten leer. Wir schätzen nichts und
 *    behaupten nichts über die Kosten anderer.
 *  - Ist MYHB teurer, steht das ehrlich da (`unterschied` negativ).
 *  - Nur Posten, die unsere Software wirklich ersetzt. Bei „Abrechnung“ steht am
 *    Feld, dass wir GOÄ-Rechnungen erstellen, aber kein Factoring und kein
 *    Ausfallrisiko übernehmen (ABRECHNUNG_HINWEIS).
 * Beträge kommen in Euro aus den Feldern und gehen in Cent heraus.
 */

export type KostenFeld = "software" | "buchung" | "formulare" | "abrechnung" | "sonstiges";

export const KOSTEN_FELDER: { id: KostenFeld; name: string; hinweis?: string }[] = [
  { id: "software", name: "Praxissoftware" },
  { id: "buchung", name: "Online-Buchung" },
  { id: "formulare", name: "Formulare und Einwilligungen" },
  { id: "abrechnung", name: "Abrechnung" },
  { id: "sonstiges", name: "Sonstiges" },
];

export const ABRECHNUNG_HINWEIS =
  "MYHB erstellt deine GOÄ-Rechnungen. Factoring und das Ausfallrisiko wie bei einer Abrechnungsstelle übernehmen wir nicht.";

export type EigeneKosten = {
  /** Euro im Monat je Feld, leer = nicht angegeben */
  betraege: Partial<Record<KostenFeld, number | string | null>>;
  /** Abrechnung als Prozent vom Privatumsatz statt als Betrag */
  abrechnungProzent?: number | string | null;
  /** Privatumsatz im Monat in Euro, nur mit abrechnungProzent */
  privatumsatz?: number | string | null;
  /** true: Abrechnung über Prozent und Umsatz, sonst über den Betrag */
  abrechnungAlsProzent?: boolean;
};

export type EigenerVergleich = {
  /** keine Eingabe: das Ergebnis wird nicht gezeigt */
  leer: boolean;
  /** heutige Kosten im Monat und im Jahr, Cent */
  heuteMonat: number;
  heuteJahr: number;
  myhbJahr: number;
  /** heute minus MYHB, Cent; negativ heißt: MYHB ist teurer */
  unterschied: number;
  /** wie viele Felder ausgefüllt sind (für die Auswertung, ohne Beträge) */
  felder: number;
};

/** Zahl aus einem Feld: „1.234,50“, „89“, 89 → Euro; leer oder unsinnig → null. */
export function zahl(roh: number | string | null | undefined): number | null {
  if (roh == null) return null;
  if (typeof roh === "number") return Number.isFinite(roh) && roh >= 0 ? roh : null;
  const t = roh.trim().replace(/\s|€|%/g, "");
  if (!t) return null;
  // „1.234,50“ und „20.000“ sind deutsch geschrieben, „12.5“ ist ein Dezimalpunkt.
  const normal = t.includes(",") ? t.replace(/\./g, "").replace(",", ".")
    : /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, "") : t;
  const n = Number(normal);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

const cent = (euro: number) => Math.round(euro * 100);

/** Abrechnung im Monat in Cent, oder null, wenn nichts (vollständig) angegeben ist. */
export function abrechnungMonat(k: EigeneKosten): number | null {
  if (k.abrechnungAlsProzent) {
    const p = zahl(k.abrechnungProzent);
    const u = zahl(k.privatumsatz);
    if (p == null || u == null || p > 100) return null;
    return cent((u * p) / 100);
  }
  const b = zahl(k.betraege.abrechnung);
  return b == null ? null : cent(b);
}

/** Heutige Kosten gegen MYHB im ersten Jahr (`myhbJahr` in Cent aus vergleiche()). */
export function vergleichEigeneKosten(k: EigeneKosten, myhbJahr: number): EigenerVergleich {
  let monat = 0;
  let felder = 0;
  for (const f of KOSTEN_FELDER) {
    const wert = f.id === "abrechnung" ? abrechnungMonat(k) : (() => {
      const e = zahl(k.betraege[f.id]);
      return e == null ? null : cent(e);
    })();
    if (wert == null) continue;
    monat += wert;
    felder++;
  }
  const heuteJahr = 12 * monat;
  return { leer: felder === 0, heuteMonat: monat, heuteJahr, myhbJahr, unterschied: heuteJahr - myhbJahr, felder };
}
