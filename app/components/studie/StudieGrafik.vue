<template>
  <figure class="studie__grafik">
    <h3 class="studie__gtitel">{{ d.titel }}</h3>
    <p class="studie__gunter">{{ d.unter }}</p>
    <!-- SVG aus shared/studieDiagramme.ts: nur eigene Daten, Texte escaped -->
    <div class="studie__svg" v-html="d.svg" />
    <figcaption v-if="$slots.default" class="studie__gnote"><slot /></figcaption>
  </figure>
</template>

<script setup lang="ts">
// Rahmen für ein Diagramm der Studie (bfroos/myhb-store#389).
// Die Textalternative steckt im SVG (<title>, <desc>), die Tabellen stehen darunter.
import type { Diagramm } from "#shared/studieDiagramme";

defineProps<{ d: Diagramm }>();
</script>
