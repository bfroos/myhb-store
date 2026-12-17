/**
 * Koeln: nur die Hauptseite heisst "Botox Koeln" (Benjamin, 17.12.2026).
 *
 * Title und H1 der Unterseiten lauteten "{Zone} Botox® Köln" und konkurrierten
 * damit bei Google mit /standorte/koeln/koeln-arcaden/botox. Sie heissen jetzt
 * nach dem, was dort gemacht wird. Eigennamen mit eigener Nachfrage bleiben
 * (Baby, Barbie, Full Face, 3 Zonen, Masseter), ebenso Migräne.
 *
 * Nur www und nur Köln Arcaden; die anderen Staedte sind die Vergleichsgruppe.
 * Lachfalten und Bunny Lines (0 Klicks in 3 Monaten) leiten auf die Hauptseite
 * um: server/assets/redirects-koeln.json.
 */
const NAMEN: Readonly<Record<string, string>> = {
  "botox/zornesfalte": "Zornesfalte glätten in Köln",
  "botox/stirnfalte": "Stirnfalten glätten in Köln",
  "botox/kraehenfuesse": "Krähenfüße glätten in Köln",
  "botox/erdbeerkinn": "Erdbeerkinn behandeln in Köln",
  "botox/halsfalten-platysma": "Halsfalten (Platysma) behandeln in Köln",
  "botox/browlift": "Browlift in Köln",
  "botox/lipflip": "Lip Flip in Köln",
  "botox/hyperhidrose-starkes-schwitzen": "Starkes Schwitzen behandeln in Köln",
};

/** Neuer Name (Title ohne Preis, zugleich H1), sonst null. */
export function koelnUnterseitenName(
  pathKey: string | null | undefined,
  citySlug: string | null | undefined,
  locationSlug: string | null | undefined,
): string | null {
  if (citySlug !== "koeln" || locationSlug !== "koeln-arcaden") return null;
  const key = String(pathKey ?? "").replace(/^\/+|\/+$/g, "");
  return Object.hasOwn(NAMEN, key) ? NAMEN[key]! : null;
}

/** Setzt die H1 im Hero-Block; ohne Namen bleibt alles, wie es ist. */
export function mitHeroName<T>(blocks: T, name: string | null): T {
  const b = blocks as any;
  return name && b?.hero ? { ...b, hero: { ...b.hero, headline: name } } : blocks;
}

const HAUPTSEITE = "/standorte/koeln/koeln-arcaden/botox";
const ZUSAMMENGELEGT = new Set([`${HAUPTSEITE}/lachfalten`, `${HAUPTSEITE}/bunny-lines`]);

/** Kacheln auf zusammengelegte Seiten zeigen direkt auf die Hauptseite. */
export function koelnHauptseitePfad(pfad: string): string {
  return ZUSAMMENGELEGT.has(pfad) ? HAUPTSEITE : pfad;
}
