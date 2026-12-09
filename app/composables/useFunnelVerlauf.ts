/**
 * Browser-Zurueck in den Recruiting-Funnels (/karriere/bewerben/..., myhb-os#1462).
 *
 * Die Funnels wechseln Seiten und Fragen nur im Speicher. Ohne eigenen
 * Verlaufseintrag fuehrte die Zurueck-Taste (Android, Wischgeste, Meta-In-App-
 * Browser) aus dem ganzen Funnel heraus, meist zurueck zur Anzeige, und alle
 * Antworten waren weg. Perspective legt je Schritt eine eigene Adresse an.
 *
 * Hier bekommt jeder Schritt einen Eintrag `?s=<Tiefe>`. Geht der Browser
 * zurueck, ruft der Funnel `zurueckIntern` so oft, bis die Tiefe wieder passt.
 * Die Kampagnen-Parameter (utm_*, fbclid) bleiben in der Adresse erhalten.
 */
export function useFunnelVerlauf(tiefe: () => number, zurueckIntern: () => void) {
  const route = useRoute();
  const router = useRouter();

  // Neu geladen mitten im Funnel: die Antworten sind weg, also von vorn.
  onMounted(() => {
    if (route.query.s === undefined) return;
    const { s: _s, ...query } = route.query;
    router.replace({ query });
  });

  watch(
    () => route.query.s,
    (s) => {
      const ziel = Number(s ?? 0) || 0;
      while (tiefe() > ziel) zurueckIntern();
    },
  );

  /** Nach jedem Schritt vorwaerts aufrufen (nachdem der Verlauf gewachsen ist). */
  function vorwaerts() {
    router.push({ query: { ...route.query, s: String(tiefe()) } });
  }

  /** Der Zurueck-Knopf im Funnel geht denselben Weg wie die Browser-Taste. */
  function zurueck() {
    if (tiefe() > 0) router.back();
  }

  return { vorwaerts, zurueck };
}
