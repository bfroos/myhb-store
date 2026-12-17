import type { Ref } from "vue";

/**
 * Laesst eine Kartenreihe auf der Startseite langsam von allein laufen, damit
 * man sieht, dass noch mehr kommt (Benjamin 17.12.2026). Laeuft auch, waehrend
 * die Seite gescrollt wird. Maus oder Tastatur auf der Reihe: Pause. Wer selbst
 * wischt, klickt oder die Pfeile nutzt, uebernimmt; dann bleibt sie stehen.
 * Bei reduzierter Bewegung passiert nichts.
 */
const TEMPO = 28; // Pixel je Sekunde

export function useVonAlleinScrollen(reihe: Ref<HTMLElement | null>, aktiv: () => boolean) {
  let aufraeumen: (() => void) | null = null;

  onMounted(() => {
    const el = reihe.value;
    const rahmen = el?.parentElement;
    if (!aktiv() || !el || !rahmen?.closest(".start-bewegt")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let sichtbar = false;
    let gehalten = false;
    let beruehrt = false;
    let raf = 0;
    let zuletzt = 0;
    let position = 0;
    let richtung = 1;
    let warten = 0;

    const anhalten = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      el.style.scrollSnapType = "";
      el.style.scrollBehavior = "";
    };
    const schritt = (jetzt: number) => {
      raf = requestAnimationFrame(schritt);
      // Hat jemand anderes gescrollt (Wischen, Nachlauf), uebernimmt der Nutzer.
      if (Math.abs(el.scrollLeft - position) > 3) return beenden();
      const ende = el.scrollWidth - el.clientWidth;
      const vergangen = Math.min(jetzt - zuletzt, 50);
      zuletzt = jetzt;
      if (ende <= 0 || jetzt < warten) return;
      position = Math.max(0, Math.min(ende, position + (richtung * TEMPO * vergangen) / 1000));
      el.scrollLeft = position;
      if (position >= ende || position <= 0) {
        richtung = position >= ende ? -1 : 1;
        warten = jetzt + 1500;
      }
    };
    const pruefen = () => {
      const soll = sichtbar && !gehalten && !beruehrt;
      if (soll && !raf) {
        el.style.scrollSnapType = "none";
        el.style.scrollBehavior = "auto";
        position = el.scrollLeft;
        zuletzt = performance.now();
        warten = zuletzt + 600;
        raf = requestAnimationFrame(schritt);
      } else if (!soll && raf) {
        anhalten();
      }
    };

    const stopp = new AbortController();
    const opt = { passive: true, signal: stopp.signal } as const;
    const beobachter = new IntersectionObserver(
      ([e]) => {
        sichtbar = !!e?.isIntersecting;
        pruefen();
      },
      { threshold: 0.25 },
    );
    function beenden() {
      anhalten();
      stopp.abort();
      beobachter.disconnect();
    }
    aufraeumen = beenden;

    // Beruehren kann auch nur senkrechtes Scrollen der Seite sein: pausieren und
    // weiterlaufen, ausser die Reihe wurde dabei seitlich bewegt.
    let start = 0;
    rahmen.addEventListener("touchstart", () => {
      beruehrt = true;
      pruefen();
      start = el.scrollLeft;
    }, opt);
    const losgelassen = () => {
      if (Math.abs(el.scrollLeft - start) > 8) return beenden();
      beruehrt = false;
      pruefen();
    };
    rahmen.addEventListener("touchend", losgelassen, opt);
    rahmen.addEventListener("touchcancel", losgelassen, opt);
    rahmen.addEventListener("click", beenden, opt);
    rahmen.addEventListener("keydown", (e) => e.key !== "Tab" && beenden(), opt);
    rahmen.addEventListener("wheel", (e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && beenden(), opt);
    const halten = (an: boolean) => () => {
      gehalten = an;
      pruefen();
    };
    rahmen.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && halten(true)(), opt);
    rahmen.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && halten(false)(), opt);
    rahmen.addEventListener("focusin", halten(true), opt);
    rahmen.addEventListener("focusout", halten(false), opt);

    beobachter.observe(el);
  });

  onBeforeUnmount(() => aufraeumen?.());
}
