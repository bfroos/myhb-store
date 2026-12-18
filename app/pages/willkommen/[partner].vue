<template>
  <div class="cl pg">
    <div class="cl__blatt">
      <section class="cl__hero">
        <div class="pg__heroBild">
          <UiAtomMediaPicture
            v-if="location?.buildingImage && isMediaImage(location.buildingImage)"
            :media="location.buildingImage"
            :alt="`MY HEALTH & BEAUTY ${p.wo}`"
            :default-format="ImageFormat.MEDIUM"
            priority
          />
        </div>
        <div class="cl__heroText">
          <p class="cl__eyebrow">Deine Gutscheinkarte</p>
          <h1>
            <span class="pg__betrag">{{ p.betragEuro }}&nbsp;€ Guthaben</span>
            für deine erste Behandlung
          </h1>
          <p class="cl__lead">
            Ärztliche Ästhetik von MY HEALTH &amp; BEAUTY gibt es jetzt {{ p.wo }}. Registriere
            dich in der App, dann liegen deine {{ p.betragEuro }}&nbsp;€ in deinem Konto. Buchen
            kannst du später.
          </p>
          <div class="cl__knoepfe">
            <a class="cl__knopf" :href="registrierungsUrl(p, 'hero')" @click="geklickt('hero')">
              Registrieren &amp; {{ p.betragEuro }}&nbsp;€ sichern
            </a>
          </div>
          <p class="pg__hinweis">Nur für Neukundinnen und Neukunden.</p>
        </div>
      </section>

      <section class="cl__abschnitt">
        <p class="cl__eyebrow">So einfach geht's</p>
        <ol class="cl__schritte">
          <li>
            <span><strong>Registrieren.</strong> In der MY App, mit deiner Handynummer. Der Code
              ist schon eingetragen.</span>
          </li>
          <li>
            <span><strong>Guthaben ist da.</strong> Deine {{ p.betragEuro }}&nbsp;€ siehst du direkt
              in der App.</span>
          </li>
          <li>
            <span><strong>Termin buchen, wann du willst.</strong> Das Guthaben wird beim Bezahlen
              verrechnet.</span>
          </li>
        </ol>
        <div class="cl__knoepfe">
          <a class="cl__knopf" :href="registrierungsUrl(p, 'schritte')" @click="geklickt('schritte')">
            Jetzt registrieren
          </a>
        </div>
      </section>
    </div>
  </div>

  <BlockTreatmentTeasers v-if="fixedBlocks?.treatmentTeasers" v-bind="fixedBlocks.treatmentTeasers" />

  <UiLayoutSectionBlock spacing="sibling">
    <nav class="pg__links" aria-label="Mehr erfahren">
      <NuxtLinkLocale to="/preise" class="pg__link">
        <span><strong>Alle Preise</strong><small>Was jede Behandlung kostet</small></span>
      </NuxtLinkLocale>
      <NuxtLinkLocale to="/behandlungen" class="pg__link">
        <span><strong>Alle Behandlungen</strong><small>Was wir machen und wie es abläuft</small></span>
      </NuxtLinkLocale>
      <NuxtLinkLocale :to="`/standorte/${p.standort.citySlug}/${p.standort.locationSlug}`" class="pg__link">
        <span><strong>Der Standort</strong><small>Anfahrt, Öffnungszeiten, Ärztinnen und Ärzte</small></span>
      </NuxtLinkLocale>
    </nav>
  </UiLayoutSectionBlock>

  <BlockLocationContact v-if="fixedBlocks?.locationContact" v-bind="fixedBlocks.locationContact" />
  <BlockMediaBento v-if="fixedBlocks?.about" v-bind="fixedBlocks.about" />
  <BlockReviewsBlock v-if="fixedBlocks?.reviews" v-bind="fixedBlocks.reviews" />

  <div class="cl pg pg--ende">
    <div class="cl__blatt pg__ende">
      <h2>Deine {{ p.betragEuro }}&nbsp;€ warten auf&nbsp;dich</h2>
      <div class="cl__knoepfe">
        <a class="cl__knopf" :href="registrierungsUrl(p, 'ende')" @click="geklickt('ende')">
          Registrieren &amp; {{ p.betragEuro }}&nbsp;€ sichern
        </a>
      </div>
      <p class="pg__klein">{{ p.bedingungen }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { partnerGutscheinFuer, registrierungsUrl } from "#shared/partnerGutscheine";
import { ImageFormat } from "~/lib/strapi/dto/enums";
import { setzeBuchungsGutschein } from "~/lib/buchungsGutschein";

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
  title: `${p.betragEuro} € Guthaben – deine ${p.partner}-Gutscheinkarte | MY HEALTH & BEAUTY`,
  description: `MY HEALTH & BEAUTY jetzt ${p.wo}. Registriere dich und sichere dir ${p.betragEuro} € Guthaben für deine erste Behandlung.`,
  robots: "noindex, follow",
});

