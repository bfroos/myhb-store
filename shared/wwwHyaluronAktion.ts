/**
 * Aktionspreis Hyaluron auf www (Benjamin 17.12.2026: "Ja, 99,99 € zeigen").
 *
 * Die Anzeigen-Seiten (go.) nennen seit 08.12. 99,99 € je ml, www zeigte
 * weiter 149,99 € (0,5 ml) und 199,99 € (1 ml). In der App-Kasse kostet in der
 * Aktion jede ALIAXIN-Spritze 99,99 €, egal ob 0,5 oder 1 ml (myhb-os,
 * Migration 20261208160000).
 *
 * Der Preis wird an EINER Stelle eingesetzt: in der Strapi-Antwort
 * (server/api/strapi). Hero, Kacheln, Preisliste, Titel, Kurzantwort, Fragen
 * und JSON-LD rechnen alle daraus. Laufzeit und Standorte kommen aus
 * shared/goPreisAktion.ts und shared/standortAktionen.ts (München). Nach dem
 * letzten Aktionstag steht von selbst wieder der regulaere Preis da.
 *
 * Unveraendert bleiben Teosyal, Hylase, Muskelrelaxans und die Lippenkorrektur
 * (ab 349,99 €, darin steckt das Aufloesen mit Hylase).
 * Kein Streichpreis, kein "statt" (Wettbewerbszentrale).
 */
import { GO_PREIS_AKTIONEN, type GoPreisAktionDef } from "./goPreisAktion.ts";
import { berlinerDatum, standortAktionFuer } from "./standortAktionen.ts";

/** Strapi-documentId der Behandlungen mit Aktionspreis. */
export const AKTION_BEHANDLUNGEN: Readonly<Record<string, string>> = {
  r4mk72bny1lqzmsriab8nd8o: "hyaluron/lippen-aufspritzen",
  gfnn8t59qumnt2qe2imym9fp: "hyaluron/jawline",
  pn0jjyv772rv1e1095n37odc: "hyaluron/wangenaufbau",
  w18s9v8urzytippljp2dx1yg: "hyaluron/marionettenfalten",
  bhpxsepcfs7fyqxebj5zikxn: "hyaluron/nasolabialfalte",
  rat2e3ww5mep8zlru7bwhqr0: "hyaluron/kinnkorrektur",
};
const AKTION_PFADE = new Set(Object.values(AKTION_BEHANDLUNGEN));

/** Aktionsseite? Kategorie "hyaluron" zeigt die Kacheln, also auch den Hinweis. */
/** Andere Sprachen haben eigene pathKeys, dort entscheidet die Behandlung (documentId). */
export function zeigtHyaluronHinweis(pathKey: string | null | undefined, behandlungId?: string | null): boolean {
  if (behandlungId && behandlungId in AKTION_BEHANDLUNGEN) return true;
  const key = String(pathKey ?? "").replace(/^\/+|\/+$/g, "");
  return key === "hyaluron" || AKTION_PFADE.has(key);
}

/** Laufende Aktion am Standort; ohne Standort nur, wenn sie ueberall laeuft. */
export function hyaluronAktion(
  citySlug?: string | null,
  locationSlug?: string | null,
  jetzt: Date = new Date(),
): GoPreisAktionDef | null {
  const heute = berlinerDatum(jetzt);
  const muenchen = standortAktionFuer("muenchen", "douglas-flagship", jetzt);
  for (const def of GO_PREIS_AKTIONEN) {
    if (heute > def.bis) continue;
    if (!citySlug || !locationSlug) {
      if (muenchen && Object.values(def.standorte).every((von) => von <= heute)) return def;
      continue;
    }
    const key = `${citySlug}/${locationSlug}`.toLowerCase();
    if (key === "muenchen/douglas-flagship") {
      if (muenchen && Object.values(def.standorte).every((von) => von <= heute)) return def;
      continue;
    }
    const von = def.standorte[key];
    if (von && von <= heute) return def;
  }
  return null;
}

/** Aktion fuer einen Strapi-Pfad ("/treatment-pages/<stadt>/<standort>/..."). */
export function hyaluronAktionFuerStrapiPfad(pfad: string, jetzt: Date = new Date()): GoPreisAktionDef | null {
  if (/^\/(?:job-pages|landing-pages)/.test(pfad)) return null;
  const m = /^\/(?:treatment-pages|locations)\/([^/]+)\/([^/]+)\/.+/.exec(pfad);
  return m && m[1] !== "by-path" ? hyaluronAktion(m[1], m[2], jetzt) : hyaluronAktion(null, null, jetzt);
}

