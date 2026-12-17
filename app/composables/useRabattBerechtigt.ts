import { isAdsOfferBPath } from "#shared/adsOfferVariant";

/**
 * Wer sieht das Angebot fuer Neukunden (25 € Startguthaben)?
 *
 * Seit 16.12.2026 alle Besucher (Benjamin: „auch für organischen Traffic“).
 * Die 20 % davor sah nur, wer ueber eine Anzeige kam. Ausgenommen bleibt
 * Variante B auf go. (/ab-beratung/...), die ohne Angebot wirbt.
 */
export function useRabattBerechtigt() {
  const route = useRoute();
  return computed(() => !isAdsOfferBPath(route.path));
}
