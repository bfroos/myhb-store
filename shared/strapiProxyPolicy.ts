/**
 * Strapi-Proxy (server/api/strapi/[...path].get.ts): welche Pfade und
 * Query-Parameter durchgereicht werden (myhb-os#3859).
 *
 * Der Proxy reichte frueher jeden Pfad und jede Query an Strapi durch, und
 * jeder Parameter landete im Cache-Key. Jetzt gilt:
 *  - nur Pfade, die das Frontend wirklich abfragt (sonst 404),
 *  - je Pfad nur die Parameter, die das Frontend dort setzt; alles andere
 *    wird verworfen und zaehlt auch nicht fuer den Cache-Key,
 *  - Seitengroessen sind gedeckelt.
 *
 * Quelle der Liste: alle Aufrufe von useStrapiFetch/strapiFetch in app/.
 * Server-Utils (Sitemap, Redirects, Revalidate, ads-*) fragen Strapi direkt
 * und brauchen den Proxy nicht. Neuer Endpunkt im Frontend => hier eintragen.
 */

/** Groesster echter Bedarf: useLocationsForMap (pageSize 500). */
export const STRAPI_PROXY_MAX_PAGE_SIZE = 500;
/** Blog-Paginierung; weit ueber dem, was es an Seiten gibt. */
export const STRAPI_PROXY_MAX_PAGE = 1000;

const MAX_VALUE_LENGTH = 200;
const MAX_PARAMS = 40;

// Slugs, Stadt-Slugs ("Wuppertal") und pathKeys bestehen in Strapi nur aus
// diesen Zeichen (alle Slugs/pathKeys am 12.12.2026 geprueft).
const SEG = "[A-Za-z0-9_-]+";
const MULTI = `${SEG}(?:/${SEG})*`;

type ParamName =
  | "locale"
  | "types"
  | "page"
  | "categorySlug"
  | "treatmentType"
  | "pathKey"
  | "fields"
  | "populate"
  | "pagination"
  | "sort"
  // Nur Proxy, geht nicht an Strapi: Listenpreis statt Aktionspreis (Meta-Seiten
  // /aktion/*, die das Startguthaben auf den regulaeren Preis rechnen).
  | "listenpreis";

interface Route {
  pattern: RegExp;
  params: ParamName[];
}

const r = (src: string, params: ParamName[] = ["locale"]): Route => ({
  pattern: new RegExp(`^${src}$`),
  params,
});

const STRAPI_QUERY: ParamName[] = ["locale", "fields", "populate", "pagination", "sort"];

export const STRAPI_PROXY_ROUTES: Route[] = [
  // Einzelseiten (Single Types und eigene Controller)
  r("/global", ["locale", "populate"]),
  r("/homepage"),
  r("/menu", ["locale", "types"]),
  r("/about-us-page"),
  r("/career-page"),
  r("/doctors-page"),
  r("/blog-page", ["locale", "page", "categorySlug"]),
  r("/locations-page/with-locations"),
  r("/prices-page/with-product-categories"),
  r("/stories", STRAPI_QUERY),
  // Standorte
  r("/locations", STRAPI_QUERY),
  r("/locations/counts"),
  r("/locations/bookable", ["locale", "treatmentType", "pathKey"]),
  r(`/locations/${SEG}/${SEG}/with-treatments(?:-ads)?`),
  r(`/city-page/${SEG}/with-locations`),
  // Behandlungen: by-path/<pathKey>, <stadt>/<standort>/<pathKey>
  r("/treatment-pages/listed-grouped"),
  r(`/treatment-pages/by-path/${MULTI}`, ["locale", "listenpreis"]),
  r(`/treatment-pages/${SEG}/${SEG}/${MULTI}`),
  // Slug-Seiten
  r(`/pages/by-slug/${SEG}`),
  r(`/landing-pages/by-slug/${SEG}`),
  r(`/blog-articles/by-slug/${SEG}`),
  r(`/employees/by-slug/${SEG}`),
  r(`/job-pages/${SEG}`),
  r(`/product-pages/${SEG}`),
];

