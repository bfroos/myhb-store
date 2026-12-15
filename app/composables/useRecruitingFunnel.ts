/**
 * Ablauf der Recruiting-Funnels (/karriere/bewerben/<stadt> und
 * /karriere/bewerben/kundenberater/<stadt>).
 *
 * Der Schritt steht in der Adresse (?s=…). Damit fuehrt die Zurueck-Geste am
 * Handy einen Schritt zurueck statt aus dem Funnel hinaus zu Instagram, und
 * jeder Schritt ist in der Auswertung ein eigener Seitenaufruf. Antworten und
 * Kontaktfelder liegen zusaetzlich im sessionStorage des Tabs: ein Neuladen
 * oder ein versehentliches Zurueck kostet keine Eingaben. Nach dem Absenden
 * wird der Eintrag geloescht.
 */
import {
  ersteOffeneFrage,
  type FunnelFrage,
  type FunnelRolle,
  type FunnelStadt,
} from "#shared/recruitingFunnel";

export interface FunnelKontaktForm {
  /** Ein Feld wie bei Perspective (Aerzte); wird beim Absenden in Vor- und Nachname geteilt. */
  name: string;
  vorname: string;
  nachname: string;
  email: string;
  telefon: string;
  wohnort: string;
  datenschutz: boolean;
  website: string;
}

const istFrageSchritt = (s: string) => /^f\d+$/.test(s);

