/**
 * Pruefungen fuer den Vorschau-Einstieg /api/preview (myhb-app/myhb-os#3856).
 * Ohne h3-Importe, damit `npm run test:unit` sie direkt pruefen kann.
 */
import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Vergleicht das mitgeschickte mit dem konfigurierten Vorschau-Secret in
 * konstanter Zeit. Ohne konfiguriertes Secret ist die Antwort immer false.
 *
 * Beide Seiten werden vorher gehasht: so haben die Puffer immer dieselbe
 * Laenge, und die Laenge des Secrets laesst sich nicht an der Laufzeit
 * ablesen.
 */
export function vorschauSecretStimmt(
  mitgeschickt: unknown,
  erwartet: string | null | undefined,
): boolean {
  if (typeof erwartet !== "string" || erwartet.length === 0) return false;
  if (typeof mitgeschickt !== "string" || mitgeschickt.length === 0) return false;
  const a = createHash("sha256").update(mitgeschickt, "utf8").digest();
  const b = createHash("sha256").update(erwartet, "utf8").digest();
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Gibt das Weiterleitungsziel als relativen Pfad zurueck, oder null, wenn es
 * nicht sicher ist. Erlaubt sind nur Pfade auf dieser Seite: genau ein `/`
 * am Anfang, kein `//`, kein Backslash, keine Steuer- oder Leerzeichen
 * (der URL-Parser wuerde Tab/Zeilenumbruch sonst still entfernen).
 */
export function sicheresVorschauZiel(ziel: unknown): string | null {
  if (typeof ziel !== "string" || ziel.length === 0 || ziel.length > 2048) return null;
  if (!ziel.startsWith("/") || ziel.startsWith("//")) return null;
  if (/[\\\u0000- \u007f]/.test(ziel)) return null;

  const basis = "https://vorschau.invalid";
  let geparst: URL;
  try {
    geparst = new URL(ziel, basis);
  } catch {
    return null;
  }
  if (geparst.origin !== basis) return null;
  if (!geparst.pathname.startsWith("/") || geparst.pathname.startsWith("//")) return null;
  return `${geparst.pathname}${geparst.search}${geparst.hash}`;
}
