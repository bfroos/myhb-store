/**
 * Aktionspreis 1 Zone Botox auf www (Benjamin 17.12.2026: "Ja, umstellen").
 *
 * In der App-Kasse kostet "1-Zone Botox" in der Aktion 99,99 € (myhb-os,
 * standort_aktion_preise, Gruppe botox-1-zone), die Anzeigen-Seiten (go.)
 * nennen den Preis seit 08.12. Arbeitet wie shared/wwwHyaluronAktion.ts: Der
 * Preis wird in der Strapi-Antwort eingesetzt, Laufzeit und Standorte kommen
 * von dort (gleiche Aktion), danach steht von selbst der regulaere Preis da.
 *
 * Nur der 1-Zonen-Preis (149,99 €). Unveraendert: ab 2 Zonen, Masseter,
 * Zaehneknirschen, Hyperhidrose und Migraene (eigener Festpreis, wie auf go.,
 * ZONE_OFFER_EXCLUDED in newCustomerOffer.ts).
 * Kein Streichpreis, kein "statt" (Wettbewerbszentrale).
 */
import { fremdpreisErsetzen, zeilenBehandlung } from "./wwwHyaluronAktion.ts";
import { blogTreatmentPathKey } from "./blogTreatment.ts";

/** Strapi-documentId der Behandlungen, die als 1 Zone abgerechnet werden. */
export const ZONEN_BEHANDLUNGEN: Readonly<Record<string, string>> = {
  vozgsm7vg5qndh4cj5bgokam: "botox/baby-botox",
  fne43u6jy5zm25jaooo6r5ox: "botox/browlift",
  z423ajweyn4m3waatppp2iio: "botox/bunny-lines",
  p8pwqsdwjbhoizih7k1w70x0: "botox/erdbeerkinn",
  qu09vsivot7wrpdrjn69nl9w: "botox/gummy-smile",
  wqli52yizmmc7feuwv2cu4vo: "botox/kraehenfuesse",
  nhijs5sw295r9s1m6zn3v9iq: "botox/lachfalten",
  n6b9y5llk73blnb79zyyqepd: "botox/lipflip",
  pa5y0e7q6la1s5s8qf6snabi: "botox/stirnfalte",
  lw7djspe8ayoe24d0fnsdjm2: "botox/zornesfalte",
  // Preisliste: "Sanfte Faltenglättung mit Muskelrelaxans"
  u7y38kxmux70szvcjfd2zg26: "botox",
};
const ZONEN_PFADE = new Set(Object.values(ZONEN_BEHANDLUNGEN));
const EINE_ZONE_CENT = 14999;

/** Seite mit 1-Zonen-Preis? Kategorie "botox" zeigt die Kacheln, also auch den Hinweis. */
export function zeigtZonenHinweis(pathKey: string | null | undefined, behandlungId?: string | null): boolean {
  if (behandlungId && behandlungId in ZONEN_BEHANDLUNGEN) return true;
  return ZONEN_PFADE.has(String(pathKey ?? "").replace(/^\/+|\/+$/g, ""));
}

/** Ratgeber: Artikel zeigt eine Zonen-Behandlung (Kachel)? */
export function enthaeltZonenBehandlung(x: unknown): boolean {
  const t = JSON.stringify(x ?? null);
  return Object.keys(ZONEN_BEHANDLUNGEN).some((id) => t.includes(`"${id}"`));
}

const euro = (cent: number) => `${Math.floor(cent / 100)},${String(cent % 100).padStart(2, "0")}`;
/** Andere Behandlung mit eigenem Preis im selben Satz: nicht anfassen. */
const ANDERES =
  /hyaluron|filler|aliaxin|teosyal|teoxane|hylase|\bml\b|lippen\s?(?:aufspritzen|korrektur)|infusion|profhilo|skinbooster|plissé|dekollet|masseter|bruxismus|zähneknirschen|hyperhidrose|schwitzen|migräne|migraine|migren|الصداع|chin augmentation/i;
