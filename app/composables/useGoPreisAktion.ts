import type { MaybeRefOrGetter } from "vue";
import { goPreisAktionFuer, type GoPreisAktionInput } from "#shared/goPreisAktion";

/**
 * Preisaktion der go.*-Seite (shared/goPreisAktion.ts), nur im Ads-Modus.
 *
 * Datum und Caching: Die Seiten sind ISR-gecacht (15 Min., danach liefert
 * Vercel beim ersten Aufruf noch einmal die alte Fassung und baut im
 * Hintergrund neu). Deshalb entscheidet der Browser nach dem Mount mit seiner
 * eigenen Uhr, Berliner Datum. Der Server rendert vor: Sein Zeitpunkt reist im
 * Payload mit (useState), damit der Browser beim Hydrieren dasselbe zeichnet
 * und der Preis nicht flackert, und damit Google (AdsBot) im Dezember den
 * Aktionspreis schon im HTML sieht. Am 01.01. zeigt eine alte Cache-Fassung
 * nach dem Mount sofort wieder den 20-%-Stand; das HTML selbst ist spaetestens
 * nach dem naechsten Neuaufbau richtig.
 */
export function useGoPreisAktion(
  input: MaybeRefOrGetter<Omit<GoPreisAktionInput, "jetzt"> & { aus?: boolean }>,
) {
  const { isAdsMode } = useSiteModeFlags();
  const jetzt = useState<number>("myhb_go_preisaktion_jetzt", () => Date.now());
  onMounted(() => {
    jetzt.value = Date.now();
  });
  return computed(() => {
    const i = toValue(input);
    if (!isAdsMode.value || i.aus) return null;
    return goPreisAktionFuer({ ...i, jetzt: new Date(jetzt.value) });
  });
}
