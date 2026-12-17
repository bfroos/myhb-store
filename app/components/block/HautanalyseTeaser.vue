<template>
  <!-- myhb-os#1445: Startseiten-Teaser der kostenlosen Hautanalyse, bebildert
       (Benjamin 30.10.2026: Text plus Knopf war zu lieblos). Die Beschriftungen
       nennen nur, WAS die Analyse anschaut, keine Werte und keine Behandlung (HWG). -->
  <UiLayoutSectionBlock spacing="sibling">
    <section class="ha-teaser" data-track-placement="hautanalyse_cta">
      <!-- Das Selfie in der Mitte, die vier Auswertungen gleiten beim Scrollen
           dahinter hervor und bleiben stehen. Reines CSS, siehe unten. -->
      <div class="ha-teaser__media">
        <figure
          v-for="karte in KARTEN"
          :key="karte.art"
          class="ha-teaser__karte"
          :class="`ha-teaser__karte--${karte.art}`"
        >
          <img
            :src="`${BILDER}/karte-${karte.art}.webp`"
            width="448"
            height="640"
            loading="lazy"
            decoding="async"
            alt=""
          />
          <figcaption class="ha-teaser__label">{{ karte.name }}</figcaption>
        </figure>
        <img
          class="ha-teaser__selfie"
          :src="`${BILDER}/selfie.webp`"
          width="630"
          height="900"
          loading="lazy"
          decoding="async"
          alt="Selfie einer Frau, umgeben von den vier Auswertungen ihrer Hautanalyse"
        />
      </div>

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

/**
 * Echte Karten der Hautanalyse (Messung vom 17.12.2026 mit genau diesem Foto,
 * Strapi-Datei 876), alle im selben Ausschnitt. Farben wie vom Anbieter; nur die
 * Linien sind dicker, sonst waeren sie in dieser Groesse nicht zu sehen.
 * Neues Foto: neu messen (Function hautanalyse-messen mit alle_karten), nicht malen.
 */
const BILDER = "/images/hautanalyse";
const KARTEN = [
  { art: "feuchtigkeit", name: "Feuchtigkeit" },
  { art: "roetungen", name: "Rötungen" },
  { art: "pigment", name: "Pigment" },
  { art: "linien", name: "Linien" },
] as const;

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

/* Grundzustand = fertig aufgefaechert. So sehen ihn auch Browser ohne
   scroll-gesteuerte Animationen und Nutzer mit reduzierter Bewegung. */
.ha-teaser__media {
  --karte: 35%;
  --selfie: 35%;
  position: relative;
  overflow: hidden;
  overflow: clip;
  aspect-ratio: 4 / 5;
  background: #f4f1ec;
  color: var(--color-gray-950, #0b0b0b);
  view-timeline-name: --ha-foto;
  view-timeline-axis: block;
}
@media (min-width: 900px) {
  .ha-teaser__media {
    --karte: 27%;
    --selfie: 32%;
    aspect-ratio: 1;
  }
}
.ha-teaser__karte {
  position: absolute;
  width: var(--karte);
  margin: 0;
}
.ha-teaser__karte img,
.ha-teaser__selfie {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 7 / 10;
  object-fit: cover;
  border-radius: 12px;
}
.ha-teaser__karte img {
  background: #fff;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.07);
}
.ha-teaser__selfie {
  position: absolute;
  left: 50%;
  top: 50%;
  width: var(--selfie);
  transform: translate(-50%, -50%);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.22);
}
/* --x/--y: Weg vom Platz der Karte zurueck hinter das Selfie. */
.ha-teaser__karte--feuchtigkeit { left: 5%; top: 9%; --x: 85%; --y: 48%; }
.ha-teaser__karte--roetungen { right: 5%; top: 9%; --x: -85%; --y: 48%; }
.ha-teaser__karte--pigment { left: 5%; bottom: 9%; --x: 85%; --y: -48%; }
.ha-teaser__karte--linien { right: 5%; bottom: 9%; --x: -85%; --y: -48%; }

.ha-teaser__label {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 6px);
  text-align: center;
  font-size: var(--font-xs);
  font-weight: var(--font-bold);
  line-height: 1.4;
  white-space: nowrap;
}
.ha-teaser__karte--feuchtigkeit .ha-teaser__label,
.ha-teaser__karte--roetungen .ha-teaser__label {
  top: auto;
  bottom: calc(100% + 6px);
}
@media (min-width: 600px) {
  .ha-teaser__label {
    font-size: var(--font-sm);
  }
}

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .ha-teaser__karte { animation-name: ha-karte; }
    .ha-teaser__selfie { animation-name: ha-selfie; }
    .ha-teaser__label { animation-name: ha-label; }
    .ha-teaser__karte,
    .ha-teaser__selfie,
    .ha-teaser__label {
      animation-duration: auto;
      animation-timing-function: ease-out;
      animation-fill-mode: both;
      animation-timeline: --ha-foto;
      animation-range: cover 22% cover 50%;
    }
  }
}
@keyframes ha-karte {
  0% { opacity: 0; transform: translate(var(--x), var(--y)) scale(0.9); }
  15% { opacity: 1; }
  100% { opacity: 1; transform: none; }
}
@keyframes ha-selfie {
  from { transform: translate(-50%, -50%) scale(1.5); }
  to { transform: translate(-50%, -50%); }
}
@keyframes ha-label {
  0%, 70% { opacity: 0; }
  100% { opacity: 1; }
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