/** Pfad ohne /api/strapi, z. B. "/homepage". null = nicht erlaubt. */
export function matchStrapiProxyRoute(path: string): Route | null {
  if (typeof path !== "string" || path.length > 300) return null;
  for (const route of STRAPI_PROXY_ROUTES) {
    if (route.pattern.test(path)) return route;
  }
  return null;
}

// Strapi-Query-Syntax, wie qs.stringify sie im Frontend erzeugt:
// fields[0]=name, populate[coordinates][fields][0]=lat, sort[0]=name:asc.
const NESTED_KEY = /^(fields|populate|sort)(?:\[[A-Za-z0-9_]{1,40}\]){0,6}$/;
const NESTED_VALUE = /^[A-Za-z0-9_.:*,-]{1,100}$/;
// Komma: menu?types=a,b; Schraegstrich: pathKey=botox/zornesfalte.
const SIMPLE_VALUE = /^[A-Za-z0-9_,/-]{1,100}$/;
const POSITIVE_INT = /^[1-9][0-9]{0,6}$/;

function clampInt(value: string, max: number): string | null {
  if (!POSITIVE_INT.test(value)) return null;
  return String(Math.min(Number(value), max));
}

function normalizeParam(
  allowed: Set<ParamName>,
  key: string,
  value: string,
): [string, string] | null {
  if (value.length > MAX_VALUE_LENGTH) return null;

  // pagination[page] / pagination[pageSize]; limit/start/withCount fallen weg.
  if (key === "pagination[page]" || key === "pagination[pageSize]") {
    if (!allowed.has("pagination")) return null;
    const max = key === "pagination[page]" ? STRAPI_PROXY_MAX_PAGE : STRAPI_PROXY_MAX_PAGE_SIZE;
    const v = clampInt(value, max);
    return v ? [key, v] : null;
  }

  const nested = NESTED_KEY.exec(key);
  if (nested) {
    if (!allowed.has(nested[1] as ParamName)) return null;
    return NESTED_VALUE.test(value) ? [key, value] : null;
  }

  if (!allowed.has(key as ParamName)) return null;
  if (key === "page") {
    const v = clampInt(value, STRAPI_PROXY_MAX_PAGE);
    return v ? [key, v] : null;
  }
  // fields/populate/sort/pagination nur in Klammer-Form (s. o.)
  if (key === "fields" || key === "populate" || key === "sort" || key === "pagination") {
    return key === "populate" && value === "*" ? [key, value] : null;
  }
  if (key === "listenpreis") return value === "1" ? [key, value] : null;
  return SIMPLE_VALUE.test(value) ? [key, value] : null;
}

/**
 * Behaelt nur erlaubte Parameter in der Reihenfolge der Anfrage (Strapi liest
 * fields[0], fields[1] ... per Index, die Reihenfolge ist also egal, bleibt
 * aber unveraendert). Doppelte Schluessel: der erste zaehlt. Unbekanntes,
 * auch `status`, `filters`, `pagination[limit]`, wird verworfen.
 */
export function normalizeStrapiQuery(route: Route, search: URLSearchParams): URLSearchParams {
  const allowed = new Set(route.params);
  const out = new URLSearchParams();
  const seen = new Set<string>();
  for (const [key, value] of search) {
    if (seen.has(key) || seen.size >= MAX_PARAMS) continue;
    const kept = normalizeParam(allowed, key, value);
    if (!kept) continue;
    seen.add(key);
    out.append(kept[0], kept[1]);
  }
  return out;
}

/** Cache-Key-Anteil: normalisierte Parameter, sortiert. */
export function strapiQueryCacheKey(params: URLSearchParams): string {
  const sorted = new URLSearchParams(params);
  sorted.sort();
  return sorted.toString();
}
