<template>
  <div v-if="erfolg" class="rf__danke" role="status">
    <span class="rf__dankeZeichen" aria-hidden="true"><IconCheck :size="32" :stroke-width="2.5" /></span>
    <p class="pp__eyebrow">Bewerbung eingegangen</p>
    <h1 tabindex="-1" data-rf-fokus>Danke, {{ form.vorname }} – das war’s schon.</h1>
    <p class="pp__text">
      Deine Bewerbung für {{ stadt.name }} ist bei uns angekommen. Unser Recruiting meldet sich in den nächsten
      Tagen telefonisch bei dir. Du musst jetzt nichts weiter tun.
    </p>
    <ol v-if="naechsteSchritte.length" class="rf__danach">
      <li v-for="k in naechsteSchritte" :key="k.titel">
        <strong>{{ k.titel }}</strong>
        <span>{{ k.text }}</span>
      </li>
    </ol>
  </div>

  <form v-else class="pp__form rf__kontakt" novalidate @submit.prevent="absenden">
    <p class="pp__eyebrow">Letzter Schritt · Kontaktdaten</p>
    <h1 tabindex="-1" data-rf-fokus>{{ titel }}</h1>
    <p class="pp__text">Unser Recruiting ruft dich an. Dafür brauchen wir nur noch das:</p>

    <div v-if="einNamensfeld" class="pp__feld">
      <label :for="`${id}-name`">Dein vollständiger Name</label>
      <InputText
        :id="`${id}-name`"
        v-model="form.name"
        autocomplete="name"
        :invalid="!!fehler.name"
        :aria-describedby="fehler.name ? `${id}-name-fehler` : undefined"
        @input="fehler.name = undefined"
      />
      <p v-if="fehler.name" :id="`${id}-name-fehler`" class="rf__feldFehler">{{ fehler.name }}</p>
    </div>
    <div v-else class="pp__reihe rf__reihe--name">
      <div class="pp__feld">
        <label :for="`${id}-vorname`">Vorname</label>
        <InputText
          :id="`${id}-vorname`"
          v-model="form.vorname"
          autocomplete="given-name"
          :invalid="!!fehler.vorname"
          :aria-describedby="fehler.vorname ? `${id}-vorname-fehler` : undefined"
          @input="fehler.vorname = undefined"
        />
        <p v-if="fehler.vorname" :id="`${id}-vorname-fehler`" class="rf__feldFehler">{{ fehler.vorname }}</p>
      </div>
      <div class="pp__feld">
        <label :for="`${id}-nachname`">Nachname</label>
        <InputText
          :id="`${id}-nachname`"
          v-model="form.nachname"
          autocomplete="family-name"
          :invalid="!!fehler.nachname"
          :aria-describedby="fehler.nachname ? `${id}-nachname-fehler` : undefined"
          @input="fehler.nachname = undefined"
        />
        <p v-if="fehler.nachname" :id="`${id}-nachname-fehler`" class="rf__feldFehler">{{ fehler.nachname }}</p>
      </div>
    </div>

    <div class="pp__feld">
      <label :for="`${id}-telefon`">Handynummer (für den Rückruf)</label>
      <InputText
        :id="`${id}-telefon`"
        v-model="form.telefon"
        type="tel"
        inputmode="tel"
        autocomplete="tel"
        dir="ltr"
        :invalid="!!fehler.telefon"
        :aria-describedby="fehler.telefon ? `${id}-telefon-fehler` : undefined"
        @input="fehler.telefon = undefined"
      />
      <p v-if="fehler.telefon" :id="`${id}-telefon-fehler`" class="rf__feldFehler">{{ fehler.telefon }}</p>
    </div>

    <div class="pp__feld">
      <label :for="`${id}-email`">E-Mail</label>
      <InputText
        :id="`${id}-email`"
        v-model="form.email"
        type="email"
        inputmode="email"
        autocomplete="email"
        autocapitalize="off"
        dir="ltr"
        :invalid="!!fehler.email"
        :aria-describedby="fehler.email ? `${id}-email-fehler` : undefined"
        @input="fehler.email = undefined"
      />
      <p v-if="fehler.email" :id="`${id}-email-fehler`" class="rf__feldFehler">{{ fehler.email }}</p>
    </div>

    <div class="pp__feld">
      <label :for="`${id}-wohnort`">Wohnort <span class="rf__optional">(optional)</span></label>
      <InputText :id="`${id}-wohnort`" v-model="form.wohnort" autocomplete="address-level2" />
    </div>

    <div class="pp__honeypot" aria-hidden="true">
      <input v-model="form.website" type="text" tabindex="-1" autocomplete="off">
    </div>

    <div>
      <label class="pp__einwilligung">
        <Checkbox
          v-model="form.datenschutz"
          binary
          :input-id="`${id}-datenschutz`"
          :invalid="!!fehler.datenschutz"
          :aria-describedby="fehler.datenschutz ? `${id}-datenschutz-fehler` : undefined"
          @update:model-value="fehler.datenschutz = undefined"
        />
        <span>
          Ich habe die <NuxtLinkLocale to="/p/datenschutz" target="_blank">Datenschutzerklärung</NuxtLinkLocale>
          gelesen und akzeptiere sie.
        </span>
      </label>
      <p v-if="fehler.datenschutz" :id="`${id}-datenschutz-fehler`" class="rf__feldFehler">
        {{ fehler.datenschutz }}
      </p>
    </div>

    <!-- Meldung am Knopf: weiter oben lag sie auf dem Handy ausserhalb des Bildschirms. -->
    <Message v-if="meldung" ref="meldungEl" severity="error" class="pp__meldung" role="alert">
      {{ meldung }}
    </Message>

    <button type="submit" class="pp__knopf" :disabled="laedt">
      {{ laedt ? "Wird gesendet …" : "Bewerbung absenden" }}
    </button>
    <p class="rf__klein rf__vertrauen">
      Wir nutzen deine Angaben ausschließlich für deine Bewerbung und behandeln sie vertraulich.
    </p>
  </form>
