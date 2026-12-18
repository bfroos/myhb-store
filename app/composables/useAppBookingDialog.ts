import { defineAsyncComponent } from "vue";
import { useDialog } from "primevue/usedialog";
import { readWireAttribution } from "~/lib/attribution";
import type { AbSource, BookingVariant } from "~/lib/bookingAbTest";
import type { BookingTreatmentContext } from "~/lib/bookingTreatmentContext";
import { getFunnelSessionId } from "~/lib/firstPartyFunnel";
import { currentCheckoutId } from "~/lib/checkoutAttempt";
import { withLeadToken, withoutLeadToken } from "~/lib/bookingLead";
import { aktuellesAngebot } from "~/lib/werbeangebotSpeicher";
import { buchungsGutschein } from "~/lib/buchungsGutschein";
import { mitGutschein } from "#shared/partnerGutscheine";
import { mitAngebot } from "#shared/werbeangebot";
import { isAdsOfferBPath } from "#shared/adsOfferVariant";
import { NEUKUNDEN_OFFER } from "#shared/newCustomerOffer";

/**
 * URL of the in-app booking flow (MY Health & Beauty app), opened inside a
 * modal iframe. Bookings run only through the app.
 */
export const APP_BOOKING_URL =
  "https://app.myhealthandbeauty.com/book-appointment";

/**
 * Returns true when the given URL points at the in-app booking flow
 * (app.myhealthandbeauty.com). Anything else is not a booking target.
 */
export function isAppBookingUrl(url?: string | null): boolean {
  if (!url) return false;
  try {
    const appHost = new URL(APP_BOOKING_URL).hostname;
    return new URL(url).hostname === appHost;
  } catch {
    return false;
  }
}

/**
 * Adds a `treatment=<slug>` query param to an in-app booking URL so the app
 * pre-selects the matching treatment (deeplink). The venue (`location=`) is
 * already part of the URL configured per location in Strapi, so we only inject
 * the treatment here.
 *
 * No-ops (returns the URL unchanged) when there is no URL, no treatment slug,
 * or the URL is not an in-app booking URL — so locations without a
 * treatment slug keep working.
 */
export function withAppTreatmentSlug(
  url?: string | null,
  treatmentSlug?: string | null,
): string | undefined {
  if (!url) return undefined;
  if (!treatmentSlug || !isAppBookingUrl(url)) return url;
  try {
    const u = new URL(url);
    u.searchParams.set("treatment", treatmentSlug);
    return u.toString();
  } catch {
    return url;
  }
}

/**
 * Resolves the slug that is appended as `treatment=` to an in-app booking URL.
 *
 * Prefers the `appTreatmentSlug` field maintained in Strapi (the app's own
 * treatment slug, e.g. "lipfiller"); falls back to the page slug of the
 * website (e.g. "lippen-aufspritzen"), which the app resolves via its alias
 * table (bfroos/myhb-store#66, docs/DEEPLINKS.md in elanagency/myhb-os). An
 * unknown slug does not break the flow: the app keeps the pre-selected venue
 * and only shows a subtle hint.
 */
export function resolveAppTreatmentSlug(page?: {
  appTreatmentSlug?: string | null;
  slug?: string | null;
} | null): string | undefined {
  return page?.appTreatmentSlug?.trim() || page?.slug?.trim() || undefined;
}

/**
 * Collects Google Ads click identifiers so the in-app booking flow (rendered
 * in an iframe on the app.* subdomain) can attribute the conversion to the
 * originating ad click. Reads from the current URL first, then falls back to
 * the _gcl_aw cookie (set by Google auto-tagging on the store domain).
 */
function collectClickIds(): Record<string, string> {
  const ids: Record<string, string> = {};
  if (typeof window === "undefined") return ids;

  const params = new URLSearchParams(window.location.search);
  for (const key of ["gclid", "gbraid", "wbraid", "gclsrc"]) {
    const val = params.get(key);
    if (val) ids[key] = val;
  }

  // Fallback: extract gclid from the _gcl_aw cookie ("GCL.<timestamp>.<gclid>")
  if (!ids.gclid && !ids.gbraid && !ids.wbraid) {
    const match = document.cookie.match(/(?:^|;\s*)_gcl_aw=([^;]+)/);
    if (match) {
      const parts = decodeURIComponent(match[1] ?? "").split(".");
      const gclid = parts[parts.length - 1];
      if (gclid && parts.length >= 3) ids.gclid = gclid;
    }
  }

  return ids;
}

const UTM_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