const ZONEN_NAME =
  /botox|بوتوكس|botulinum|muskelrelax|faltenbehandlung|faltenglättung|(?:1|eine)[-\s]zone|zornesfalte|stirnfalte|krähenfüße|lachfalte|browlift|lip\s?flip|bunny lines|erdbeerkinn|gummy smile/i;

/** 1-Zonen-Preis in einen Text einsetzen, Satz fuer Satz. */
export function zonenpreisText(text: string, cent: number, nurMitName = false): string {
  if (!/149/.test(text)) return text;
  const preis = euro(cent);
  return text
    .split(/(?<=[.!?|])(?=\s)/)
    .map((satz) =>
      // "Lip Flip ... Unterschied zu Hyaluron": der Preis gehoert trotzdem zum Lip Flip
      (ANDERES.test(satz.replace(/unterschied zu hyaluron/gi, "")) || (nurMitName && !ZONEN_NAME.test(satz)))
        ? satz
        : fremdpreisErsetzen(satz, cent, ["149"])
            .replace(/(?<![\d.,])149(?:,99(?!\d)|(?=\s?€))/g, preis),
    )
    .join("");
}

type Bereich = boolean | null;

/**
 * Setzt den 1-Zonen-Preis in eine Strapi-Antwort ein (Kopie).
 * Bereich: true = Zonen-Behandlung, false = andere Behandlung, null = noch
 * keine Behandlung (Standort-, Preis- und Ratgeberseiten).
 */
export function wendeZonenAktionAn<T>(antwort: T, cent: number, strapiPfad = ""): T {
  const artikel = /^\/blog-articles\/by-slug\/(.+)$/.exec(strapiPfad)?.[1];
  const start: Bereich = artikel && zeigtZonenHinweis(blogTreatmentPathKey(artikel)) ? true : null;

  const walk = (x: any, ctx: Bereich, key: string): any => {
    if (typeof x === "string") {
      if (key === "url" || key === "slug" || key === "pathKey") return x;
      // Kein Startguthaben auf den Aktionspreis: Werbesatz in den Texten weglassen.
      if (ctx === true) return zonenpreisText(x.replace(/\s*25\s€ Startguthaben für Neukunden\./g, ""), cent);
      return zonenpreisText(x, cent, true);
    }
    if (Array.isArray(x)) return x.map((v) => walk(v, ctx, key));
    if (!x || typeof x !== "object") return x;

    let c = ctx;
    const pathKey = x.treatmentPage?.pathKey ?? x.pathKey;
    const id = x.treatmentPage?.treatment?.documentId ?? x.treatment?.documentId;
    if (id) c = id in ZONEN_BEHANDLUNGEN;
    else if (typeof pathKey === "string") c = zeigtZonenHinweis(pathKey);
    const istBehandlung = "priceInEuroCent" in x && !!x.documentId;
    if (istBehandlung) c = x.documentId in ZONEN_BEHANDLUNGEN;
    const zeile = zeilenBehandlung(x);
    if (zeile) c = ZONEN_PFADE.has(zeile);
    const eineZone = x.slug === "1-zone";
    if (eineZone) c = true;

    const out: any = {};
    for (const [k, v] of Object.entries(x)) out[k] = walk(v, c, k);
    if ((istBehandlung && c) || eineZone) {
      if (x.priceInEuroCent === EINE_ZONE_CENT) out.priceInEuroCent = cent;
      if (x.cheapestPriceInEuroCent === EINE_ZONE_CENT) out.cheapestPriceInEuroCent = cent;
    }
    // Produktseite: "ab"-Preis im Titel wie die guenstigste Variante (auch ALIAXIN).
    if (x.cheapestVariantPrice === EINE_ZONE_CENT && out.product?.variants?.some((v: any) => v.priceInEuroCent === cent))
      out.cheapestVariantPrice = cent;
    return out;
  };
  return walk(antwort, start, "");
}
