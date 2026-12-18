/**
 * Gutscheincode, den Buchungen von der aktuellen Seite mitnehmen (18.12.2026).
 *
 * Auf /willkommen/<partner> (Douglas-Gutscheinkarte) sollen auch die normalen
 * „Termin buchen“-Knöpfe den Code tragen. Wer dort direkt bucht und sich dabei
 * registriert, bekommt das Guthaben sonst nicht: Die App merkt sich den Code nur
 * aus `?gutschein=` (myhb-os src/lib/startcode.ts) und löst ihn nach der
 * Anmeldung ein, auch in der Buchung.
 *
 * Nur im Browser gesetzt (onMounted), damit beim Server-Rendern nichts zwischen
 * Anfragen hängen bleibt. Die Seite räumt beim Verlassen wieder ab.
 */
let seitenGutschein: string | null = null;

export function setzeBuchungsGutschein(code: string | null): void {
  if (typeof window === "undefined") return;
  seitenGutschein = code;
}

export function buchungsGutschein(): string | null {
  if (typeof window === "undefined") return null;
  return seitenGutschein;
}