/**
 * Splits the touchpoints click_id format ("gclid:abc" | "fbclid:abc" |
 * "ttclid:abc") back into a query parameter name + value.
 */
function splitClickId(
  clickId?: string,
): { key: "gclid" | "fbclid" | "ttclid" | "msclkid"; value: string } | null {
  if (!clickId) return null;
  const idx = clickId.indexOf(":");
  if (idx <= 0) return null;
  const key = clickId.slice(0, idx);
  const value = clickId.slice(idx + 1);
  if (!value) return null;
  if (key === "gclid" || key === "fbclid" || key === "ttclid" || key === "msclkid") {
    return { key, value };
  }
  return null;
}

/**
 * Conversion-Audit #67: Der App-Pfad bekam frueher nur gclid/gbraid/wbraid.
 * Damit die App (app.* Subdomain, eigener Storage) dieselbe Quelle sieht wie
 * der Newsletter, haengen wir hier den
 * Attributionsspeicher (First/Last Touch) als Query-Parameter an:
 *
 *   utm_source, utm_medium, utm_campaign, utm_term, utm_content  (Last Touch,
 *                                                                 Fallback First)
 *   gclid | fbclid | ttclid                                       (Last, Fallback First)
 *   ft_source, ft_medium, ft_campaign, ft_click_id                (First Touch, nur
 *                                                                 wenn abweichend)
 *   ref_path                                                      (Seite, von der
 *                                                                 gebucht wurde)
 *
 * Werte aus der aktuellen URL (frischer Klick) haben Vorrang vor dem Speicher.
 */
export function collectAttributionParams(): Record<string, string> {
  const params: Record<string, string> = {};
  if (typeof window === "undefined") return params;

  const current = new URLSearchParams(window.location.search);
  for (const key of UTM_PARAMS) {
    const val = current.get(key);
    if (val) params[key] = val;
  }
  for (const key of ["gclid", "fbclid", "ttclid", "msclkid"] as const) {
    const val = current.get(key);
    if (val) params[key] = val;
  }

  const stored = readWireAttribution();
  const last = stored?.last ?? stored?.first;
  const first = stored?.first;

  if (last) {
    for (const key of UTM_PARAMS) {
      if (!params[key] && last[key]) params[key] = last[key] as string;
    }
    const cid = splitClickId(last.click_id) ?? splitClickId(first?.click_id);
    if (cid && !params.gclid && !params.fbclid && !params.ttclid && !params.msclkid) {
      params[cid.key] = cid.value;
    }
  }

  if (first && first !== last) {
    if (first.utm_source && first.utm_source !== params.utm_source) {
      params.ft_source = first.utm_source;
    }
    if (first.utm_medium && first.utm_medium !== params.utm_medium) {
      params.ft_medium = first.utm_medium;
    }
    if (first.utm_campaign && first.utm_campaign !== params.utm_campaign) {
      params.ft_campaign = first.utm_campaign;
    }
    const firstCid = splitClickId(first.click_id);
    if (firstCid && params[firstCid.key] !== firstCid.value) {
      params.ft_click_id = first.click_id as string;
    }
  }

  const refPath = window.location.pathname;
  if (refPath) params.ref_path = refPath;

  return params;
}

/**
 * Hat die Besucherin bei Cookiebot ausdruecklich abgelehnt (nur notwendige)?
 *
 * elanagency/myhb-os#205: Website und App teilen sich eine Cookiebot-Domain-
 * Gruppe, das domainuebergreifende Consent-Sharing ist an — aber Cookiebot
 * teilt nur Einwilligungen ab „Praeferenzen". Wer hier ablehnt, wurde im
 * Buchungsfenster (app.myhealthandbeauty.com) ein zweites Mal gefragt. Mit
 * `consent=necessary` speichert die App dieselbe Ablehnung, ohne zu fragen
 * (myhb-app/myhb-os#479). Weitergegeben wird nur die Ablehnung, nie eine
 * Zustimmung; ohne Antwort (Banner noch offen) nichts.
 */
export function hatAbgelehnt(): boolean {
  if (typeof window === "undefined") return false;
  const cb = (window as any).Cookiebot;
  if (!cb?.hasResponse || !cb.consent) return false;
  return !cb.consent.preferences && !cb.consent.statistics && !cb.consent.marketing;
}

