/**
 * Content-Security-Policy fuer www und go. (myhb-os#3859).
 *
 * Laeuft zunaechst NUR als `Content-Security-Policy-Report-Only`
 * (server/middleware/csp-headers.ts): Der Browser blockiert nichts, meldet
 * Verstoesse aber an /api/csp-report. Erst wenn die Meldungen ein paar Tage
 * lang nur noch Rauschen zeigen, wird die Policy scharf geschaltet (Schritte
 * im PR zu #3859).
 *
 * Quellen (Stand 12.12.2026, aus Code, gerendertem HTML und GTM-5KCNWFWS):
 *  - GTM ueber Stape/sGTM: engine.myhealthandbeauty.com (+ googletagmanager)
 *  - GA4, Google Ads, Floodlight: google-analytics, doubleclick,
 *    googleadservices, googlesyndication, www.google.com, gstatic
 *  - Meta Pixel: connect.facebook.net, www.facebook.com; CAPI-Param-Builder
 *    kommt aus GTM von unpkg.com
 *  - Cookiebot, TikTok-Pixel, Microsoft UET (bat.bing.com), Clarity, Adcell
 *  - Google Maps (LocationCardBlock), YouTube (nocookie + iframe_api), Vimeo
 *    (Karriere), Buchungs-iframe app.myhealthandbeauty.com
 *  - eigene Endpunkte: Supabase (Journey/Funnel/Lead), n8n (Newsletter)
 *  - Medien: media.myhealthandbeauty.app, media.myhb.app, Strapi
 *  - Shopify-Bilder (Gutschein): cdn.shopify.com
 *  - Vercel-Toolbar auf Previews: vercel.live
 *
 * 'unsafe-inline'/'unsafe-eval' bei script-src: Nuxt schreibt Inline-Skripte
 * ohne Nonce (Payload-Konfiguration, GTM-Loader in app.vue), GTM nutzt eval
 * fuer Custom-JS-Variablen. Ohne beides waere der Report nur Rauschen; beim
 * Scharfschalten ist das der zweite Schritt (Nonce/Hashes).
 */

export interface CspOptions {
  strapiUrl?: string;
  mediaUrl?: string;
  reportUri?: string;
}

const GOOGLE = [
  "https://www.googletagmanager.com",
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
  "https://*.googletagmanager.com",
  "https://www.google.com",
  "https://www.google.de",
  "https://www.gstatic.com",
  "https://www.googleadservices.com",
  "https://*.doubleclick.net",
  "https://pagead2.googlesyndication.com",
  "https://*.googlesyndication.com",
  "https://adservice.google.com",
];

const TRACKING = [
  "https://engine.myhealthandbeauty.com",
  "https://connect.facebook.net",
  "https://www.facebook.com",
  "https://consent.cookiebot.com",
  "https://consentcdn.cookiebot.com",
  "https://analytics.tiktok.com",
  "https://bat.bing.com",
  "https://www.clarity.ms",
  "https://*.clarity.ms",
  "https://t.adcell.com",
];

const MEDIA = [
  "https://media.myhealthandbeauty.app",
  "https://media.myhb.app",
  "https://cdn.shopify.com",
];

const OWN_ENDPOINTS = [
  "https://forgsirmbzkxbblepscr.supabase.co",
  "https://n8n.myhealthandbeauty.com",
  "https://app.myhealthandbeauty.com",
];

function origin(url: string | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

const uniq = (list: (string | null | undefined)[]) =>
  [...new Set(list.filter((x): x is string => !!x))];

export function buildCsp(opts: CspOptions = {}): string {
  const strapi = uniq([origin(opts.strapiUrl), "https://*.strapiapp.com"]);
  const media = uniq([origin(opts.mediaUrl), ...MEDIA, ...strapi]);

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      "'unsafe-eval'",
      ...GOOGLE,
      ...TRACKING,
      "https://unpkg.com",
      "https://maps.googleapis.com",
      "https://www.youtube.com",
      "https://s.ytimg.com",
      "https://vercel.live",
    ],
    "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://consent.cookiebot.com"],
    "img-src": ["'self'", "data:", "blob:", "https:"],
    "font-src": ["'self'", "data:", "https://fonts.gstatic.com", "https://vercel.live"],
    "media-src": ["'self'", "blob:", ...media],
    "connect-src": [
      "'self'",
      ...GOOGLE,
      ...TRACKING,
      ...OWN_ENDPOINTS,
      ...media,
      "https://maps.googleapis.com",
      "https://unpkg.com",
      "https://vercel.live",
      "wss://ws-us3.pusher.com",
    ],
    "frame-src": [
      "'self'",
      "https://app.myhealthandbeauty.com",
      "https://engine.myhealthandbeauty.com",
      "https://www.googletagmanager.com",
      "https://www.youtube-nocookie.com",
      "https://www.youtube.com",
      "https://player.vimeo.com",
      "https://consentcdn.cookiebot.com",
      "https://*.doubleclick.net",
      "https://www.google.com",
      "https://www.facebook.com",
      "https://vercel.live",
    ],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'", "https://app.myhealthandbeauty.com"],
  };

  const parts = Object.entries(directives).map(([k, v]) => `${k} ${uniq(v).join(" ")}`);
  if (opts.reportUri) parts.push(`report-uri ${opts.reportUri}`, "report-to csp");
  return parts.join("; ");
}
