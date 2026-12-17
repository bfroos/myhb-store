import type { Ref } from "vue";

/**
 * Laesst Zahlen einmal hochzaehlen, sobald sie ins Bild scrollen. Nur auf der
 * bewegten Seiten von www (.seite-bewegt). Im HTML steht immer der Endwert, ohne
 * JavaScript oder bei reduzierter Bewegung bleibt er einfach stehen.
 */
export function useHochzaehlen(wurzel: Ref<HTMLElement | null>, auswahl: string) {
  let beobachter: IntersectionObserver | null = null;
  let rahmen = 0;
  let zuruecksetzen: (() => void) | null = null;

  onMounted(() => {
    const el = wurzel.value;
    if (!el?.closest(".seite-bewegt") || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Schon sichtbar oder weiter oben: nicht nachtraeglich auf 0 springen.
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    beobachter = new IntersectionObserver((eintraege) => {
      if (!eintraege.some((e) => e.isIntersecting)) return;
      beobachter?.disconnect();
      starten(el);
    });
    beobachter.observe(el);
  });

  function starten(el: HTMLElement) {
    const ziele = [...el.querySelectorAll<HTMLElement>(auswahl)].flatMap((knoten) => {
      const text = knoten.textContent ?? "";
      const ziel = Number(text.replace(/\D/g, ""));
      if (!ziel) return [];
      const trenner = text.match(/\d(\D)\d{3}/)?.[1] ?? "";
      const anhang = text.match(/\D*$/)?.[0] ?? "";
      const schreiben = (n: number) => {
        knoten.textContent = String(n).replace(/\B(?=(\d{3})+$)/g, trenner) + anhang;
      };
      return [{ ziel, schreiben, fertig: () => (knoten.textContent = text) }];
    });
    zuruecksetzen = () => ziele.forEach((z) => z.fertig());

    const dauer = 1600;
    let beginn = 0;
    const schritt = (jetzt: number) => {
      beginn ||= jetzt;
      const t = Math.min((jetzt - beginn) / dauer, 1);
      if (t === 1) {
        zuruecksetzen?.();
        return;
      }
      const weich = 1 - (1 - t) ** 4;
      ziele.forEach((z) => z.schreiben(Math.round(z.ziel * weich)));
      rahmen = requestAnimationFrame(schritt);
    };
    rahmen = requestAnimationFrame(schritt);
  }

  onBeforeUnmount(() => {
    beobachter?.disconnect();
    cancelAnimationFrame(rahmen);
    zuruecksetzen?.();
  });
}