export type AppBookingUrlOptions = {
  /** Rabattcode (z. B. Neukundenrabatt nach Newsletter-Anmeldung, #82/#74). */
  promo?: string | null;
  /**
   * Buchung nach „25 € Startguthaben sichern" (`start25`, lib/checkoutAttempt). Geht
   * als `offer=` an die App; GTM setzt damit den Schedule-Wert auf den
   * Neukundenpreis. Anders als `promo` zeigt die App dazu nichts an.
   */
  offer?: string | null;
  /**
   * Variante des A/B-Splits (#100). Geht als `ab_variant` an die App mit: Die
   * Buchung wird im iframe auf app.myhealthandbeauty.com abgeschlossen, das
   * abschliessende `booking_confirmed` pusht also die App in ihre eigene
   * Datenschicht. Seit dem Ende des Splits immer `app`.
   */
  abVariant?: BookingVariant | null;
  /**
   * Deployment des Klicks (ads = go., seo = www). Geht als `ab_source` an die
   * App, die es an ihre Funnel-Ereignisse haengt. Ohne Einwilligung gibt es
   * kein Quellen-Cookie, aus dem die App es sonst liest.
   */
  abSource?: AbSource | null;
  /**
   * Knopf am Split vorbei (Strapi-Methode `app-booking`, #128). Geht als
   * `ab_bypass=1` an die App, die es an alle Funnel-Ereignisse haengt; die
   * Auswertung (elanagency/myhb-os scripts/ab-auswertung.mjs) nimmt solche
   * Buchungen aus beiden Armen heraus.
   */
  abBypass?: boolean | null;
  /**
   * Behandlung der Seite fuer die Kontextzeile im Dialogkopf (#78). Kein
   * URL-Parameter — die App bekommt die Behandlung ueber `treatment=` (#66).
   */
  treatmentContext?: BookingTreatmentContext | null;
  /**
   * 07.10.2026: Token aus dem Rabatt-Dialog (lib/bookingLead.ts). Geht als
   * `lead=` an die App, die damit E-Mail und Handynummer vorbefuellt. Nur der
   * Token, nie die Daten selbst.
   */
  lead?: string | null;
  /** Reise-ID aus plugins/journey.client.ts (myhb-app/myhb-os#1088). */
  journeyId?: string | null;
  /**
   * Termin-Knopf aus dem Rabatt-Fenster (myhb-app/myhb-os#1030). Geht als
   * `date`/`time` an die App: Ist die Zeit dort noch frei, landet der Kunde
   * direkt in der Zusammenfassung, sonst auf dem Tag.
   */
  termin?: { date: string; time: string } | null;
};

/**
 * Appends click identifiers, UTM/attribution params and an optional promo
 * code to the booking URL as query params. Existing params on the URL
 * (e.g. venue/treatment deeplink) are kept; attribution never overrides them.
 */
