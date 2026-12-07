<template>
  <div class="ctaBlock">
    <h2>{{ titel }}</h2>
    <SharedButton :button="button" />
  </div>
</template>
<script setup lang="ts">
import type { SharedButtonDto } from "~/lib/strapi/dto/components";

import { istAnfrageModal, modalBehandlung } from "#shared/klinik";

const props = defineProps<{
  button: SharedButtonDto;
  headline: string;
}>();

// OP-Artikel (07.12.2026): Strapi-Titel wie "Jetzt Termin buchen" passen nicht
// zur Anfrage an die Klinik; der Knopf selbst wird in SharedButton umgestellt.
const klinikZiel = useKlinikSeite();
const titel = computed(() => {
  const ziel = klinikZiel.value;
  if (!istAnfrageModal(ziel)) return props.headline;
  return `${modalBehandlung(ziel) ?? "Schönheits-OP"}: kostenlose Analyse anfragen`;
});
</script>
<style scoped>
.ctaBlock {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-600);
  background-color: var(--color-gray-200);
  padding: var(--space-card-pad-sm);
  border-radius: var(--border-radius-400);
  margin: 2em 0;
}
.ctaBlock h2 {
  font-size: var(--font-2xl);
  line-height: var(--line-2xl);
  font-weight: var(--font-bold);
}

@media screen and (min-width: 1100px) {
  .ctaBlock {
    margin: 2em calc(var(--space-card-pad) * -1);
  }
}
</style>
