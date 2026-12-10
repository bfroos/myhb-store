<template>
  <div class="pp">
    <section class="pp__hero">
      <div class="pp__breite">
        <p class="pp__eyebrow">Für Ärzte</p>
        <h1>Drei Wege zu MY HEALTH & BEAUTY</h1>
        <p class="pp__lead">
          Ob du bei uns arbeiten, deine eigene Praxis unter unserer Marke eröffnen oder nur unsere
          Software und unseren Einkauf nutzen möchtest: Hier findest du deinen Weg.
          <strong>Medizinische Entscheidungen triffst bei uns immer du.</strong>
        </p>
      </div>
    </section>

    <section class="pp__abschnitt pp__abschnitt--hell">
      <div class="pp__breite">
        <ul class="pp__karten" role="list">
          <li v-for="(w, i) in AERZTE_WEGE" :id="w.id" :key="w.id" class="pp__karte">
            <span class="pp__nummer">{{ i + 1 }}</span>
            <h2 class="aw__titel">{{ w.titel }}</h2>
            <p><em>{{ w.fuerWen }}</em></p>
            <p>{{ w.text }}</p>
            <div class="aw__knoepfe">
              <NuxtLink
                v-for="k in w.knoepfe"
                :key="k.ziel"
                :to="k.ziel"
                class="pp__knopf"
                @click="klick(w.id)"
              >{{ k.text }}</NuxtLink>
            </div>
          </li>
        </ul>
      </div>
    </section>

    <section class="pp__abschnitt pp__mitte">
      <div class="pp__breite">
        <h2>Du weißt noch nicht, welcher Weg passt?</h2>
        <p class="pp__text pp__text--schmal">
          Schreib uns kurz, wo du gerade stehst. Wir melden uns innerhalb von 5 Werktagen.
        </p>
        <NuxtLink to="/partnerpraxis#bewerbung" class="pp__knopf" @click="klick('unsicher')">Nachricht schreiben</NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
/**
 * Uebersicht der Wege fuer Aerzte (myhb-app/myhb-os#3250, E32). ENTWURF:
 * noindex, nicht in der Sitemap, nirgends verlinkt, bis Benjamin freigibt.
 * Nur Deutsch (nuxt.config i18n.pages), wie /partnerpraxis.
 */
import { AERZTE_WEGE, AERZTE_WEGE_PATH, AERZTE_WEGE_SEO } from "#shared/aerzteWege";
import { PARTNER_SITE } from "#shared/partnerProgramm";

const { trackEvent } = useGoogleAnalytics();

useHead({
  title: AERZTE_WEGE_SEO.title,
  link: [{ rel: "canonical", href: `${PARTNER_SITE}${AERZTE_WEGE_PATH}` }],
  meta: [
    { name: "description", content: AERZTE_WEGE_SEO.description },
    { name: "robots", content: "noindex, nofollow" },
  ],
});

function klick(weg: string) {
  trackEvent("aerzte_weg_click", { event_category: "engagement", weg });
}
</script>

<style src="~/assets/css/partner-seite.css"></style>
<style scoped>
.aw__titel { font-size: 22px; margin: 8px 0; }
.aw__knoepfe { margin-top: 16px; display: flex; flex-wrap: wrap; gap: 12px; }
</style>