export function buildBookingUrl(
  base: string,
  options?: AppBookingUrlOptions,
): string {
  try {
    const url = new URL(base);
    for (const [key, value] of Object.entries(collectClickIds())) {
      if (!url.searchParams.has(key)) url.searchParams.set(key, value);
    }
    for (const [key, value] of Object.entries(collectAttributionParams())) {
      if (!url.searchParams.has(key)) url.searchParams.set(key, value);
    }
    if (options?.promo && !url.searchParams.has("promo")) {
      url.searchParams.set("promo", options.promo);
    }
    // 25 € Startguthaben bei jeder Buchung mitgeben, nicht nur nach dem Knopf
    // (Benjamin 16.12.2026: "auch für organischen Traffic"). Ob jemand Neukunde
    // ist, entscheidet die App; Bestandskunden bekommen still nichts. Variante
    // ohne Angebot (/ab-beratung/...) bleibt ohne.
    const ohneAngebot = typeof window !== "undefined" && isAdsOfferBPath(window.location.pathname);
    const offer = options?.offer ?? (ohneAngebot ? null : NEUKUNDEN_OFFER);
    if (offer && !url.searchParams.has("offer")) {
      url.searchParams.set("offer", offer);
    }
    // Gutscheincode der Seite (Partner-Gutscheinkarte, app/lib/buchungsGutschein.ts).
    url.search = new URL(mitGutschein(url.toString(), buchungsGutschein())).search;
    // Werbeangebot mit Guthaben aus dem Anzeigenlink (myhb-app/myhb-os#2188).
    // Die App liest `angebot=` vor `offer=`; ob Guthaben gebucht wird,
    // entscheidet allein ihre Datenbank (Tabelle werbeangebote).
    {
      const mitA = new URL(mitAngebot(url.toString(), aktuellesAngebot()));
      url.search = mitA.search;
    }
    if (options?.abVariant && !url.searchParams.has("ab_variant")) {
      url.searchParams.set("ab_variant", options.abVariant);
    }
    if (options?.abSource && !url.searchParams.has("ab_source")) {
      url.searchParams.set("ab_source", options.abSource);
    }
    if (options?.abBypass && !url.searchParams.has("ab_bypass")) {
      url.searchParams.set("ab_bypass", "1");
    }
    // Sitzung der Website an die App geben, damit Klick und App-Schritte in
    // funnel_events zusammengehoeren (elanagency/myhb-os#521).
    if (!url.searchParams.has("fp_sid")) {
      url.searchParams.set("fp_sid", getFunnelSessionId());
    }
    // Buchungsversuch des Klicks an die App geben (elanagency/myhb-os#400):
    // `click_booking` hier und `booking_start` dort tragen dieselbe
    // event_id, Meta zaehlt InitiateCheckout einmal.
    const checkoutId = currentCheckoutId();
    if (checkoutId && !url.searchParams.has("checkout_id")) {
      url.searchParams.set("checkout_id", checkoutId);
    }
    if (options?.lead) {
      const mitLead = new URL(withLeadToken(url.toString(), options.lead));
      url.search = mitLead.search;
    }
    if (options?.termin && /^\d{4}-\d{2}-\d{2}$/.test(options.termin.date) && /^\d{2}:\d{2}$/.test(options.termin.time)) {
      url.searchParams.set("date", options.termin.date);
      url.searchParams.set("time", options.termin.time);
    }
    if (options?.journeyId && !url.searchParams.has("jid")) {
      url.searchParams.set("jid", options.journeyId);
    }
    if (hatAbgelehnt() && !url.searchParams.has("consent")) {
      url.searchParams.set("consent", "necessary");
    }
    // Sprache der Seite mitgeben (elanagency/myhb-os#205). Ohne das richtete
    // sich die App nach der Browsersprache: deutsche Seite + englisches Handy
    // = englische Buchung. Die App kennt nur de und en; alles andere laesst
    // sie weiter ueber den Browser entscheiden.
    const seitenSprache = typeof document !== "undefined"
      ? document.documentElement.lang.slice(0, 2).toLowerCase()
      : "";
    if ((seitenSprache === "de" || seitenSprache === "en") && !url.searchParams.has("lang")) {
      url.searchParams.set("lang", seitenSprache);
    }
    return url.toString();
  } catch {
    return base;
  }
}

export function useAppBookingDialog() {
  const dialog = useDialog();

  function openAppBookingDialog(
    header?: string,
    url: string = APP_BOOKING_URL,
    options?: AppBookingUrlOptions,
  ) {
    // Kontaktpunkte bis zur Buchung (myhb-app/myhb-os#1088): Liste jetzt
    // einmal senden, die Reise-ID geht als `jid=` an die App, die sie nach der
    // Buchung an den Termin haengt. Ohne Einwilligung liefert $journeyId null.
    const { $journeyId, $sendJourney } = useNuxtApp();
    $sendJourney();
    const jid = $journeyId();
    const bookingUrl = buildBookingUrl(url, jid ? { ...options, journeyId: jid } : options);
    dialog.open(
      defineAsyncComponent(
        () => import("~/components/ui/organism/AppBookingDialog.vue"),
      ),
      {
        data: {
          url: bookingUrl,
          // Fuer das `href` des Notausgangs: ohne Lead-Token, weil das
          // Klick-Tracking (#155) `href` als `link_url` mitschreibt.
          linkUrl: withoutLeadToken(bookingUrl),
          // Messung zu elanagency/myhb-os#205 (Abbruch Klick -> App geladen):
          // ab hier laeuft die Uhr fuer `booking_embed_ready` und
          // `booking_dialog_closed` (#141).
          openedAt: import.meta.client ? performance.now() : undefined,
          abVariant: options?.abVariant ?? undefined,
          abBypass: options?.abBypass ? true : undefined,
          treatmentContext: options?.treatmentContext ?? undefined,
        },
        props: {
          modal: true,
          draggable: false,
          header: header || "Termin buchen",
          style: {
            width: "600px",
            height: "98svh",
            maxHeight: "98svh",
            margin: "0",
            padding: "0",
          },
          contentStyle: {
            height: "100%",
            padding: "0",
          },
          breakpoints: {
            "960px": "100vw",
            "640px": "100vw",
          },
        },
      },
    );
  }

  return { openAppBookingDialog };
}
