import { loadRaw } from "~/lib/attribution";
import { rabattBerechtigt } from "#shared/rabattBerechtigt";
import { googleRabattSichtbar } from "#shared/adsOfferVariant";

/**
 * Darf dieser Besucher den 20-%-Neukundenrabatt sehen? (shared/rabattBerechtigt.ts)
 *
 * Auf dem Server und vor dem Mount immer false: Seiten werden gecacht, und
 * wer den Stempel nicht hat, darf den Knopf auch nicht kurz sehen. Nach dem
 * Mount zählen der gespeicherte Stempel und die Parameter der aktuellen URL
 * (das utm-persist-Plugin hat sie dann meist schon gespeichert, ohne
 * Einwilligung aber nur in der Sitzung).
 *
 * Google (go.*): Solange Google mit Rabatt wirbt, sieht jeder Besucher dort
 * den Rabatt, auch ohne Meta-Berührung (googleRabattSichtbar). Bis zum
 * 08.12.2026 hing das am Schalter des A/B-Tests; seit dessen Ende am 22.11.
 * fehlte der Knopf deshalb für alle Google-Besucher (myhb-app/myhb-os#1843).
 */
export function useRabattBerechtigt() {
  const berechtigt = useState<boolean>("myhb_rabatt_berechtigt", () => false);
  const { isAdsMode } = useSiteModeFlags();
  onMounted(() => {
    if (berechtigt.value) return;
    if (
      googleRabattSichtbar({
        isAdsMode: isAdsMode.value,
        path: window.location.pathname,
        cookie: document.cookie,
      })
    ) {
      berechtigt.value = true;
      return;
    }
    const q = new URLSearchParams(window.location.search);
    berechtigt.value = rabattBerechtigt(loadRaw(), {
      utm_source: q.get("utm_source") ?? undefined,
      utm_medium: q.get("utm_medium") ?? undefined,
      fbclid: q.get("fbclid") ?? undefined,
    });
  });
  return berechtigt;
}
