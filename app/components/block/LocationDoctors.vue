<template>
  <UiLayoutSectionBlock v-if="doctors.length">
    <UiLayoutCardSurface :card-settings="{ colorTheme: ColorTheme.SOFT }">
      <div class="locationDoctors" data-location-doctors>
        <h2 class="locationDoctors__title">{{ title }}</h2>
        <ul class="locationDoctors__list" role="list">
          <li v-for="d in doctors" :key="d.slug">
            <NuxtLinkLocale :to="`/aerzte/${d.slug}`" class="locationDoctors__link">
              <span class="locationDoctors__image">
                <img
                  v-if="d.photo"
                  :src="d.photo"
                  :alt="d.name"
                  loading="lazy"
                  decoding="async"
                  width="300"
                  height="375"
                >
                <span v-else class="locationDoctors__initial" aria-hidden="true">{{ d.initial }}</span>
              </span>
              <span class="locationDoctors__name">{{ d.name }}</span>
            </NuxtLinkLocale>
          </li>
        </ul>
      </div>
    </UiLayoutCardSurface>
  </UiLayoutSectionBlock>
</template>
<script setup lang="ts">
/**
 * store#422 (E24): Die Standortseite verlinkt die Ärzte dieses Standorts.
 * Ärzteseiten bekamen vorher höchstens einen internen Link (Audit 05.11.2026);
 * für Google sind sie ein Zeichen, dass echte Ärzte behandeln.
 * Daten: /api/standort-aerzte/:loc (nur öffentliche Ärzte mit eigener Seite).
 */
import { ColorTheme } from "~/lib/strapi/dto/enums";
import type { StandortArztLink } from "#shared/standortAerzte";

const props = defineProps<{
  /** Standortseite: Ärzte dieses Standorts. */
  locationSlug?: string;
  /** Ärzteseite (Nachtschicht 19.12.2026): Kollegen an den Standorten dieses Arztes. */
  doctorSlug?: string;
}>();

const { locale } = useI18n();
const quelle = props.doctorSlug
  ? { url: `/api/arzt-kollegen/${props.doctorSlug}`, key: `arzt-kollegen:${props.doctorSlug}` }
  : { url: `/api/standort-aerzte/${props.locationSlug}`, key: `standort-aerzte:${props.locationSlug}` };
const { data } = await useFetch<{ doctors?: StandortArztLink[] }>(quelle.url, {
  key: quelle.key,
  default: () => ({ doctors: [] }),
});
const doctors = computed(() => data.value?.doctors ?? []);
// Standortnamen wechseln den Artikel („in den Köln Arcaden“, „in der
// MediaPark Klinik“), deshalb ohne Namen.
const title = computed(() =>
  props.doctorSlug
    ? locale.value === "en" ? "More doctors at the same location" : "Weitere Ärzte am selben Standort"
    : locale.value === "en" ? "Our doctors at this location" : "Unsere Ärzte an diesem Standort",
);
</script>

<style scoped>
/* Store#79: Karten wie im Ärzte-Team-Block (Bild, Name, runde Ecken) statt
   nackter Links; Innenabstand wie die übrigen Karten (--space-card-pad). */
.locationDoctors {
  display: flex;
  flex-direction: column;
  gap: var(--space-500);
  padding: var(--space-card-pad);
}
.locationDoctors__title {
  margin: 0;
}
.locationDoctors__list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(160px, 100%), 1fr));
  gap: var(--space-500);
  margin: 0;
  padding: 0;
  list-style: none;
}
@media (max-width: 599px) {
  .locationDoctors__list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-400);
  }
}
.locationDoctors__link {
  display: flex;
  flex-direction: column;
  gap: var(--space-200);
  color: inherit;
  text-decoration: none;
}
.locationDoctors__image {
  display: block;
  aspect-ratio: 4 / 5;
  border-radius: var(--border-radius-card-figure);
  overflow: hidden;
  /* Karte ist soft-grau: Fläche für die Initiale heller absetzen */
  background: var(--color-white);
}
.locationDoctors__image img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}
.locationDoctors__link:hover .locationDoctors__image img {
  transform: scale(1.03);
}
.locationDoctors__initial {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 3rem;
  font-weight: var(--font-bold);
  color: var(--color-text-light);
}
.locationDoctors__name {
  font-weight: var(--font-bold);
  font-size: var(--font-md);
}
.locationDoctors__link:hover .locationDoctors__name {
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>
