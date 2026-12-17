/**
 * Kundenzahl auf www (Benjamin 17.12.2026: "32.000+ zeigen"). Shopify zaehlt am
 * 17.12.2026 32.359 Kunden mit mindestens einem Kauf; "40.000" war nicht belegt.
 * Strapi bleibt unveraendert, die Texte werden beim Ausliefern ersetzt.
 * go. behaelt "Ueber 40.000" (Entscheidung vom 14.10.2026, shared/adsTemplateV2.ts).
 */
export const KUNDEN_MINDESTENS = 32000;

const PFADE = new Set(["/homepage", "/doctors-page"]);

export function kundenzahlDeep<T>(wert: T, strapiPfad: string): T {
  if (!PFADE.has(strapiPfad.replace(/\/+$/, ""))) return wert;
  const gehe = (v: any): any => {
    if (typeof v === "string") {
      return v
        .replace(/(?<![\d.,])40([.,])000(?![\d]|[.,]\d)/g, "32$1000")
        .replace("Stand Januar 2026 bereits über", "Stand Dezember 2026 bereits über");
    }
    if (Array.isArray(v)) return v.map(gehe);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, gehe(x)]));
    return v;
  };
  return gehe(wert);
}