// Auch „Termin buchen“ auf dieser Seite trägt den Code, sonst fehlt das Guthaben,
// wenn jemand direkt bucht und sich erst dabei registriert.
onMounted(() => setzeBuchungsGutschein(p.code));
onBeforeUnmount(() => setzeBuchungsGutschein(null));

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
/* Wie die übrigen Blöcke als Karten, nicht randlos (Mobile-Review 18.12.2026). */
.cl.pg {
  background: transparent;
  padding: var(--space-bento-gap-sm) var(--container-pad) 0;
}
.cl.pg--ende {
  padding: var(--space-bento-gap) var(--container-pad) var(--space-bento-gap);
}
.pg .cl__blatt {
  border-radius: var(--border-radius-card);
}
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
.pg__betrag {
  display: block;
}
.pg__hinweis {
  margin: -8px 0 0;
  font-size: 13px;
  color: var(--cl-leise);
}
.pg__links {
  max-width: 1080px;
  margin: 0 auto;
  background: #fff;
  border-radius: var(--border-radius-card);
  padding: var(--space-200) var(--space-600);
}
.pg__link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-500);
  padding: var(--space-500) 0;
  color: inherit;
  text-decoration: none;
}
.pg__link + .pg__link {
  border-top: 1px solid var(--color-border-mute);
}
.pg__link::after {
  content: "›";
  font-size: 22px;
  line-height: 1;
  color: var(--color-text-muted);
}
.pg__link:hover strong {
  text-decoration: underline;
}
.pg__link span {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.pg__link small {
  color: var(--color-text-muted);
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
.pg__ende h2 {
  text-wrap: balance;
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
    grid-template-columns: minmax(0, 1fr);
  }
  .pg__heroBild {
    min-height: 0;
    width: 100%;
    height: clamp(140px, 24svh, 200px);
    overflow: hidden;
  }
  .pg__heroBild :deep(img) {
    object-position: center 60%;
  }
  .pg .cl__heroText {
    padding: var(--space-600) var(--space-600) var(--space-700);
    gap: var(--space-400);
  }
  .pg h1 {
    font-size: 22px;
    line-height: 1.25;
    letter-spacing: -0.3px;
  }
  .pg__betrag {
    margin-bottom: var(--space-200);
    font-size: clamp(34px, 10.5vw, 40px);
    line-height: 1.05;
    letter-spacing: -1px;
  }
  .pg .cl__lead {
    font-size: 16px;
    line-height: 1.55;
  }
  .pg .cl__knoepfe {
    width: 100%;
  }
  .pg .cl__knopf {
    display: block;
    width: 100%;
    text-align: center;
    white-space: nowrap;
    padding: 16px var(--space-500);
    letter-spacing: 0.5px;
  }
  .pg__hinweis {
    margin-top: -4px;
    text-align: center;
  }
  .pg .cl__abschnitt {
    padding: var(--space-700) var(--space-600);
    gap: var(--space-600);
  }
  .pg .cl__schritte {
    gap: var(--space-600);
  }
  .pg .cl__schritte li {
    grid-template-columns: 32px minmax(0, 1fr);
    gap: var(--space-400);
    font-size: 16px;
  }
  .pg .cl__schritte li::before {
    width: 32px;
    height: 32px;
    line-height: 32px;
  }
  .pg__links {
    padding: var(--space-200) var(--space-500);
  }
}
</style>
