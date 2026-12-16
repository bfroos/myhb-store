<template>
  <!-- myhb-os#1445: Startseiten-Teaser der kostenlosen Hautanalyse, bebildert
       (Benjamin 30.10.2026: Text plus Knopf war zu lieblos). Die Chips nennen
       nur, WAS die Analyse anschaut, keine Ergebnisse und keine Behandlung (HWG). -->
  <UiLayoutSectionBlock spacing="sibling">
    <section class="ha-teaser" data-track-placement="hautanalyse_cta">
      <figure class="ha-teaser__media">
        <img
          class="ha-teaser__img"
          :src="BILD.large"
          :srcset="`${BILD.large} 800w, ${BILD.original} 1600w`"
          sizes="(min-width: 900px) 50vw, 100vw"
          width="800"
          height="533"
          loading="lazy"
          decoding="async"
          alt="Frau macht ein Selfie mit dem Handy"
        />
        <span class="ha-teaser__frame" aria-hidden="true">
          <span class="ha-teaser__scan" />
        </span>
        <!-- Exploded View: Beim Scrollen loest sich der Gesichtsausschnitt in vier
             beschriftete Ebenen und setzt sich wieder zusammen. Reines CSS, siehe
             unten. Gleiche Bilddatei wie oben, daher kein zweiter Download. -->
        <div class="ha-teaser__layers" aria-hidden="true">
          <div
            v-for="ebene in EBENEN"
            :key="ebene.art"
            class="ha-teaser__layer"
            :class="`ha-teaser__layer--${ebene.art}`"
          >
            <div class="ha-teaser__sheet">
              <img
                :src="BILD.large"
                :srcset="`${BILD.large} 800w, ${BILD.original} 1600w`"
                sizes="(min-width: 900px) 50vw, 100vw"
                width="800"
                height="533"
                loading="lazy"
                decoding="async"
                alt=""
              />
              <svg v-if="ebene.art === 'linien'" viewBox="0 0 70 100" preserveAspectRatio="none">
                <path d="M11 27Q32 17 55 23M7 37Q31 27 59 32M6 47Q32 38 61 41M7 57Q34 50 62 51M9 67Q36 62 61 61M14 77Q38 74 58 71M22 86Q40 85 53 80" />
                <path d="M30 10Q34 46 42 92M19 14Q15 50 29 89M43 10Q53 46 52 86" />
              </svg>
            </div>
            <span class="ha-teaser__label">{{ ebene.name }}</span>
          </div>
        </div>
        <ul class="ha-teaser__chips" aria-label="Was die Analyse anschaut">
          <li v-for="chip in CHIPS" :key="chip">{{ chip }}</li>
        </ul>
      </figure>

      <div class="ha-teaser__body">
        <p class="ha-teaser__kicker">Neu · kostenlos</p>
        <h2 class="ha-teaser__title">Deine Hautanalyse per Selfie</h2>
        <ol class="ha-teaser__steps">
          <li><strong>Selfie machen</strong> in unserer App</li>
          <li><strong>Hautbild sehen</strong> in rund 30 Sekunden</li>
          <li><strong>Besprechen</strong> in einer kostenlosen Beratung bei uns</li>
        </ol>
        <UiAtomBaseButton
          class="ha-teaser__cta"
          as="a"
          :href="href"
          variant="secondary"
          size="lg"
        >
          Kostenlose Hautanalyse starten
        </UiAtomBaseButton>
        <p class="ha-teaser__hint">
          Mit kostenlosem Konto. KI-gestützt, ersetzt keine ärztliche Untersuchung.
        </p>
      </div>
    </section>
  </UiLayoutSectionBlock>
</template>

<script setup lang="ts">
import { hautanalyseDeeplink } from "#shared/hautanalyseCta";

/** Strapi-Mediathek, Datei 876 (Selfie-Motiv). */
const BILD = {
  large:
    "https://media.myhealthandbeauty.app/large_attractive_young_woman_holding_camera_stretched_hand_taking_selfie_making_her_photo_mobile_phone_smiling_standing_white_background_1_1f47acbb21.webp",
  original:
    "https://media.myhealthandbeauty.app/attractive_young_woman_holding_camera_stretched_hand_taking_selfie_making_her_photo_mobile_phone_smiling_standing_white_background_1_1f47acbb21.webp",
};
const EBENEN = [
  { art: "linien", name: "Linien" },
  { art: "feuchtigkeit", name: "Feuchtigkeit" },
  { art: "poren", name: "Poren" },
  { art: "hautbild", name: "Hautbild" },
] as const;
const CHIPS = EBENEN.map((ebene) => ebene.name);

const href = hautanalyseDeeplink("startseite", "startseite");
</script>

