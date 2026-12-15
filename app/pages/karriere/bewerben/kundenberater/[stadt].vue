<template>
  <!--
    Recruiting-Funnel Kundenberater fuer Meta-Anzeigen, eine Seite je Stadt
    (/karriere/bewerben/kundenberater/<stadt>). Ersetzt den Perspective-Funnel
    "Kundenberater" (myhb-os#1462). Kuerzer als der Aerzte-Funnel: Start mit
    erster Frage, drei Fragen, Kontakt. Gleicher Look (.pp/.rf), gleicher
    Ablauf (useRecruitingFunnel), gleiche Bewerbungs-Route; die Bewerbung
    landet mit Stelle "Kundenberater (m/w/d)" im Bewerber-Board der App.
    noindex: nur fuer Anzeigen-Traffic.
  -->
  <div class="pp rf">
    <div
      class="rf__fortschritt"
      role="progressbar"
      aria-label="Fortschritt deiner Bewerbung"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="fortschritt"
    >
      <span :style="{ width: `${fortschritt}%` }" />
    </div>

    <template v-if="schritt === 'start'">
      <section class="pp__hero rf__start">
        <div class="pp__breite pp__heroRaster">
          <div class="pp__heroText">
            <p class="pp__eyebrow">Kundenberater (m/w/d) · {{ stadt.name }} · Ohne Lebenslauf</p>
            <h1 tabindex="-1" data-rf-fokus>
              Bewirb dich in 2 Minuten als Kundenberater in unserer Lounge in {{ stadt.name }}
            </h1>
            <div ref="frageKarte" class="rf__frageKarte">
              <p class="rf__zaehler">Frage 1 von {{ fragen.length }} · ein Tipp genügt</p>
              <CareerFunnelFrage
                :frage="fragen[0]!"
                :antwort="antworten[fragen[0]!.id]"
                @gewaehlt="beantworte(fragen[0]!, $event)"
              />
            </div>
            <p class="pp__lead">Empfang, Beratung und Verkauf in der Ästhetik – mit Festgehalt plus Provision.</p>
          </div>
          <img class="pp__heroBild" v-bind="B.empfang" fetchpriority="high">
          <ul class="pp__fakten pp__vollbreit" role="list">
            <li><strong>2 Minuten</strong><span>dauert die Bewerbung</span></li>
            <li><strong>Kein Lebenslauf</strong><span>und kein Anschreiben nötig</span></li>
            <li><strong>Fix + Provision</strong><span>faire Vergütung</span></li>
            <li><strong>Quereinstieg</strong><span>willkommen, wir lernen dich an</span></li>
          </ul>
        </div>
      </section>

      <section class="pp__abschnitt">
        <div class="pp__breite pp__zwei pp__zwei--bild">
          <img class="pp__bild" v-bind="B.lounge" loading="lazy">
          <div>
            <p class="pp__eyebrow">Über MY</p>
            <h2>Ästhetik so einfach wie ein Friseurbesuch</h2>
            <div class="pp__text">
              <p>
                MY HEALTH &amp; BEAUTY betreibt Lounges in Einkaufszentren in ganz Deutschland. Kunden kommen spontan
                oder mit Termin zu Botox, Hyaluron, Infusionen und Hautbehandlungen – durchgeführt von unseren Ärzten.
              </p>
              <p>
                Als Kundenberater bist du das Gesicht der Lounge in {{ stadt.name }}: Du begrüßt, berätst und sorgst
                dafür, dass jeder Besuch reibungslos läuft.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section class="pp__abschnitt pp__abschnitt--hell">
        <div class="pp__breite pp__zwei">
          <div>
            <p class="pp__eyebrow">Was du tun wirst</p>
            <h2>Deine Aufgaben in der Lounge</h2>
            <ul class="pp__liste" role="list">
              <li v-for="t in AUFGABEN_KB" :key="t"><span>{{ t }}</span></li>
            </ul>
          </div>
          <div>
            <p class="pp__eyebrow">Wer du bist</p>
            <h2>Das bringst du mit</h2>
            <ul class="pp__haekchen" role="list">
              <li v-for="t in PROFIL_KB" :key="t">{{ t }}</li>
            </ul>
          </div>
        </div>
      </section>

      <section class="pp__abschnitt pp__abschnitt--dunkel pp__mitte">
        <div class="pp__breite">
          <h2>Bewirb dich jetzt als Kundenberater (m/w/d)</h2>
          <p class="pp__text">Vier Fragen, deine Kontaktdaten, fertig. Unser Recruiting ruft dich zurück.</p>
          <button type="button" class="pp__knopf pp__knopf--hell rf__knopfZwei" @click="zurFrage">
            <span>Jetzt in 2 Minuten bewerben</span>
            <small>Ohne Anschreiben oder Lebenslauf</small>
          </button>
        </div>
      </section>
    </template>

    <section v-else-if="frageIndex > 0" class="pp__hero rf__fokus">
      <div class="pp__breite">
        <div class="rf__buehne">
          <div class="rf__kopf">
            <button type="button" class="rf__zurueck" @click="zurueck"><IconArrowLeft :size="18" aria-hidden="true" /> Zurück</button>
            <p class="rf__zaehler" aria-live="polite">Frage {{ frageIndex + 1 }} von {{ fragen.length }}</p>
          </div>
          <Transition name="rf-wechsel" mode="out-in">
            <CareerFunnelFrage
              :key="frageIndex"
              :frage="fragen[frageIndex]!"
              :antwort="antworten[fragen[frageIndex]!.id]"
              tag="h1"
              fokus
              @gewaehlt="beantworte(fragen[frageIndex]!, $event)"
            />
          </Transition>
        </div>
      </div>
    </section>

    <section v-else class="pp__hero rf__fokus">
      <div class="pp__breite">
        <div class="rf__buehne rf__buehne--kontakt">
          <div v-if="!erfolg" class="rf__kopf">
            <button type="button" class="rf__zurueck" @click="zurueck"><IconArrowLeft :size="18" aria-hidden="true" /> Zurück</button>
          </div>
          <CareerFunnelKontakt
            :rolle="ROLLE"
            :stadt="stadt"
            :form="form"
            :antworten="antworten"
            :tracking="tracking"
            :erfolg="erfolg"
            @gesendet="abgeschlossen"
            @frage-offen="zurOffenenFrage"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { IconArrowLeft } from "@tabler/icons-vue";
import { fragenFuer, stadtAusSlug, trackingAusQuery } from "#shared/recruitingFunnel";
import { FUNNEL_BILDER as B } from "#shared/recruitingFunnelInhalt";

definePageMeta({ layout: "landing" });

const ROLLE = "kundenberater" as const;
const fragen = fragenFuer(ROLLE);

const AUFGABEN_KB = [
  "Kunden am Empfang begrüßen und durch den Besuch begleiten",
  "Zu Behandlungen und Paketen beraten und verkaufen",
  "Termine, Kasse und Fragebogen in unserer App führen",
  "Die Ärzte im Ablauf unterstützen",
  "Die Lounge sauber, ordentlich und einladend halten",
];
const PROFIL_KB = [
  "Freude am Umgang mit Menschen und am Verkaufen",
  "Erfahrung in Beratung, Einzelhandel, Empfang oder Kosmetik – oder Lust auf den Quereinstieg",
  "Zuverlässigkeit und ein gepflegtes Auftreten",
  "Gutes Deutsch in Wort und Schrift",
  "Bereitschaft, auch samstags im Einkaufszentrum zu arbeiten",
];

const route = useRoute();
const gefunden = stadtAusSlug(String(route.params.stadt ?? ""), ROLLE);
if (!gefunden) {
  throw createError({ statusCode: 404, statusMessage: "Not found", fatal: true });
}
const stadt = gefunden;

useHead({
  title: `Kundenberater (m/w/d) in ${stadt.name} – Ästhetik-Lounge | MY HEALTH & BEAUTY`,
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});

const tracking = trackingAusQuery(route.query as Record<string, unknown>);

const {
  schritt,
  frageIndex,
  fortschritt,
  erfolg,
  antworten,
  form,
  zurueck,
  beantworte,
  zurOffenenFrage,
  abgeschlossen,
} = useRecruitingFunnel({ rolle: ROLLE, stadt, fragen });

/* Der Knopf am Seitenende fuehrt zur ersten Frage, nicht nur nach oben. */
const frageKarte = ref<HTMLElement | null>(null);
function zurFrage() {
  const karte = frageKarte.value;
  if (!karte) return;
  const ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  karte.scrollIntoView({ behavior: ruhig ? "auto" : "smooth", block: "center" });
  karte.querySelector<HTMLElement>(".rf__option")?.focus({ preventScroll: true });
}
</script>

<style src="~/assets/css/partner-seite.css"></style>
<style src="~/assets/css/recruiting-funnel.css"></style>
