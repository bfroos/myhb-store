<template>
  <PraxissoftwareSeite v-if="seite" :key="seite.slug" :seite="seite" />
</template>

<script setup lang="ts">
/**
 * Unterseiten der Praxissoftware (E34): Preise, Vergleich, Doctolib-Alternative
 * und Funktionsseiten, z. B. /praxissoftware-aesthetische-medizin/preise.
 * Inhalt: shared/praxissoftware.ts
 */
import PraxissoftwareSeite from "~/components/software/PraxissoftwareSeite.vue";
import { findeSwSeite } from "#shared/praxissoftware";

const route = useRoute();
const seite = computed(() => {
  const slug = String(route.params.slug ?? "");
  return slug ? findeSwSeite(slug) : undefined;
});
if (!seite.value) {
  throw createError({ statusCode: 404, statusMessage: "Seite nicht gefunden", fatal: true });
}
</script>
