<template>
  <div class="cl pg">
    <div class="cl__blatt">
      <section class="cl__hero">
        <div class="pg__heroBild">
          <UiAtomMediaPicture
            v-if="location?.buildingImage && isMediaImage(location.buildingImage)"
            :media="location.buildingImage"
            :alt="`MY HEALTH & BEAUTY ${p.wo}`"
            :sources="{ [ImageBreakpoint.MEDIUM]: ImageFormat.MEDIUM }"
            priority
          />
        </div>
        <div class="cl__heroText">
          <p class="cl__eyebrow">Dein Geschenk von {{ p.partner }}</p>
          <h1>{{ p.betragEuro }} € Guthaben für deine erste Behandlung</h1>
          <p class="cl__lead">
            MY HEALTH &amp; BEAUTY gibt es jetzt {{ p.wo }}. Ärztliche Ästhetik ohne
            Wartezimmer: Faltenbehandlung, Hyaluron, Skinbooster und mehr, direkt beim Shoppen.
          </p>
          <p class="cl__lead">
            Registriere dich einmal kurz in unserer App. Dein Guthaben liegt dann sofort in
            deinem Konto, und du buchst deinen Termin, wann es dir passt.
          </p>
          <div class="cl__knoepfe">
            <a class="cl__knopf" :href="registrierungsUrl(p, 'hero')" @click="geklickt('hero')">
              Jetzt registrieren &amp; {{ p.betragEuro }} € sichern
            </a>
          </div>
        </div>
      </section>

      <section class="cl__abschnitt">
        <p class="cl__eyebrow">So einfach geht's</p>
        <ol class="cl__schritte">
          <li>
            <span><strong>Registrieren.</strong> Kostenlos in der MY App, mit deiner Handynummer.
              Der Gutscheincode ist schon eingetragen.</span>
          </li>
          <li>
            <span><strong>Guthaben ist da.</strong> Deine {{ p.betragEuro }} € siehst du direkt in
              der App.</span>
          </li>
          <li>
            <span><strong>Termin buchen, wann du willst.</strong> Das Guthaben wird beim Bezahlen
              automatisch abgezogen.</span>
          </li>
        </ol>
        <div class="cl__knoepfe">
          <a class="cl__knopf" :href="registrierungsUrl(p, 'schritte')" @click="geklickt('schritte')">
            {{ p.betragEuro }} € Guthaben aktivieren
          </a>
        </div>
      </section>
    </div>
  </div>

  <BlockStandortAktion :city-slug="p.standort.citySlug" :location-slug="p.standort.locationSlug" />

  <BlockTreatmentTeasers v-if="fixedBlocks?.treatmentTeasers" v-bind="fixedBlocks.treatmentTeasers" />

  <UiLayoutSectionBlock spacing="sibling">
    <nav class="pg__links" aria-label="Mehr erfahren">
      <NuxtLinkLocale to="/preise" class="pg__link">
        <strong>Alle Preise</strong><span>Was jede Behandlung kostet</span>
      </NuxtLinkLocale>
      <NuxtLinkLocale to="/behandlungen" class="pg__link">
        <strong>Alle Behandlungen</strong><span>Was wir machen und wie es abläuft</span>
      </NuxtLinkLocale>
      <NuxtLinkLocale :to="`/standorte/${p.standort.citySlug}/${p.standort.locationSlug}`" class="pg__link">
        <strong>Der Standort</strong><span>Anfahrt, Öffnungszeiten, Ärztinnen und Ärzte</span>
      </NuxtLinkLocale>
    </nav>
  </UiLayoutSectionBlock>

  <BlockLocationContact v-if="fixedBlocks?.locationContact" v-bind="fixedBlocks.locationContact" />
  <BlockMediaBento v-if="fixedBlocks?.about" v-bind="fixedBlocks.about" />
  <BlockReviewsBlock v-if="fixedBlocks?.reviews" v-bind="fixedBlocks.reviews" />

  <div class="cl pg pg--ende">
    <div class="cl__blatt pg__ende">
      <h2>Deine {{ p.betragEuro }} € warten auf dich</h2>
      <div class="cl__knoepfe">
        <a class="cl__knopf" :href="registrierungsUrl(p, 'ende')" @click="geklickt('ende')">
          Jetzt registrieren
        </a>
      </div>
      <p class="pg__klein">{{ p.bedingungen }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { partnerGutscheinFuer, registrierungsUrl } from "#shared/partnerGutscheine";
import { ImageBreakpoint, ImageFormat } from "~/lib/strapi/dto/enums";

definePageMeta({ layout: "default" });

const route = useRoute();
const { t } = useI18n();
const gefunden = partnerGutscheinFuer(route.params.partner);
if (!gefunden) throw handleNotFound(t);
const p = gefunden;

const { fetchWithTreatments, fixedBlocks, location } = useLocationPage(p.standort);
await fetchWithTreatments();

// Kampagnenseite: nur über die Karte erreichbar, nicht in den Index.
useSeoMeta({
  title: `${p.betragEuro} € Guthaben – dein Geschenk von ${p.partner} | MY HEALTH & BEAUTY`,
  description: `MY HEALTH & BEAUTY jetzt ${p.wo}. Registriere dich und sichere dir ${p.betragEuro} € Guthaben für deine erste Behandlung.`,
  robots: "noindex, follow",
});

const { trackEvent } = useGoogleAnalytics();
const geklickt = (ort: string) =>
  trackEvent("click_partner_gutschein", {
    event_category: "engagement",
    partner: p.slug,
    cta_location: ort,
  });
</script>

<style src="~/assets/css/club-seiten.css"></style>
<style scoped>
.pg__heroBild {
  min-height: 320px;
  background: var(--cl-puder);
}
.pg__heroBild :deep(picture),
.pg__heroBild :deep(img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.pg .cl__lead + .cl__lead {
  margin-top: -8px;
}
.pg__links {
  display: grid;
  gap: var(--space-400);
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
}
.pg__link {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: var(--space-500);
  border-radius: 16px;
  background: #fff;
  color: inherit;
  text-decoration: none;
  border: 1px solid var(--color-gray-200, #e5e5e5);
}
.pg__link:hover {
  border-color: var(--color-gray-700, #444);
}
.pg__link span {
  color: var(--color-text-muted, #666);
  font-size: var(--font-sm);
}
.pg__ende {
  padding: clamp(32px, 6vw, 64px);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}
.pg__klein {
  margin: 0;
  max-width: 560px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--cl-leise);
}
@media (max-width: 767px) {
  .pg .cl__hero {
    grid-template-columns: 1fr;
  }
  .pg__heroBild {
    min-height: 220px;
    max-height: 300px;
    overflow: hidden;
  }
}
</style>