</template>

<script setup lang="ts">
/**
 * Kontaktschritt und Danke-Seite der Recruiting-Funnels (Aerzte und
 * Kundenberater). Fehler stehen am Feld, das erste fehlerhafte Feld bekommt
 * den Fokus: der Absenden-Knopf sitzt am Handy unter fuenf Feldern, eine
 * Sammelmeldung darueber sieht dort niemand.
 */
import InputText from "primevue/inputtext";
import Checkbox from "primevue/checkbox";
import { IconCheck } from "@tabler/icons-vue";
import {
  fehlerKurzbewerbung,
  type FunnelRolle,
  type FunnelStadt,
  type KurzbewerbungFeld,
} from "#shared/recruitingFunnel";
import { teileName } from "#shared/softwareAnfrage";
import type { Kachel } from "#shared/recruitingFunnelInhalt";
import type { FunnelKontaktForm } from "~/composables/useRecruitingFunnel";

const props = withDefaults(
  defineProps<{
    rolle: FunnelRolle;
    stadt: FunnelStadt;
    form: FunnelKontaktForm;
    antworten: Record<string, string>;
    tracking: Record<string, string>;
    erfolg: boolean;
    titel?: string;
    /** Ein Namensfeld statt Vor- und Nachname (Aerzte, wie bei Perspective). */
    einNamensfeld?: boolean;
    /** Was nach der Bewerbung passiert, fuer die Danke-Seite. */
    naechsteSchritte?: Kachel[];
  }>(),
  { titel: "Fast geschafft: Wie erreichen wir dich?", naechsteSchritte: () => [], einNamensfeld: false },
);

const emit = defineEmits<{
  /** Bewerbung ist angekommen. */
  gesendet: [];
  /** Eine Frage ist noch offen: der Funnel springt dorthin. */
  frageOffen: [];
}>();

const id = useId();
const { trackEvent, trackCareerApply } = useGoogleAnalytics();

// eslint-disable-next-line vue/no-mutating-props -- form ist der gemeinsame Zustand des Funnels
const form = props.form;
const laedt = ref(false);
const meldung = ref<string | null>(null);
const meldungEl = ref<{ $el?: HTMLElement } | null>(null);
const fehler = reactive<Partial<Record<KurzbewerbungFeld | "name", string | undefined>>>({});

const FOKUS_REIHENFOLGE: readonly (KurzbewerbungFeld | "name")[] = [
  "name",
  "vorname",
  "nachname",
  "telefon",
  "email",
  "datenschutz",
];

function zeigeMeldung(text: string) {
  meldung.value = text;
  nextTick(() => meldungEl.value?.$el?.scrollIntoView({ block: "center" }));
}

async function absenden() {
  meldung.value = null;
  if (props.einNamensfeld) {
    Object.assign(form, form.name.trim() ? teileName(form.name) : { vorname: "", nachname: "" });
  }
  const gefunden: Partial<Record<KurzbewerbungFeld | "name", string>> = fehlerKurzbewerbung(
    { ...form, antworten: props.antworten },
    props.rolle,
  );
  if (props.einNamensfeld && (gefunden.vorname || gefunden.nachname)) {
    delete gefunden.vorname;
    delete gefunden.nachname;
    gefunden.name = "Bitte trag deinen Namen ein.";
  }
  for (const feld of Object.keys(fehler) as (keyof typeof fehler)[]) fehler[feld] = undefined;
  Object.assign(fehler, gefunden);

  if (gefunden.antworten) {
    emit("frageOffen");
    return;
  }
  const erstes = FOKUS_REIHENFOLGE.find((feld) => gefunden[feld]);
  if (erstes) {
    trackEvent("career_funnel_error", {
      job_type: props.rolle,
      location_slug: props.stadt.slug,
      field: Object.keys(gefunden).join(","),
    });
    nextTick(() => document.getElementById(`${id}-${erstes}`)?.focus());
    return;
  }

  laedt.value = true;
  try {
    await $fetch("/api/karriere/kurzbewerbung", {
      method: "POST",
      body: {
        ...form,
        stadt: props.stadt.slug,
        rolle: props.rolle,
        antworten: props.antworten,
        tracking: props.tracking,
      },
    });
    const arzt = props.rolle === "arzt";
    trackCareerApply({ job_type: props.rolle, location_slug: props.stadt.slug });
    // Meta-Pixel (ueber GTM/Cookiebot geladen, nur mit Einwilligung). Die
    // Recruiting-Kampagnen optimieren auf "Bewerbung einreichen"
    // (SubmitApplication), das Perspective bisher meldete (#1462).
    const inhalt = {
      content_name: arzt
        ? `recruiting-${props.stadt.slug}`
        : `recruiting-kundenberater-${props.stadt.slug}`,
    };
    (window as any).fbq?.("track", "Lead", inhalt);
    (window as any).fbq?.("track", "SubmitApplication", inhalt);
    emit("gesendet");
  } catch (e: any) {
    zeigeMeldung(
      e?.data?.statusMessage ||
        e?.statusMessage ||
        "Das hat gerade nicht geklappt. Deine Angaben sind noch da – bitte tipp noch einmal auf „Bewerbung absenden“.",
    );
  } finally {
    laedt.value = false;
  }
}
</script>