<style scoped>
.ha-teaser {
  display: grid;
  grid-template-columns: 1fr;
  overflow: hidden;
  /* clip statt hidden: hidden waere ein eigener Scroll-Container, dann liefe
     die Scroll-Animation des Bildes nicht mit der Seite. */
  overflow: clip;
  background: var(--color-gray-950, #0b0b0b);
  color: var(--color-white, #fff);
  border-radius: var(--border-radius-card, 24px);
}
@media (min-width: 900px) {
  .ha-teaser {
    grid-template-columns: 1.05fr 1fr;
  }
}

.ha-teaser__media {
  position: relative;
  /* Festes Seitenverhaeltnis wie das Foto: kein Zuschnitt, der Rahmen sitzt
     dadurch bei jeder Breite auf dem Gesicht. */
  align-self: center;
  margin: 0;
  aspect-ratio: 3 / 2;
  background: var(--color-gray-100, #f2f2f2);
}
.ha-teaser__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

/* Scan-Rahmen ums Gesicht: vier Ecken plus eine langsam laufende Linie. */
.ha-teaser__frame {
  position: absolute;
  left: 45%;
  top: 12%;
  width: 28%;
  height: 60%;
  --ecke: 22px;
  background:
    linear-gradient(#fff, #fff) left top / var(--ecke) 2px,
    linear-gradient(#fff, #fff) left top / 2px var(--ecke),
    linear-gradient(#fff, #fff) right top / var(--ecke) 2px,
    linear-gradient(#fff, #fff) right top / 2px var(--ecke),
    linear-gradient(#fff, #fff) left bottom / var(--ecke) 2px,
    linear-gradient(#fff, #fff) left bottom / 2px var(--ecke),
    linear-gradient(#fff, #fff) right bottom / var(--ecke) 2px,
    linear-gradient(#fff, #fff) right bottom / 2px var(--ecke);
  background-repeat: no-repeat;
  filter: drop-shadow(0 0 4px rgba(0, 0, 0, 0.35));
  overflow: hidden;
}
.ha-teaser__scan {
  position: absolute;
  left: 6%;
  right: 6%;
  top: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.9), transparent);
  animation: ha-scan 3.2s ease-in-out infinite alternate;
}
@keyframes ha-scan {
  from { top: 8%; }
  to { top: 92%; }
}
@media (prefers-reduced-motion: reduce) {
  .ha-teaser__scan { animation: none; top: 50%; }
}

.ha-teaser__chips {
  position: absolute;
  left: var(--space-300);
  right: var(--space-300);
  bottom: var(--space-300);
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-100);
  margin: 0;
  padding: 0;
  list-style: none;
}
.ha-teaser__chips li {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(6px);
  color: var(--color-gray-900, #111);
  font-size: var(--font-xs);
  font-weight: var(--font-bold);
  line-height: 1.4;
  white-space: nowrap;
}
@media (min-width: 600px) {
  .ha-teaser__chips {
    left: var(--space-400);
    bottom: var(--space-400);
    gap: var(--space-200);
  }
  .ha-teaser__chips li {
    padding: 6px 12px;
    font-size: var(--font-sm);
  }
}

/* Exploded View. Nur transform und opacity, kein JavaScript. Browser ohne
   scroll-gesteuerte Animationen und Nutzer mit reduzierter Bewegung sehen den
   Teaser wie bisher (Foto, Scan-Rahmen, Chips). */
.ha-teaser__layers {
  display: none;
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .ha-teaser__media {
      overflow: clip;
      view-timeline-name: --ha-foto;
      view-timeline-axis: block;
    }
    .ha-teaser__media::after {
      content: "";
      position: absolute;
      inset: 0;
      background: rgba(11, 11, 11, 0.78);
      opacity: 0;
      animation-name: ha-einblenden;
    }
    .ha-teaser__layers {
      position: absolute;
      inset: 0;
      z-index: 1;
      display: block;
      perspective: 1100px;
      pointer-events: none;
    }
    /* Startlage = Scan-Rahmen auf dem Gesicht; --x schiebt die Ebene an ihren Platz. */
    .ha-teaser__layer {
      position: absolute;
      left: 45%;
      top: 12%;
      width: 28%;
      height: 60%;
      opacity: 0;
      animation-name: ha-ebene;
    }
    .ha-teaser__layer--linien { --x: -158%; }
    .ha-teaser__layer--feuchtigkeit { --x: -74%; }
    .ha-teaser__layer--poren { --x: 10%; }
    .ha-teaser__layer--hautbild { --x: 94%; }

    /* Beschriftung erst, wenn die Ebenen auseinander sind (sonst ueberlappt sie). */
    .ha-teaser__label {
      animation-name: ha-beschriften;
    }

    .ha-teaser__frame,
    .ha-teaser__chips {
      animation-name: ha-ausblenden;
    }
    .ha-teaser__media::after,
    .ha-teaser__layer,
    .ha-teaser__label,
    .ha-teaser__frame,
    .ha-teaser__chips {
      animation-duration: auto;
      animation-timing-function: ease-in-out;
      animation-fill-mode: both;
      animation-timeline: --ha-foto;
      animation-range: cover 20% cover 85%;
    }
  }
}
.ha-teaser__sheet {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 12px;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.45), 0 14px 30px rgba(0, 0, 0, 0.45);
}
/* Gleicher Ausschnitt wie der Scan-Rahmen: 45 % / 12 % / 28 % / 60 % des Fotos. */
.ha-teaser__sheet img {
  position: absolute;
  left: -160.71%;
  top: -20%;
  width: 357.14%;
  max-width: none;
  height: 166.67%;
  object-fit: cover;
}
.ha-teaser__sheet svg,
.ha-teaser__sheet::after {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.ha-teaser__layer--linien img {
  filter: grayscale(1) brightness(0.72);
}
.ha-teaser__sheet svg {
  fill: none;
  stroke: rgba(255, 255, 255, 0.85);
  stroke-width: 0.6;
}
.ha-teaser__layer--feuchtigkeit img,
.ha-teaser__layer--poren img {
  filter: grayscale(1);
}
.ha-teaser__layer--feuchtigkeit .ha-teaser__sheet::after {
  content: "";
  background: linear-gradient(160deg, #8fd3ff, #1f6fb5);
  mix-blend-mode: multiply;
}
.ha-teaser__layer--poren .ha-teaser__sheet::after {
  content: "";
  background: radial-gradient(circle, rgba(255, 255, 255, 0.95) 0.8px, transparent 1.2px) 0 0 / 6px 6px;
  mask-image: radial-gradient(ellipse 44% 42% at 49% 48%, #000 70%, transparent);
}
.ha-teaser__label {
  position: absolute;
  top: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%);
  color: var(--color-white, #fff);
  font-size: var(--font-xs);
  font-weight: var(--font-bold);
  line-height: 1.4;
  white-space: nowrap;
}
@media (min-width: 600px) {
  .ha-teaser__label {
    font-size: var(--font-sm);
  }
}
@keyframes ha-ebene {
  0%, 8% { opacity: 0; transform: none; }
  14% { opacity: 1; transform: none; }
  38%, 66% { opacity: 1; transform: translateX(var(--x)) rotateY(-22deg) scale(0.84); }
  90% { opacity: 1; transform: none; }
  96%, 100% { opacity: 0; transform: none; }
}
@keyframes ha-einblenden {
  0%, 12% { opacity: 0; }
  34%, 70% { opacity: 1; }
  92%, 100% { opacity: 0; }
}
@keyframes ha-beschriften {
  0%, 32% { opacity: 0; }
  40%, 64% { opacity: 1; }
  71%, 100% { opacity: 0; }
}
@keyframes ha-ausblenden {
  0%, 10% { opacity: 1; }
  24%, 80% { opacity: 0; }
  94%, 100% { opacity: 1; }
}

.ha-teaser__body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: var(--space-400);
  padding: var(--space-card-pad);
}
@media (min-width: 900px) {
  .ha-teaser__body {
    gap: var(--space-500);
  }
}
.ha-teaser__kicker {
  margin: 0;
  font-size: var(--font-xs);
  font-weight: var(--font-bold);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-gray-300, #ccc);
}
.ha-teaser__title {
  margin: 0;
  font-size: var(--font-xl);
  font-weight: var(--font-bold);
  line-height: 1.15;
  hyphens: manual;
  overflow-wrap: normal;
}
@media (min-width: 600px) {
  .ha-teaser__title {
    font-size: var(--font-2xl);
  }
}
@media (min-width: 900px) {
  .ha-teaser__title {
    font-size: var(--font-3xl);
  }
}
.ha-teaser__steps {
  display: grid;
  gap: var(--space-300);
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: schritt;
}
.ha-teaser__steps li {
  position: relative;
  padding-left: 2.25rem;
  line-height: 1.5;
  color: var(--color-gray-200, #e5e5e5);
  counter-increment: schritt;
}
.ha-teaser__steps li::before {
  content: counter(schritt);
  position: absolute;
  left: 0;
  top: 0.1em;
  display: grid;
  place-items: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  border: 1.5px solid rgba(255, 255, 255, 0.55);
  color: var(--color-white, #fff);
  font-size: var(--font-xs);
  font-weight: var(--font-bold);
}
.ha-teaser__steps strong {
  color: var(--color-white, #fff);
}
/* Heller Knopf auf Schwarz statt Grau; auf dem Handy volle Breite. */
.ha-teaser__cta {
  --button-secondary-color-bg: var(--color-white, #fff);
  --button-secondary-color-bg-hover: var(--color-gray-200, #e5e5e5);
  --button-secondary-color-text: var(--color-black, #000);
  width: 100%;
  margin-top: var(--space-200);
}
@media (min-width: 600px) {
  .ha-teaser__cta {
    width: auto;
  }
}
.ha-teaser__hint {
  margin: 0;
  font-size: var(--font-xs);
  color: var(--color-gray-400, #999);
}
</style>
