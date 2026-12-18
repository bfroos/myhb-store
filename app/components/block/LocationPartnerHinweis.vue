<template>
  <UiLayoutSectionBlock v-if="betreiber">
    <UiLayoutCardSurface :card-settings="{ colorTheme: ColorTheme.SOFT }">
      <div class="partnerHinweis" data-location-partner>
        <p class="partnerHinweis__titel">{{ partnerHinweis(betreiber, brandName) }}</p>
        <p v-if="betreiber.praxisinhaber" class="partnerHinweis__text">
          Praxisinhaber: {{ betreiber.praxisinhaber }}. Die Behandlungen an diesem Standort erbringt die Praxis in eigener
          Verantwortung; sie ist dein Vertragspartner.
        </p>
        <NuxtLinkLocale :to="impressumPfad(betreiber.standort_slug)" class="partnerHinweis__link" data-location-partner-impressum>
          Impressum der Praxis
        </NuxtLinkLocale>
      </div>
    </UiLayoutCardSurface>
  </UiLayoutSectionBlock>
</template>
<script setup lang="ts">
/**
 * E32 store#409: Partner-Praxis auf der Standortseite (§ 17 MBO-Ä). Erscheint nur, wenn die App
 * für den Standort einen Partner liefert; an MYHB-Standorten bleibt die Seite unverändert.
 */
import { ColorTheme } from "~/lib/strapi/dto/enums";
import { impressumPfad, partnerHinweis, type StandortBetreiber } from "#shared/standortBetreiber";

defineProps<{ betreiber: StandortBetreiber | null }>();
const { brandName } = useBrand();
</script>
<style scoped>
.partnerHinweis {
  display: grid;
  gap: 0.35rem;
}
.partnerHinweis__titel {
  font-weight: 600;
}
.partnerHinweis__text {
  font-size: var(--font-sm);
  line-height: 1.45;
}
.partnerHinweis__link {
  font-size: var(--font-sm);
  text-decoration: underline;
}
</style>
