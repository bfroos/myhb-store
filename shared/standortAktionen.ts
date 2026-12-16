/**
 * Aktionshinweis auf den Seiten einzelner Filialen (Standortseite und ihre
 * Behandlungsseiten, www und go.).
 *
 * Anlass: Eröffnung München am 15.12.2026. Benjamin 08.12.2026: „in München
 * alle Landingpages mit der Dezember-Aktion direkt: 1 Zone für 99,99 und 1 ml
 * für 99,99“. Den Preis zieht die App-Kasse ab (myhb-os, standort_aktionen,
 * Welle 3), die Seite kündigt ihn nur an.
 *
 * Wortwahl wie in der Dezember-Mail (Michael 02.12.): „1 Zone ODER 1 ml“,
 * vor jedem Preis „ab“, kein Streichpreis. Markenname des Muskelrelaxans nur
 * auf www (`headlineWww`), nicht auf go.
 *
 * Reine Funktionen ohne Nuxt-Abhängigkeit (Unit-Tests mit node --test).
 */

export type StandortAktion = {
  id: string;
  /** "stadt/filiale" wie in der URL, klein geschrieben. */
  standort: string;
  /** Erster und letzter Tag, an dem der Hinweis erscheint (Berliner Datum, inklusiv). */
  zeigenVon: string;
  zeigenBis: string;
  /** Kleine Zeile über der Überschrift, z. B. „Eröffnungs-Aktion · 15.–31. Dezember“. */
  eyebrow?: string;
  headline: string;
  /**
   * Überschrift für www, darf „Botox®“ nennen (Benjamin 11.12.2026). Auf go.
   * gilt weiter `headline` ohne Markennamen (Google-Ads-Regel, adsTerms.ts).
   */
  headlineWww?: string;
  /** Preis groß neben/unter der Überschrift, z. B. „ab 99,99 €“. */
  preis?: string;
  text: string;
};

export const STANDORT_AKTIONEN: readonly StandortAktion[] = [
  {
    id: "dezember-2026-muenchen",
    standort: "muenchen/douglas-flagship",
    zeigenVon: "2026-12-08",
    zeigenBis: "2026-12-31",
    eyebrow: "Eröffnungs-Aktion München · 15.–31. Dezember",
    headline: "1 Zone Faltenbehandlung oder 1 ml Hyaluron (ALIAXIN)",
    headlineWww: "1 Zone Botox® oder 1 ml Hyaluron (ALIAXIN)",
    preis: "ab 99,99 €",
    text:
      "Gilt für Behandlungen vom 15. bis 31. Dezember 2026, solange der Vorrat reicht. " +
      "Nicht mit anderen Rabatten kombinierbar.",
  },
  {
    id: "aktion-2027-muenchen",
    standort: "muenchen/douglas-flagship",
    zeigenVon: "2027-01-01",
    zeigenBis: "2027-12-31",
    eyebrow: "Aktion München",
    headline: "1 Zone Faltenbehandlung oder 1 ml Hyaluron (ALIAXIN)",
    headlineWww: "1 Zone Botox® oder 1 ml Hyaluron (ALIAXIN)",
    preis: "ab 99,99 €",
    text: "Solange der Vorrat reicht. Nicht mit anderen Rabatten kombinierbar.",
  },
];

/** Heutiges Datum in Berlin als "YYYY-MM-DD". */
export function berlinerDatum(jetzt: Date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(jetzt);
}

/** Die Aktion für diese Filiale an diesem Tag, sonst null. */
export function standortAktionFuer(
  citySlug: string | null | undefined,
  locationSlug: string | null | undefined,
  jetzt: Date = new Date(),
  aktionen: readonly StandortAktion[] = STANDORT_AKTIONEN,
): StandortAktion | null {
  const standort = `${(citySlug ?? "").toLowerCase()}/${(locationSlug ?? "").toLowerCase()}`;
  const heute = berlinerDatum(jetzt);
  return (
    aktionen.find((a) => a.standort === standort && a.zeigenVon <= heute && heute <= a.zeigenBis) ??
    null
  );
}
