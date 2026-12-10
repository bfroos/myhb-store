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

  // Der Browser stellt sonst bei jedem Adresswechsel (?s=…) die alte
  // Scrollposition wieder her und zieht gegen unser "nach oben". Ergebnis
  // war ein Header, der beim Klicken hin und her sprang (Benjamin 10.12.2026).
  let vorherRestoration: ScrollRestoration | undefined;
  onMounted(() => {
    vorherRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
  });
  onBeforeUnmount(() => {
    if (vorherRestoration) history.scrollRestoration = vorherRestoration;
  });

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

  /**
   * Nach einem Schrittwechsel an den Seitenanfang, aber erst, wenn der neue
   * Schritt gezeichnet ist. Vorher scrollte die Seite, solange noch der alte
   * Schritt stand, und landete je nach Hoehe ein Stueck unter dem Header.
   */
  async function nachOben() {
    if (!import.meta.client) return;
    await nextTick();
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }

  /** Nach jedem Schritt vorwaerts aufrufen (nachdem der Verlauf gewachsen ist). */
  function vorwaerts() {
    router.push({ query: { ...route.query, s: String(tiefe()) } });
  }

  /** Der Zurueck-Knopf im Funnel geht denselben Weg wie die Browser-Taste. */
  function zurueck() {
    if (tiefe() > 0) router.back();
  }

  return { vorwaerts, zurueck, nachOben };
}
