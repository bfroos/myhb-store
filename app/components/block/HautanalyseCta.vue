<template>
  <!-- myhb-os#1445: Angebot der kostenlosen Hautanalyse, bewusst unaufgeregt im
       Verlauf der Seite. Kein Diagnose- oder Wirkversprechen (HWG): der Block
       bietet die Analyse an und bestaetigt keine Behandlung.
       Kleiner Bruder des Startseiten-Teasers (Benjamin 17.12.2026: auch auf den
       anderen Seiten, aber nicht so prominent). Nur www und Deutsch. -->
  <UiLayoutSectionBlock v-if="!isAdsMode && locale === 'de'" spacing="sibling">
    <section class="hautanalyse-cta" data-track-placement="hautanalyse_cta">
      <div class="hautanalyse-cta__bilder" aria-hidden="true">
        <img
          v-for="name in BILDNAMEN"
          :key="name"
          class="hautanalyse-cta__bild"
          :src="`${HAUTANALYSE_BILDER}/${name}.webp`"
          width="448"
          height="640"
          loading="lazy"
          decoding="async"
          alt=""
        />
      </div>
      <div class="hautanalyse-cta__text">
        <h2 class="hautanalyse-cta__title">{{ titel }}</h2>
        <p class="hautanalyse-cta__body">
          Mach die kostenlose Hautanalyse per Selfie in unserer App. Danach
          besprichst du alles in einer kostenlosen Beratung bei uns.
        </p>
        <p class="hautanalyse-cta__hint">
          Dafür brauchst du ein kostenloses Konto. Die Analyse ersetzt keine
          ärztliche Untersuchung.
        </p>
      </div>
      <UiAtomBaseButton as="a" :href="href" variant="secondary" size="md">
        Kostenlose Hautanalyse starten
      </UiAtomBaseButton>
    </section>
  </UiLayoutSectionBlock>
</template>

<script setup lang="ts">
import { hautanalyseDeeplink, type HautanalyseMedium } from "#shared/hautanalyseCta";
import { HAUTANALYSE_BILDER, HAUTANALYSE_KARTEN } from "#shared/hautanalyseBilder";

const props = withDefaults(
  defineProps<{ content: string; medium?: HautanalyseMedium; titel?: string }>(),
  { medium: "behandlungsseite", titel: "Unsicher, ob das zu dir passt?" },
);
const { isAdsMode } = useSiteModeFlags();
const { locale } = useI18n();
// Karten zuerst, das Selfie zuletzt: es liegt damit obenauf.
const BILDNAMEN = [...HAUTANALYSE_KARTEN.map((k) => `karte-${k.art}`), "selfie"];
const href = computed(() => hautanalyseDeeplink(props.content, props.medium));
</script>

<style scoped>
.hautanalyse-cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-500);
  background: var(--color-card-bg-light, #fff);
  border-radius: var(--border-radius-card, 24px);
  padding: var(--space-card-pad);
}
/* Faecher: je zwei Karten links und rechts hinter dem Selfie. Nur transform,
   kein JavaScript; ohne Browser-Unterstuetzung steht er offen da. */
.hautanalyse-cta__bilder {
  position: relative;
  flex: 0 1 280px;
  height: 136px;
  margin: 0 auto;
}
.hautanalyse-cta__bild {
  --x: 0%;
  --r: 0deg;
  position: absolute;
  left: calc(50% - 42px);
  top: 8px;
  width: 84px;
  height: 120px;
  object-fit: cover;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.14);
  transform: translateX(var(--x)) rotate(var(--r));
}
.hautanalyse-cta__bild:nth-child(1) { --x: -108%; --r: -8deg; }
.hautanalyse-cta__bild:nth-child(2) { --x: 56%; --r: 4deg; }
.hautanalyse-cta__bild:nth-child(3) { --x: -56%; --r: -4deg; }
.hautanalyse-cta__bild:nth-child(4) { --x: 108%; --r: 8deg; z-index: -1; }
.hautanalyse-cta__bilder {
  isolation: isolate;
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .hautanalyse-cta__bilder {
      view-timeline: --ha-klein block;
    }
    .hautanalyse-cta__bild {
      animation: ha-auffaechern auto ease-out both;
      animation-timeline: --ha-klein;
      animation-range: cover 12% cover 42%;
    }
  }
}
@keyframes ha-auffaechern {
  from { transform: none; }
}
.hautanalyse-cta__text {
  flex: 1 1 24rem;
  min-width: 0;
}
.hautanalyse-cta__title {
  margin: 0 0 var(--space-300);
  font-size: var(--font-lg);
  font-weight: var(--font-bold);
  line-height: 1.3;
}
.hautanalyse-cta__body {
  margin: 0;
  max-width: 52rem;
  line-height: 1.5;
}
.hautanalyse-cta__hint {
  margin: var(--space-300) 0 0;
  font-size: var(--font-sm);
  color: var(--color-gray-600, #666);
}
</style>
