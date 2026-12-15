import { buildCsp } from "#shared/cspPolicy";

/**
 * CSP Headers Middleware
 *
 * 1. `Content-Security-Policy`: nur frame-ancestors, damit Strapi die Seite
 *    in der Live-Vorschau einbetten darf. Bleibt unveraendert erzwungen.
 * 2. `Content-Security-Policy-Report-Only` (myhb-os#3859): die volle Policy
 *    aus shared/cspPolicy.ts. Der Browser blockiert damit NICHTS, er meldet
 *    Verstoesse nur an /api/csp-report (Vercel-Logs). Scharf geschaltet wird
 *    erst nach Beobachtung - siehe Kommentar in shared/cspPolicy.ts.
 */

const strapiUrl =
  process.env.NUXT_PUBLIC_STRAPI_URL || "https://striking-bear-e5a15ddc94.strapiapp.com";

const REPORT_PATH = "/api/csp-report";

const reportOnlyPolicy = buildCsp({
  strapiUrl,
  mediaUrl: process.env.NUXT_PUBLIC_MEDIA_URL,
  reportUri: REPORT_PATH,
});

export default defineEventHandler((event) => {
  // Only set frame-ancestors — this is what allows Strapi to embed us in an iframe.
  setHeader(
    event,
    "Content-Security-Policy",
    `frame-ancestors 'self' ${strapiUrl} https://*.strapiapp.com`,
  );
  setHeader(event, "Content-Security-Policy-Report-Only", reportOnlyPolicy);
  setHeader(event, "Reporting-Endpoints", `csp="${REPORT_PATH}"`);
});
