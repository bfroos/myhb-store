/**
 * Zahlen fuer "Deutschlandweit fuer Dich da" (Benjamin 17.12.2026).
 *
 * Bis dahin zaehlte das CMS (/locations/counts) auch geplante und verworfene
 * Filialen mit: 15 Lounges statt 10. Jetzt zaehlt nur, was schon geoeffnet hat.
 */
export interface StandortFuerZaehlung {
  type?: string | null;
  newOpeningDate?: string | null;
}

/**
 * Aerzte mit Dienst in den letzten 60 Tagen laut App (Stand 17.12.2026: 25,
 * aktiv gefuehrt: 26, ohne Klinik). Die Schichtdaten sind nicht oeffentlich,
 * darum fest hinterlegt und auf der Seite als "25+" gezeigt.
 */
export const AERZTE_MINDESTENS = 25;

export function zaehleOffeneStandorte(
  standorte: readonly StandortFuerZaehlung[],
  heute: string,
): { lounges: number; kliniken: number } {
  const offen = standorte.filter((s) => !!s.newOpeningDate && s.newOpeningDate.slice(0, 10) <= heute);
  return {
    lounges: offen.filter((s) => s.type === "lounge").length,
    kliniken: offen.filter((s) => s.type === "clinic").length,
  };
}
