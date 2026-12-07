/**
 * myhb-app/myhb-os#1411 (Benjamin 06.12.2026): Standorte, die noch nicht
 * eröffnet haben und keine Buchungen annehmen, zeigen als Hauptknopf die
 * Newsletter-Anmeldung: als Neukunde Rabatt bekommen und als Erstes erfahren,
 * wann wir eröffnen.
 *
 * Der Knopf trägt `data.eroeffnung = true`. Daran erkennt SharedButton, dass er
 * NICHT wie andere Rabatt-Knöpfe für Besucher ohne Meta-Anzeige in
 * „Termin buchen“ umgebaut werden darf (Regel vom 06.11.2026,
 * shared/rabattBerechtigt.ts): Dort kann man ja gar nicht buchen.
 */

type KnopfLike = { method?: string; action?: string; data?: unknown } | null | undefined;

export const EROEFFNUNG_STATUS = ["comingSoon", "openSoon"] as const;

/** Soll der Standort statt „Termin buchen“ den Eröffnungs-Knopf zeigen? */
export function eroeffnungKnopfZeigen(
  isBookingAllowed: boolean | null | undefined,
  openStatus: string | null | undefined,
): boolean {
  return isBookingAllowed === false && (EROEFFNUNG_STATUS as readonly string[]).includes(openStatus ?? "");
}

/** Ist das der Eröffnungs-Knopf (Newsletter-Anmeldung mit Marke `eroeffnung`)? */
export function istEroeffnungsKnopf(knopf: KnopfLike): boolean {
  return (
    !!knopf &&
    knopf.method === "action" &&
    knopf.action === "newsletter-sign-up" &&
    !!knopf.data &&
    typeof knopf.data === "object" &&
    (knopf.data as Record<string, unknown>).eroeffnung === true
  );
}