export function useRecruitingFunnel(opts: {
  rolle: FunnelRolle;
  stadt: FunnelStadt;
  fragen: readonly FunnelFrage[];
  /** Leseseiten zwischen der ersten Frage (Startseite) und den uebrigen Fragen. */
  infoSeiten?: readonly string[];
}) {
  const route = useRoute();
  const router = useRouter();
  const { trackEvent } = useGoogleAnalytics();

  // Frage 0 steht auf der Startseite, die uebrigen bekommen je einen Schritt.
  const schritte: string[] = [
    "start",
    ...(opts.infoSeiten ?? []),
    ...opts.fragen.slice(1).map((_, i) => `f${i + 1}`),
    "kontakt",
  ];

  const schritt = computed(() => {
    const s = String(route.query.s ?? "");
    return schritte.includes(s) ? s : "start";
  });
  const schrittIndex = computed(() => schritte.indexOf(schritt.value));
  const frageIndex = computed(() =>
    istFrageSchritt(schritt.value) ? Number(schritt.value.slice(1)) : 0,
  );
  const erfolg = ref(false);
  // Ein Balken ueber alles; 100 % erst, wenn die Bewerbung wirklich raus ist.
  const fortschritt = computed(() =>
    erfolg.value
      ? 100
      : Math.round(((schrittIndex.value + 1) / (schritte.length + 1)) * 100),
  );

  const antworten = reactive<Record<string, string>>({});
  const form = reactive<FunnelKontaktForm>({
    name: "",
    vorname: "",
    nachname: "",
    email: "",
    telefon: "",
    wohnort: "",
    datenschutz: false,
    website: "",
  });

  const speicherKey = `rf:${opts.rolle}:${opts.stadt.slug}`;

  function laden() {
    try {
      const roh = window.sessionStorage.getItem(speicherKey);
      if (!roh) return;
      const daten = JSON.parse(roh) as {
        antworten?: Record<string, string>;
        form?: Partial<FunnelKontaktForm>;
      };
      Object.assign(antworten, daten.antworten ?? {});
      for (const feld of ["name", "vorname", "nachname", "email", "telefon", "wohnort"] as const) {
        if (typeof daten.form?.[feld] === "string") form[feld] = daten.form[feld]!;
      }
    } catch {
      // Privater Modus oder kaputter Eintrag: dann eben ohne Zwischenstand.
    }
  }

  function speichern() {
    try {
      const { name, vorname, nachname, email, telefon, wohnort } = form;
      window.sessionStorage.setItem(
        speicherKey,
        JSON.stringify({ antworten, form: { name, vorname, nachname, email, telefon, wohnort } }),
      );
    } catch {
      // siehe laden()
    }
  }

  function vergessen() {
    try {
      window.sessionStorage.removeItem(speicherKey);
    } catch {
      // siehe laden()
    }
  }

  function queryFuer(s: string) {
    const { s: _alt, ...rest } = route.query;
    return s === "start" ? rest : { ...rest, s };
  }

  function geheZu(s: string, ersetzen = false) {
    const ziel = { path: route.path, query: queryFuer(s) };
    return ersetzen ? router.replace(ziel) : router.push(ziel);
  }

  function weiter() {
    const naechster = schritte[schrittIndex.value + 1];
    if (naechster) geheZu(naechster);
  }

  function zurueck() {
    if (schrittIndex.value <= 0) return;
    // Kam man ueber einen Klick im Funnel hierher, ist der Verlauf der
    // richtige Weg zurueck. Bei direktem Einstieg (Neuladen) gibt es ihn nicht.
    if (import.meta.client && window.history.state?.back) {
      router.back();
      return;
    }
    geheZu(schritte[schrittIndex.value - 1]!, true);
  }

  function beantworte(frage: FunnelFrage, antwort: string) {
    antworten[frage.id] = antwort;
    weiter();
  }

  /** Schritt, auf dem die Frage mit diesem Index steht. */
  const schrittFuerFrage = (i: number) => (i <= 0 ? "start" : `f${i}`);

  /** Fehlt vor dem aktuellen Schritt eine Antwort, dorthin zurueck. */
  function lueckePruefen() {
    const offen = ersteOffeneFrage(antworten, opts.rolle);
    if (offen === -1) return;
    const zuWeit =
      schritt.value === "kontakt" ||
      (istFrageSchritt(schritt.value) && frageIndex.value > offen);
    if (zuWeit) geheZu(schrittFuerFrage(offen), true);
  }

  function zurOffenenFrage() {
    const offen = ersteOffeneFrage(antworten, opts.rolle);
    if (offen !== -1) geheZu(schrittFuerFrage(offen));
  }

  function fokusSetzen() {
    // Zwischen zwei Fragen blendet die alte erst aus (Transition out-in): das
    // Ziel im ausblendenden Block zählt nicht, sonst landet der Fokus im Nichts.
    const ziel = Array.from(
      document.querySelectorAll<HTMLElement>(".rf [data-rf-fokus]")
    ).find((el) => !el.closest(".rf-wechsel-leave-active"));
    if (ziel) {
      ziel.focus({ preventScroll: true });
      return;
    }
    if (fokusVersuche++ < 8) window.setTimeout(fokusSetzen, 60);
  }

  let fokusVersuche = 0;
  function fokusNachWechsel() {
    fokusVersuche = 0;
    nextTick(fokusSetzen);
  }

  function melde(name: string) {
    trackEvent("career_funnel_step", {
      job_type: opts.rolle,
      location_slug: opts.stadt.slug,
      step: schrittIndex.value + 1,
      step_name: name,
    });
  }

  function abgeschlossen() {
    erfolg.value = true;
    vergessen();
    if (import.meta.client) {
      window.scrollTo({ top: 0 });
      fokusNachWechsel();
    }
  }

  // Der Browser stellt sonst bei jedem Adresswechsel (?s=…) die alte
  // Scrollposition wieder her und zieht gegen unser "nach oben": der Header
  // sprang beim Klicken hin und her (Benjamin 10.12.2026).
  let vorherRestoration: ScrollRestoration | undefined;
  onMounted(() => {
    vorherRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
  });
  onBeforeUnmount(() => {
    if (vorherRestoration) history.scrollRestoration = vorherRestoration;
  });

  onMounted(() => {
    laden();
    lueckePruefen();
    watch([antworten, form], speichern, { deep: true });
  });

  watch(schritt, (neu) => {
    if (!import.meta.client) return;
    lueckePruefen();
    window.scrollTo({ top: 0 });
    fokusNachWechsel();
    melde(neu);
  });

  return {
    schritt,
    schrittIndex,
    frageIndex,
    fortschritt,
    erfolg,
    antworten,
    form,
    weiter,
    zurueck,
    beantworte,
    zurOffenenFrage,
    abgeschlossen,
  };
}
