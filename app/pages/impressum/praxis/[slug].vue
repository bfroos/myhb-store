<template>
  <UiLayoutSectionBlock spacing="sibling">
    <div class="praxisImpressum theme-light" data-praxis-impressum>
      <h1 class="praxisImpressum__titel">Impressum: {{ betreiber!.praxis }}</h1>
      <p class="praxisImpressum__intro">
        Angaben gemäß § 5 DDG für den Standort {{ betreiber!.standort }}. Die Praxis ist Partner von {{ brandName }} und
        erbringt die Behandlungen an diesem Standort in eigener Verantwortung.
      </p>
      <dl class="praxisImpressum__liste">
        <template v-for="[k, v] in zeilen" :key="k">
          <dt>{{ k }}</dt>
          <dd>{{ v }}</dd>
        </template>
      </dl>
      <p class="praxisImpressum__fuss">
        Für alle übrigen Seiten dieser Website gilt das <NuxtLinkLocale to="/p/impressum">Impressum von {{ brandName }}</NuxtLinkLocale>.
      </p>
    </div>
  </UiLayoutSectionBlock>
</template>
<script setup lang="ts">
/**
 * E32 store#409: Impressum einer Partner-Praxis. Daten aus der App (nicht Strapi).
 * Kein Partner für diesen Standort → 404. Immer noindex: eigene Seite nur für die Pflichtangaben.
 */
import { alsStandortBetreiber, impressumZeilen, STANDORT_SLUG } from "#shared/standortBetreiber";

const route = useRoute();
const slug = String(route.params.slug ?? "");
if (!STANDORT_SLUG.test(slug)) throw createError({ statusCode: 404, statusMessage: "Not Found", fatal: true });
const { data } = await useFetch<{ betreiber: unknown }>(`/api/standort-betreiber/${slug}`, { key: `praxis-impressum-${slug}` });
const betreiber = alsStandortBetreiber(data.value?.betreiber);
if (!betreiber) throw createError({ statusCode: 404, statusMessage: "Not Found", fatal: true });
const zeilen = impressumZeilen(betreiber);
const { brandName } = useBrand();

useHead({
  title: `Impressum ${betreiber.praxis}`,
  meta: [{ name: "robots", content: "noindex, follow", key: "robots", tagPriority: "high" }],
});
</script>
<style scoped>
.praxisImpressum {
  max-width: 72ch;
  margin: 0 auto;
  display: grid;
  gap: 1rem;
}
.praxisImpressum__titel {
  font-size: var(--font-2xl, 1.75rem);
  font-weight: 600;
}
.praxisImpressum__liste {
  display: grid;
  grid-template-columns: minmax(9rem, max-content) 1fr;
  gap: 0.4rem 1.25rem;
}
.praxisImpressum__liste dt {
  color: var(--color-text-muted, #666);
}
.praxisImpressum__fuss {
  font-size: var(--font-sm);
}
</style>
