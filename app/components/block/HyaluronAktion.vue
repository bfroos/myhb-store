<template>
  <!-- www: Aktionspreis Hyaluron erklaeren (shared/wwwHyaluronAktion.ts).
       München hat eine eigene Karte (BlockStandortAktion). -->
  <UiLayoutSectionBlock v-if="hinweis" spacing="sibling">
    <aside class="hyaluron-aktion" data-track-placement="hyaluron_aktion">
      <div>
        <p class="hyaluron-aktion__eyebrow">{{ hinweis.eyebrow }}</p>
        <strong class="hyaluron-aktion__titel">{{ hinweis.titel }}</strong>
        <p class="hyaluron-aktion__text">{{ hinweis.text }}</p>
      </div>
      <p class="hyaluron-aktion__preis">{{ hinweis.preis }}</p>
    </aside>
  </UiLayoutSectionBlock>
</template>

<script setup lang="ts">
import { hyaluronAktion, hyaluronHinweis } from "#shared/wwwHyaluronAktion";

const props = defineProps<{ citySlug?: string | null; locationSlug?: string | null }>();
const { isAdsMode } = useSiteModeFlags();
const { locale } = useI18n();
const hinweis = computed(() => {
  if (isAdsMode.value || !String(locale.value || "de").startsWith("de") || props.citySlug === "muenchen") return null;
  const def = hyaluronAktion(props.citySlug, props.locationSlug);
  return def ? hyaluronHinweis(def) : null;
});
</script>

<style scoped>
.hyaluron-aktion {
  display: grid;
  gap: var(--space-400);
  padding: var(--space-600, 24px) var(--space-card-pad);
  border-radius: var(--border-radius-card);
  background: var(--color-text);
  color: var(--color-page-bg, #fff);
}
.hyaluron-aktion p {
  margin: 0;
}
.hyaluron-aktion__eyebrow,
.hyaluron-aktion__text {
  font-size: var(--font-xs);
  line-height: 1.45;
  opacity: 0.8;
}
.hyaluron-aktion__titel {
  display: block;
  margin: var(--space-200) 0;
  font-size: var(--font-xl, 1.25rem);
  line-height: 1.25;
}
.hyaluron-aktion__preis {
  font-size: clamp(1.75rem, 6vw, 2.5rem);
  line-height: 1;
  font-weight: var(--font-bold);
  white-space: nowrap;
}
@media (min-width: 720px) {
  .hyaluron-aktion {
    grid-template-columns: 1fr max-content;
    align-items: center;
    gap: var(--space-700, 32px);
  }
}
</style>
