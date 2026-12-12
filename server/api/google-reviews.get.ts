/**
 * Bewertung eines Standorts ueber die Google Places API.
 *
 * Nur placeIds der eigenen Standorte sind erlaubt (myhb-app/myhb-os#3857):
 * jede neue ID umgeht den Cache und kostet einen Places-Aufruf auf unseren
 * Schluessel. Die Liste ist GOOGLE_RATINGS in app/utils/schemaLocation.ts,
 * die die Action "Update Google Ratings" taeglich fuer alle aktiven Standorte
 * pflegt (scripts/update-google-ratings.ts).
 */
import { GOOGLE_RATINGS } from "~~/app/utils/schemaLocation";

const PLACE_ID_FORMAT = /^[A-Za-z0-9_-]{10,200}$/;
const ERLAUBTE_PLACE_IDS = new Set(Object.keys(GOOGLE_RATINGS));

function erlaubtePlaceId(wert: unknown): string | null {
  if (typeof wert !== "string") return null;
  const placeId = wert.trim();
  if (!PLACE_ID_FORMAT.test(placeId)) return null;
  return ERLAUBTE_PLACE_IDS.has(placeId) ? placeId : null;
}

type GooglePlaceDetailsResponse = {
  rating?: number;
  userRatingCount?: number;
};

const RATE_LIMIT_REQUESTS = 60;
const RATE_LIMIT_WINDOW_MS = 60_000;

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function getClientId(event: import("h3").H3Event): string {
  const forwarded = getHeader(event, "x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const xRealIp = getHeader(event, "x-real-ip");
  if (xRealIp) return xRealIp;
  return "unknown";
}

function checkRateLimit(clientId: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(clientId);
  if (!entry) {
    rateLimitMap.set(clientId, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return true;
  }
  if (now >= entry.resetAt) {
    rateLimitMap.set(clientId, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return true;
  }
  entry.count += 1;
  if (entry.count > RATE_LIMIT_REQUESTS) return false;
  return true;
}

export default defineCachedEventHandler(
  async (event) => {
    const clientId = getClientId(event);
    if (!checkRateLimit(clientId)) {
      throw createError({
        statusCode: 429,
        statusMessage: "Too Many Requests",
      });
    }

    const config = useRuntimeConfig(event);
    const apiKey = config.googlePlacesApiKey as string | undefined;

    const placeId = erlaubtePlaceId(getQuery(event).placeId);
    if (!placeId) {
      throw createError({
        statusCode: 400,
        statusMessage: "Invalid placeId",
      });
    }

    if (!apiKey) {
      throw createError({
        statusCode: 500,
        statusMessage: "Reviews unavailable",
      });
    }

    const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`;

    try {
      const res = await $fetch<GooglePlaceDetailsResponse>(url, {
        query: {
          fields: "rating,userRatingCount",
          key: apiKey,
        },
      });

      return {
        placeId,
        placeName: null,
        placeUrl: `https://www.google.com/maps/place/?q=place_id:${placeId}`,
        rating: res?.rating ?? null,
        userRatingsTotal: res?.userRatingCount ?? null,
      };
    } catch (error: any) {
      // Details nur ins Log (die Fehlermeldung kann die Anfrage-URL enthalten).
      console.error("[google-reviews] Places-Aufruf fehlgeschlagen", error?.statusCode ?? "unbekannt");
      throw createError({
        statusCode: 502,
        statusMessage: "Google Places API error",
      });
    }
  },
  {
    maxAge: process.env.NODE_ENV === "production" ? 60 * 60 * 6 : 0,
    staleMaxAge: process.env.NODE_ENV === "production" ? 60 * 60 * 24 * 7 : 0,
    getKey: (event) => {
      const query = getQuery(event);
      // Unbekannte IDs teilen sich einen Schluessel und landen ohnehin bei 400.
      const placeId = erlaubtePlaceId(query.placeId) ?? "ungueltig";
      return `google-reviews:${placeId}`;
    },
  },
);
