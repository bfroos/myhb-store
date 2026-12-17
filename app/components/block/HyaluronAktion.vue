<template>
  <!-- www: Aktionspreis erklaeren, Hyaluron (shared/wwwHyaluronAktion.ts)
       und/oder 1 Zone Botox (art, shared/wwwBotoxAktion.ts).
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
import { zonenHinweis, type AktionsHinweisArt } from "#shared/wwwBotoxAktion";

const props = withDefaults(
  defineProps<{ citySlug?: string | null; locationSlug?: string | null; ratgeber?: boolean; art?: AktionsHinweisArt }>(),
  { art: "hyaluron" },
);
const { isAdsMode } = useSiteModeFlags();
const { locale } = useI18n();
const hinweis = computed(() => {
  const englisch = String(locale.value).startsWith("en");
  // Ausserhalb des Ratgebers gilt der Aktionspreis nur auf deutschen Seiten.
  if (isAdsMode.value || (locale.value !== "de" && !(props.ratgeber && englisch)) || props.citySlug === "muenchen") return null;
  const def = hyaluronAktion(props.citySlug, props.locationSlug);
  if (!def) return null;
  return props.art === "hyaluron" ? hyaluronHinweis(def, englisch) : zonenHinweis(def, props.art, englisch);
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
