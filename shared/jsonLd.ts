/**
 * JSON fuer <script type="application/ld+json"> (myhb-os#3859).
 *
 * Der Inhalt landet per innerHTML im Script-Tag. Steht in einem CMS-Text
 * "</script>" oder "<!--", beendet der HTML-Parser das Script dort und der
 * Rest wird als HTML gelesen. "<" als < ist in JSON gleichwertig, der
 * Parser sieht aber kein Tag mehr. ">" und "&" gleich mit; U+2028/U+2029,
 * damit das JSON auch als JavaScript-Literal gueltig bleibt.
 */
export function jsonLdString(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