const euro = (cent: number) => `${Math.floor(cent / 100)},${String(cent % 100).padStart(2, "0")} €`;
const LISTENPREIS = /(?:149|199),99(?:\s|&nbsp;)?€/g;
/** Schreibweisen der anderen Sprachen: "€149.99", "€ 149,99", "€149", "149€", "149.99 يورو", "149,99 EUR". */
export const FREMDPREIS =
  /(?<![\d.,])(€\s?)?(149|199)(?:([.,])99)?(?![\d]|[.,]\d)(\s?(?:€|EUR|euros?|يورو))?/gi;

/** Listenpreise (cents: welche) in fremder Schreibweise ersetzen; ohne Waehrung nichts. */
export function fremdpreisErsetzen(
  text: string,
  cent: number,
  betraege: readonly string[],
  gilt: (pos: number, ganz: string) => boolean = () => true,
): string {
  return text.replace(FREMDPREIS, (alt, vor, betrag, trenner, nach, pos: number, ganz: string) => {
    if ((!vor && !nach) || !betraege.includes(betrag) || !gilt(pos, ganz)) return alt;
    const niederl = /vanaf\s*$/i.test(ganz.slice(0, pos));
    const t = trenner ?? ((vor && !niederl) || /يورو/.test(nach ?? "") ? "." : ",");
    return `${vor ?? ""}${Math.floor(cent / 100)}${t}${String(cent % 100).padStart(2, "0")}${nach ?? ""}`;
  });
}
/** Andere Behandlung davor im Satz oder im selben Satzteil: dann nicht anfassen. */
const ANDERES = /botox|muskelrelax|lip\s?flip|hylase|auflös|teosyal|teoxane|lippenkorrektur|infusion|profhilo|skinbooster|plissé|dekollet|d[ée]collet|dekolte|cleavage|russian|lip correction|dudak düzeltme|correction des lèvres|lipcorrectie|تصحيح الشفاه|البوتوكس/i;
const AKTION_NAME = /lippen\s?aufspritzen|aufspritzen der lippen|jawline|wangenaufbau|marionettenfalte|nasolabialfalte|kinnkorrektur|(?:0[.,]5|1) ml hyaluron|hyaluron spritzen kosten|lip (?:augmentation|filler)|cheek augmentation|chin (?:correction|augmentation)|dudak dolgu|yanak dolgu|çene (?:düzeltme|hattı)|augmentation des (?:lèvres|pommettes)|correction du menton|lippen opvullen|lipfiller|wangopbouw|kinvergroting|تكبير الشفاه|تكبير الخدود/i;

/** Ratgeber: Artikel zeigt eine Behandlung mit Aktionspreis (Kachel)? */
export function enthaeltAktionsBehandlung(x: unknown): boolean {
  const t = JSON.stringify(x ?? null);
  return Object.keys(AKTION_BEHANDLUNGEN).some((id) => t.includes(`"${id}"`));
}

/** Aktionspreis in einen Text einsetzen, Satz fuer Satz. */
export function aktionspreisText(text: string, cent: number): string {
  if (!/149|199/.test(text)) return text;
  const preis = euro(cent);
  return text
    .split(/(?<=[.!?|])(?=\s)/)
    .map((satz) =>
      /^[^€]*€[^€]*€/.test(satz) && ANDERES.test(satz)
        ? satz
        : satz
            // "0,5 ml kosten 149,99 €, 1 ml 199,99 €" -> ein Preis je Spritze
            .replace(
              /0,5 ml( Hyaluron)? kosten (ab )?149,99\s?€, 1 ml (?:kostet )?(?:ab )?199,99\s?€/g,
              (_m, h, ab) => `0,5 oder 1 ml${h ?? ""} kosten ${ab ?? ""}${preis}`,
            )
            .replace(/149,99\s?€ für 0,5 ml und 199,99\s?€ für 1 ml/g, `${preis} für 0,5 oder 1 ml`)
            .replace(/0,5 ml (?:ab )?149,99\s?€, 1 ml (?:ab )?199,99\s?€/g, `0,5 oder 1 ml ${preis}`)
            .replace(LISTENPREIS, (alt, pos: number, ganz: string) => {
              const danach = ganz.slice(pos).split(/[,;](?=\s)/)[0]!;
              return ANDERES.test(ganz.slice(0, pos) + danach) ? alt : preis;
            })
            .replace(/^[\s\S]*$/, (t) =>
              fremdpreisErsetzen(t, cent, ["149", "199"], (pos, ganz) =>
                !ANDERES.test(ganz.slice(0, pos) + ganz.slice(pos).split(/[,;](?=\s)/)[0]!),
              ),
            ),
    )
    .join("");
}

