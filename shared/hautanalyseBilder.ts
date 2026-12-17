/**
 * Echte Karten der Hautanalyse (Messung vom 17.12.2026 mit genau diesem Foto,
 * Strapi-Datei 876), alle im selben Ausschnitt. Farben wie vom Anbieter; nur die
 * Linien sind dicker, sonst waeren sie in dieser Groesse nicht zu sehen.
 * Neues Foto: neu messen (Function hautanalyse-messen mit alle_karten), nicht malen.
 */
export const HAUTANALYSE_BILDER = "/images/hautanalyse";
export const HAUTANALYSE_KARTEN = [
  { art: "feuchtigkeit", name: "Feuchtigkeit" },
  { art: "roetungen", name: "Rötungen" },
  { art: "pigment", name: "Pigment" },
  { art: "linien", name: "Linien" },
] as const;
