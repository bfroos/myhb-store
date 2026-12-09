<template>
  <!--
    Recruiting-Funnel Kundenberater fuer Meta-Anzeigen, eine Seite je Stadt
    (/karriere/bewerben/kundenberater/<stadt>). Ersetzt den Perspective-Funnel
    "Kundenberater" (myhb-os#1462). Kuerzer als der Aerzte-Funnel: Start mit
    erster Frage, drei Fragen, Kontakt. Gleicher Look (.pp/.rf), gleiche
    Bewerbungs-Route, die Bewerbung landet mit Stelle "Kundenberater (m/w/d)"
    im Bewerber-Board der App. noindex: nur fuer Anzeigen-Traffic.
  -->
  <div class="pp rf">
    <template v-if="seite === 'start'">
      <section class="pp__hero">
        <div class="pp__breite pp__heroRaster">
          <div class="pp__heroText">
            <p class="pp__eyebrow">Kundenberater (m/w/d) · {{ stadt.name }} · Keine Unterlagen nötig</p>
            <h1>Bewirb dich in 2 Minuten als Kundenberater in unserer Lounge in {{ stadt.name }}</h1>
            <p class="pp__lead">Empfang, Beratung und Verkauf in der Ästhetik – mit Festgehalt plus Provision.</p>
            <div class="rf__frageKarte">
              <FunnelFrageBlock :frage="fragen[0]!" :antworten="antworten" @gewaehlt="weiter" />
            </div>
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
          <h2>Bewirb dich jetzt in nur 2 Minuten als Kundenberater (m/w/d)</h2>
          <p class="pp__text">Ohne Bewerbungsschreiben oder Lebenslauf. Unser Recruiting ruft dich zurück.</p>
          <button type="button" class="pp__knopf pp__knopf--hell" @click="nachOben">Jetzt bewerben</button>
        </div>
      </section>
    </template>

    <section v-else-if="seite === 'fragen'" class="pp__hero rf__fokus">
      <div class="pp__breite">
        <div class="pp__formular">
          <div class="rf__fortschritt" :aria-label="`Frage ${frageIndex} von ${fragen.length - 1}`">
            <span :style="{ width: `${(frageIndex / fragen.length) * 100}%` }" />
          </div>
          <p class="pp__eyebrow">Frage {{ frageIndex }} von {{ fragen.length - 1 }}</p>
          <FunnelFrageBlock :key="frageIndex" :frage="fragen[frageIndex]!" :antworten="antworten" @gewaehlt="weiter" />
          <button type="button" class="rf__zurueck" @click="zurueck">Zurück</button>
        </div>
      </div>
    </section>

    <section v-else class="pp__hero rf__fokus">
      <div class="pp__breite">
        <div class="pp__formular">
          <div v-if="erfolg" class="rf__danke">
            <p class="pp__eyebrow">Bewerbung eingegangen</p>
            <h2>Danke, {{ form.vorname }}!</h2>
            <p class="pp__text">
              Deine Bewerbung ist bei uns. Unser Recruiting meldet sich in den nächsten Tagen telefonisch bei dir.
            </p>
          </div>
          <form v-else class="pp__form" novalidate @submit.prevent="absenden">
            <div class="rf__fortschritt"><span style="width: 100%" /></div>
            <p class="pp__eyebrow">Letzter Schritt</p>
            <h2>Super! Wie erreichen wir dich am besten?</h2>
            <div class="pp__reihe">
              <div class="pp__feld">
                <label for="kb-vorname">Vorname</label>
                <InputText id="kb-vorname" v-model="form.vorname" autocomplete="given-name" />
              </div>
              <div class="pp__feld">
                <label for="kb-nachname">Nachname</label>
                <InputText id="kb-nachname" v-model="form.nachname" autocomplete="family-name" />
              </div>
            </div>
            <div class="pp__reihe">
              <div class="pp__feld">
                <label for="kb-email">E-Mail</label>
                <InputText id="kb-email" v-model="form.email" type="email" autocomplete="email" />
              </div>
              <div class="pp__feld">
                <label for="kb-telefon">Telefon (für den Rückruf)</label>
                <InputText id="kb-telefon" v-model="form.telefon" type="tel" inputmode="tel" autocomplete="tel" />
              </div>
            </div>
            <div class="pp__feld">
              <label for="kb-wohnort">Aktueller Wohnort</label>
              <InputText id="kb-wohnort" v-model="form.wohnort" autocomplete="address-level2" />
            </div>
            <div class="pp__honeypot" aria-hidden="true">
              <input v-model="form.website" type="text" tabindex="-1" autocomplete="off">
            </div>
            <label class="pp__einwilligung">
              <Checkbox v-model="form.datenschutz" binary />
              <span>
                Ich habe die <NuxtLinkLocale to="/p/datenschutz" target="_blank">Datenschutzerklärung</NuxtLinkLocale>
                gelesen und akzeptiere sie.
              </span>
            </label>
            <Message v-if="fehler" id="kb-fehler" severity="error" class="pp__meldung" role="alert">{{ fehler }}</Message>
            <button type="submit" class="pp__knopf" :disabled="laedt">
              {{ laedt ? "Wird gesendet …" : "Bewerbung absenden" }}
            </button>
            <p class="rf__klein">
              Deine Daten sind bei uns sicher – wir nutzen sie ausschließlich für deinen Bewerbungsprozess.
            </p>
            <button type="button" class="rf__zurueck" @click="zurueck">Zurück</button>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { defineComponent, h } from "vue";
import InputText from "primevue/inputtext";
import Checkbox from "primevue/checkbox";
import {
  type FunnelFrage,
  fragenFuer,
  pruefeKurzbewerbung,
  stadtAusSlug,
  trackingAusQuery,
} from "#shared/recruitingFunnel";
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

/* Eine Frage mit Klickantworten (im Kundenberater-Funnel nur Einfachauswahl). */
const FunnelFrageBlock = defineComponent({
  props: {
    frage: { type: Object as () => FunnelFrage, required: true },
    antworten: { type: Object as () => Record<string, string>, required: true },
  },
  emits: ["gewaehlt"],
  setup(props, { emit }) {
    return () => h("div", { class: "rf__frage" }, [
      h("h2", { class: "rf__frageTitel" }, props.frage.frage),
      h("div", { class: ["rf__optionen", { "rf__optionen--zwei": props.frage.optionen.length === 2 }] },
        props.frage.optionen.map((o) => {
          const aktiv = props.antworten[props.frage.id] === o;
          return h("button", {
            type: "button",
            class: ["rf__option", { "rf__option--aktiv": aktiv }],
            "aria-pressed": aktiv,
            onClick: () => {
              props.antworten[props.frage.id] = o;
              emit("gewaehlt");
            },
          }, o);
        })),
    ]);
  },
});

const { trackCareerApply } = useGoogleAnalytics();
const tracking = trackingAusQuery(route.query as Record<string, unknown>);

type Seite = "start" | "fragen" | "kontakt";
const seite = ref<Seite>("start");
const frageIndex = ref(1);
const antworten = reactive<Record<string, string>>({});
const verlauf: Array<{ seite: Seite; frage: number }> = [];

const form = reactive({
  vorname: "",
  nachname: "",
  email: "",
  telefon: "",
  wohnort: "",
  datenschutz: false,
  website: "",
});
const laedt = ref(false);
const fehler = ref<string | null>(null);
const erfolg = ref(false);

function nachOben() {
  if (import.meta.client) window.scrollTo({ top: 0, behavior: "smooth" });
}

function weiter() {
  verlauf.push({ seite: seite.value, frage: frageIndex.value });
  if (seite.value === "start") {
    seite.value = "fragen";
  } else if (frageIndex.value < fragen.length - 1) {
    frageIndex.value++;
    vorwaerts();
    return;
  } else {
    seite.value = "kontakt";
  }
  vorwaerts();
  if (import.meta.client) window.scrollTo({ top: 0 });
}

function zurueckIntern() {
  const vorher = verlauf.pop();
  if (!vorher) return;
  seite.value = vorher.seite;
  frageIndex.value = vorher.frage;
  fehler.value = null;
  if (import.meta.client) window.scrollTo({ top: 0 });
}

// Browser-Zurueck fuehrt einen Schritt zurueck statt aus dem Funnel heraus.
const { vorwaerts, zurueck } = useFunnelVerlauf(() => verlauf.length, zurueckIntern);

/* Fehler sichtbar machen: Auf dem Handy lag die Meldung sonst oberhalb des Bildschirms. */
async function zeigeFehler() {
  await nextTick();
  if (import.meta.client) document.getElementById("kb-fehler")?.scrollIntoView({ block: "center", behavior: "smooth" });
}

async function absenden() {
  fehler.value = pruefeKurzbewerbung({ ...form, antworten }, ROLLE);
  if (fehler.value) return zeigeFehler();
  laedt.value = true;
  try {
    await $fetch("/api/karriere/kurzbewerbung", {
      method: "POST",
      body: { ...form, stadt: stadt.slug, rolle: ROLLE, antworten, tracking },
    });
    erfolg.value = true;
    trackCareerApply({ job_type: "kundenberater", location_slug: stadt.slug });
    (window as any).fbq?.("track", "Lead", { content_name: `recruiting-kundenberater-${stadt.slug}` });
    (window as any).fbq?.("track", "SubmitApplication", { content_name: `recruiting-kundenberater-${stadt.slug}` });
  } catch (e: any) {
    fehler.value = e?.data?.statusMessage || e?.statusMessage || "Das hat nicht geklappt. Bitte versuche es noch einmal.";
    zeigeFehler();
  } finally {
    laedt.value = false;
  }
}
</script>

<style src="~/assets/css/partner-seite.css"></style>
<style src="~/assets/css/recruiting-funnel.css"></style>
