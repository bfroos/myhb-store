<template>
  <UiLayoutSectionBlock v-if="aktion" spacing="sibling">
    <aside class="standort-aktion" :data-aktion="aktion.id">
      <strong class="standort-aktion__titel">{{ aktion.headline }}</strong>
      <p class="standort-aktion__text">{{ aktion.text }}</p>
    </aside>
  </UiLayoutSectionBlock>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { standortAktionFuer } from "#shared/standortAktionen";

const props = defineProps<{ citySlug?: string | null; locationSlug?: string | null }>();

const aktion = computed(() => standortAktionFuer(props.citySlug, props.locationSlug));
</script>

<style scoped>
.standort-aktion {
  display: grid;
  gap: var(--space-200);
  padding: var(--space-500) var(--space-card-pad);
  border-radius: var(--border-radius-card);
  background: var(--card-color-bg);
  box-shadow: var(--shadow-1);
  border-left: 4px solid var(--color-text);
}
.standort-aktion__titel {
  font-size: 1.15rem;
}
.standort-aktion__text {
  margin: 0;
}
</style>