/** Wie aktionspreisText, fuer eine ganze Struktur (Pilot-Texte im Code). */
export function aktionspreisDeep<T>(x: T, cent: number): T {
  if (typeof x === "string") return aktionspreisText(x, cent) as T;
  if (Array.isArray(x)) return x.map((v) => aktionspreisDeep(v, cent)) as T;
  if (x && typeof x === "object") {
    return Object.fromEntries(
      Object.entries(x).map(([k, v]) => [k, k === "href" ? v : aktionspreisDeep(v, cent)]),
    ) as T;
  }
  return x;
}

/**
 * Zeile einer Preistabelle auf den Kostenseiten (blocks.trust-grid): pathKey
 * der Behandlung. Es zaehlt der erste Link; dahinter stehen in Strapi leere
 * Reste anderer Links. Die Links sind in allen Sprachen die deutschen.
 */
export function zeilenBehandlung(x: any): string | null {
  if (!Array.isArray(x?.content) || !("heading" in x) || !("icon" in x)) return null;
  return /"url":"[^"]*\/behandlungen\/([a-z0-9/-]+)/.exec(JSON.stringify(x.content))?.[1] ?? null;
}

function istAliaxinVariante(v: any): boolean {
  return (
    (v?.slug === "0-5-ml" && v.priceInEuroCent === 14999) ||
    (v?.slug === "1-0-ml" && v.priceInEuroCent === 19999)
  );
}

/**
 * Setzt den Aktionspreis in eine Strapi-Antwort ein (Kopie).
 * ctx: true = Bereich einer Aktionsbehandlung, false = andere Behandlung,
 * null = noch keine Behandlung (Kategorie-, Standort- und Preisseiten).
 */
export function wendeHyaluronAktionAn<T>(antwort: T, cent: number): T {
  const walk = (x: any, ctx: boolean | null | "kategorie", key: string): any => {
    if (typeof x === "string") {
      if (key === "url" || key === "slug" || key === "pathKey") return x;
      // Kein Startguthaben auf den Aktionspreis: Werbesatz in den Texten weglassen.
      if (ctx === true || ctx === "kategorie")
        return aktionspreisText(x.replace(/\s*25\s€ Startguthaben für Neukunden\./g, ""), cent);
      if (ctx === null && AKTION_NAME.test(x)) return aktionspreisText(x, cent);
      return x;
    }
    if (Array.isArray(x)) return x.map((v) => walk(v, ctx, key));
    if (!x || typeof x !== "object") return x;

    let c = ctx;
    const seite = x.treatmentPage?.treatment ?? x.treatment;
    // Kategorieseite "Hyaluron" ("ab"-Preis): guenstigste Spritze ist die Aktion.
    const kategorie = (x.treatmentPage?.pathKey ?? x.pathKey) === "hyaluron";
    if (kategorie) c = "kategorie";
    else if (seite?.documentId) c = seite.documentId in AKTION_BEHANDLUNGEN;
    const istBehandlung = "priceInEuroCent" in x && !!x.documentId && !("slug" in x && /-ml$/.test(String(x.slug)));
    if (istBehandlung && !(key === "treatment" && ctx === "kategorie")) c = x.documentId in AKTION_BEHANDLUNGEN;
    const zeile = zeilenBehandlung(x);
    if (zeile) c = AKTION_PFADE.has(zeile);
    // Praeparat mit Namen (Preisliste): nur ALIAXIN.
    const name = String(x.name ?? x.title ?? "");
    const istPraeparat = Array.isArray(x.variants);
    if (istPraeparat && name) c = /aliaxin/i.test(name);

    const out: any = {};
    for (const [k, v] of Object.entries(x)) {
      if (istPraeparat && k === "variants" && c) {
        out[k] = (v as any[]).map((va) => (istAliaxinVariante(va) ? { ...va, priceInEuroCent: cent } : va));
      } else out[k] = walk(v, c, k);
    }
    if (istBehandlung && c) {
      if (x.priceInEuroCent) out.priceInEuroCent = cent;
      if (x.cheapestPriceInEuroCent) out.cheapestPriceInEuroCent = cent;
    }
    return out;
  };
  return walk(antwort, null, "");
}
