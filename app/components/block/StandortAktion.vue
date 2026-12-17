<template>
  <UiLayoutSectionBlock v-if="aktion" spacing="sibling">
    <aside class="standort-aktion" :data-aktion="aktion.id">
      <div class="standort-aktion__body">
        <p v-if="aktion.eyebrow" class="standort-aktion__eyebrow">
          {{ aktion.eyebrow }}
        </p>
        <strong class="standort-aktion__titel">{{ titel }}</strong>
        <p class="standort-aktion__text">{{ aktion.text }}</p>
      </div>
      <p v-if="aktion.preis" class="standort-aktion__preis">
        {{ aktion.preis }}
      </p>
    </aside>
  </UiLayoutSectionBlock>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { standortAktionFuer } from "#shared/standortAktionen";

const props = defineProps<{ citySlug?: string | null; locationSlug?: string | null }>();

// Texte nur auf Deutsch; andere Sprachen zeigen auf www die uebersetzte Karte
// (BlockHyaluronAktion).
const { locale } = useI18n();
const aktion = computed(() =>
  locale.value === "de" ? standortAktionFuer(props.citySlug, props.locationSlug) : null,
);
// www darf „Botox®“ nennen, go. nicht (shared/adsTerms.ts).
const { isAdsMode } = useSiteModeFlags();
const titel = computed(() =>
  !isAdsMode.value && aktion.value?.headlineWww
    ? aktion.value.headlineWww
    : aktion.value?.headline,
);
</script>

<style scoped>
/* Angebotskarte in den Markenfarben (schwarz/weiß) statt grauem Hinweiszettel
   (München, 11.12.2026). */
.standort-aktion {
  display: grid;
  gap: var(--space-400);
  padding: var(--space-600, 24px) var(--space-card-pad);
  border-radius: var(--border-radius-card);
  background: var(--color-text);
  color: var(--color-page-bg, #fff);
}
.standort-aktion__body {
  display: grid;
  gap: var(--space-200);
}
.standort-aktion__eyebrow {
  margin: 0;
  font-size: var(--font-xs);
  font-weight: var(--font-bold);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.75;
}
.standort-aktion__titel {
  font-size: var(--font-xl, 1.25rem);
  line-height: 1.25;
}
.standort-aktion__text {
  margin: 0;
  font-size: var(--font-xs);
  line-height: 1.45;
  opacity: 0.75;
}
.standort-aktion__preis {
  margin: 0;
  font-size: clamp(1.75rem, 6vw, 2.5rem);
  line-height: 1;
  font-weight: var(--font-bold);
  white-space: nowrap;
}
@media (min-width: 720px) {
  .standort-aktion {
    grid-template-columns: 1fr max-content;
    align-items: center;
    gap: var(--space-700, 32px);
  }
}
</style>
