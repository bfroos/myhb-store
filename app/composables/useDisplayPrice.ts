import {
  isSurgeryPathKey,
  newCustomerPriceCent,
  newCustomerPriceLabel,
} from "#shared/newCustomerOffer";
import { ADS_NO_DISCOUNT } from "#shared/adsOfferVariant";
import {
  formatPriceInEuro,
  type FormatPriceInEuroOptions,
} from "~/utils/formatPriceInEuro";

/**
 * Preisanzeige fuer Behandlungen.
 *
 * go.* (Ads-Modus, Deutsch): Neukundenpreis mit Sternchen ("ab 124,99 €*",
 * shared/newCustomerOffer.ts), sonst wie bisher formatPriceInEuro. Nur fuer
 * die Anzeige — Tracking, JSON-LD und Buchungsdaten nutzen weiter die
 * regulaeren Preise.
 */
export function useDisplayPrice() {
  const { isAdsMode } = useSiteModeFlags();
  const { locale } = useI18n();

  const showsNewCustomerPrice = computed(
    // Google ohne Rabatt (#2042): solange ADS_NO_DISCOUNT an ist, nirgends.
    () => !ADS_NO_DISCOUNT && isAdsMode.value && String(locale.value || "de").startsWith("de"),
  );

  function formatDisplayPrice(
    priceInEuroCent?: number | null,
    options: FormatPriceInEuroOptions = {},
  ): string {
    if (showsNewCustomerPrice.value && priceInEuroCent) {
      const label = newCustomerPriceLabel(
        priceInEuroCent,
        options.prefix,
      );
      if (label) return label;
    }
    return formatPriceInEuro(priceInEuroCent ?? 0, options);
  }

  /**
   * Neukundenpreis in Cent fuer Preislisten (/preise), oder `null`: auf www,
   * bei Schoenheits-OPs (bewusst ausgenommen) und bis 99,99 €. Dann bleibt der regulaere Preis die einzige Angabe.
   */
  function newCustomerCent(
    priceInEuroCent?: number | null,
    pathKey?: string | null,
  ): number | null {
    if (!showsNewCustomerPrice.value || !priceInEuroCent) return null;
    if (isSurgeryPathKey(pathKey)) return null;
    return newCustomerPriceCent(priceInEuroCent);
  }

  return {
    formatDisplayPrice,
    showsNewCustomerPrice,
    newCustomerCent,
  };
}
