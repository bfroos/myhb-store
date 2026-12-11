<template>
  <section :id="anker" class="sw" aria-labelledby="software-anfrage-titel">
    <h2 id="software-anfrage-titel" class="sw__titel">{{ titel }}</h2>
    <p v-if="text" class="sw__text">{{ text }}</p>

    <Message v-if="erfolg && gebucht" severity="success" class="sw__meldung" data-demo-gebucht>
      <strong>Danke, {{ vornameAnzeige }}! Deine Demo ist gebucht.</strong>
      <br>
      {{ demoTerminText(gebucht) }}, 30 Minuten, online per Video. Den Link zur Videokonferenz schicken wir dir
      vor dem Termin an {{ form.email }}.
      <br>
      <a :href="icsLink" download="software-demo.ics" class="sw__kalender" @click="trackEvent('software_demo_kalender', {})">
        In meinen Kalender eintragen
      </a>
    </Message>

    <Message v-else-if="erfolg" severity="success" class="sw__meldung">
      <strong>Danke, {{ vornameAnzeige }}!</strong>
      <br>
      Deine Anfrage ist bei uns angekommen. Wir melden uns innerhalb von 2 Werktagen bei dir<template v-if="form.wunsch === 'Demo-Termin'">
        und schlagen dir einen Termin für die Demo vor</template>.
    </Message>

    <form v-else ref="formEl" class="sw__form" novalidate @submit.prevent="absenden">
      <Message v-if="fehler" severity="error" class="sw__meldung">{{ fehler }}</Message>

      <div class="sw__reihe">
        <div class="sw__feld">
          <label for="sw-name">Dein Name</label>
          <InputText id="sw-name" v-model="form.name" autocomplete="name" required />
        </div>
        <div class="sw__feld">
          <label for="sw-praxis">Name der Praxis</label>
          <InputText id="sw-praxis" v-model="form.praxis" autocomplete="organization" required />
        </div>
      </div>

      <div class="sw__reihe">
        <div class="sw__feld">
          <label for="sw-email">E-Mail</label>
          <InputText id="sw-email" v-model="form.email" type="email" autocomplete="email" required />
        </div>
        <div class="sw__feld">
          <label for="sw-telefon">Telefon</label>
          <InputText id="sw-telefon" v-model="form.telefon" type="tel" inputmode="tel" autocomplete="tel" required />
        </div>
      </div>

      <div class="sw__reihe">
        <div class="sw__feld">
          <label for="sw-stadt">Stadt</label>
          <InputText id="sw-stadt" v-model="form.stadt" autocomplete="address-level2" required />
        </div>
        <div class="sw__feld">
          <label for="sw-nutzer">Wie viele Personen arbeiten mit der Software?</label>
          <Select id="sw-nutzer" v-model="form.nutzer" :options="SOFTWARE_NUTZER" placeholder="Bitte wählen" />
        </div>
      </div>

      <fieldset class="sw__feld sw__gruppe">
        <legend>Was interessiert dich?</legend>
        <div class="sw__haken-liste">
          <label v-for="(p, i) in SOFTWARE_INTERESSEN" :key="p" class="sw__haken">
            <Checkbox v-model="form.interesse" :input-id="`sw-interesse-${i}`" :value="p" />
            <span>{{ p }}</span>
          </label>
        </div>
      </fieldset>

      <fieldset class="sw__feld sw__gruppe">
        <legend>Wie geht es weiter?</legend>
        <div class="sw__haken-liste">
          <label v-for="(w, i) in SOFTWARE_WUNSCH" :key="w" class="sw__haken">
            <RadioButton v-model="form.wunsch" :input-id="`sw-wunsch-${i}`" name="sw-wunsch" :value="w" />
            <span>{{ w === "Demo-Termin" ? "Demo-Termin vereinbaren" : "Ruft mich zurück" }}</span>
          </label>
        </div>
      </fieldset>

      <fieldset v-if="form.wunsch === 'Demo-Termin' && tage.length" class="sw__feld sw__gruppe" data-demo-zeiten>
        <legend>Wähl deinen Termin für die Demo (30 Minuten, online)</legend>
        <div class="sw__tage" role="group" aria-label="Tag">
          <button
            v-for="t in tage"
            :key="t.datum"
            type="button"
            class="sw__wahl"
            :class="{ 'sw__wahl--an': tag === t.datum }"
            :aria-pressed="tag === t.datum"
            @click="tag = t.datum"
          >
            {{ demoTagKurz(t.datum) }}
          </button>
        </div>
        <div class="sw__zeiten" role="group" aria-label="Uhrzeit">
          <button
            v-for="s in zeitenAmTag"
            :key="s.start"
            type="button"
            class="sw__wahl"
            :class="{ 'sw__wahl--an': form.demo_termin === s.start }"
            :aria-pressed="form.demo_termin === s.start"
            @click="form.demo_termin = s.start"
          >
            {{ s.uhrzeit }}
          </button>
        </div>
        <p v-if="gewaehlt" class="sw__gewaehlt">Dein Termin: <strong>{{ demoTerminText(gewaehlt) }}</strong></p>
        <p v-else class="sw__hinweis">Zeiten in deutscher Zeit. Kein passender Termin? Schreib uns deine Wunschzeit unten ins Feld.</p>
      </fieldset>

      <div v-else-if="form.wunsch === 'Demo-Termin' && !zeitenLaden" class="sw__feld">
        <label for="sw-wunschzeit">Wann passt dir die Demo? (Tag, Uhrzeit)</label>
        <InputText id="sw-wunschzeit" v-model="form.wunschzeit" placeholder="z. B. Dienstag vormittags" />
      </div>

      <div class="sw__feld">
        <label for="sw-nachricht">Was sollen wir noch wissen?</label>
        <Textarea id="sw-nachricht" v-model="form.nachricht" rows="3" auto-resize :maxlength="SOFTWARE_MAX_NACHRICHT" />
      </div>

      <!-- Honeypot: fuer Menschen unsichtbar, kein type="hidden" (das fuellen Bots nicht). -->
      <div class="sw__honeypot" aria-hidden="true">
        <label for="sw-website">Website</label>
        <input id="sw-website" v-model="form.website" type="text" tabindex="-1" autocomplete="off">
      </div>

      <div class="sw__einwilligung">
        <Checkbox v-model="form.datenschutz" input-id="sw-datenschutz" binary />
        <label for="sw-datenschutz">
          Ich bin einverstanden, dass MY HEALTH & BEAUTY meine Angaben speichert, um mit mir über die Software
          zu sprechen. Mehr in der
          <NuxtLinkLocale to="/p/datenschutz" target="_blank">Datenschutzerklärung</NuxtLinkLocale>.
        </label>
      </div>

      <button type="submit" class="sw__knopf" :disabled="laedt">
        {{ laedt ? "Wird gesendet …" : gewaehlt ? "Demo-Termin buchen" : knopf }}
      </button>
    </form>
  </section>
</template>

<script setup lang="ts">
/**
 * Anfrageformular "Software fuer deine Praxis" (E34, myhb-app/myhb-os#2471).
 *
 * Wiederverwendbar: die Landingpage bettet es ein, z. B.
 *   <SoftwareAnfrage titel="Software für deine Praxis" />
 * Schickt an /api/software/anfrage → Edge Function partner-anfrage mit
 * weg = "software" → Liste in der App (/admin-dashboard/partner-anfragen) und
 * Mail an Benjamin. Keine Mail an den Interessenten.
 *
 * Seite und UTM gehen automatisch als Herkunft mit. `software_anfrage` feuert
 * erst nach der Bestaetigung der Route, damit die Zahl nur echte Anfragen zaehlt.
 *
 * Demo-Termin (#3708, seit 11.12.2026): Das Formular laedt freie Zeiten
 * (/api/software/demo-zeiten) und bucht den gewaehlten Termin direkt mit der
 * Anfrage. Ist er inzwischen vergeben (409), laedt es die Zeiten neu. Gibt es
 * keine freien Zeiten oder klappt das Laden nicht, bleibt die Wunschzeit als
 * Freitext wie vorher. Danach zeigt die Seite den Termin samt Kalenderdatei.
 */
import InputText from "primevue/inputtext";
import Textarea from "primevue/textarea";
import Select from "primevue/select";
import Checkbox from "primevue/checkbox";
import RadioButton from "primevue/radiobutton";
import Message from "primevue/message";
import {
  SOFTWARE_INTERESSEN,
  SOFTWARE_MAX_NACHRICHT,
  SOFTWARE_NUTZER,
  SOFTWARE_WUNSCH,
  demoIcs,
  demoSlotsNachTag,
  demoTagKurz,
  demoTerminText,
  pruefeSoftwareEingabe,
  type DemoSlot,
} from "#shared/softwareAnfrage";

const props = withDefaults(
  defineProps<{
    titel?: string;
    text?: string;
    knopf?: string;
    /** id der Section, fuer Sprunglinks wie #anfrage */
    anker?: string;
    /** vorausgewaehltes Interesse, z. B. ["Pro"] auf einer Pro-Seite */
    interesse?: string[];
  }>(),
  {
    titel: "Software für deine Praxis anfragen",
    text: "Erzähl uns kurz von deiner Praxis. Wir zeigen dir die Software in einer Demo oder rufen dich zurück.",
    knopf: "Anfrage senden",
    anker: "anfrage",
    interesse: () => [],
  },
);

const emit = defineEmits<{ gesendet: [id: string | null] }>();

const { trackEvent } = useGoogleAnalytics();
const route = useRoute();

const form = reactive({
  name: "",
  praxis: "",
  email: "",
  telefon: "",
  stadt: "",
  nutzer: "",
  interesse: [...props.interesse] as string[],
  wunsch: "Demo-Termin",
  wunschzeit: "",
  demo_termin: "",
  nachricht: "",
  datenschutz: false,
  website: "",
});

const laedt = ref(false);
const fehler = ref<string | null>(null);
const erfolg = ref(false);
const formEl = ref<HTMLFormElement | null>(null);

/* Freie Demo-Zeiten: erst im Browser laden, damit die Seite statisch schnell bleibt. */
const slots = ref<DemoSlot[]>([]);
const zeitenLaden = ref(true);
const tag = ref("");
const gebucht = ref<DemoSlot | null>(null);
const tage = computed(() => demoSlotsNachTag(slots.value));
const zeitenAmTag = computed(() => tage.value.find((t) => t.datum === tag.value)?.slots ?? []);
const gewaehlt = computed(() => slots.value.find((s) => s.start === form.demo_termin) ?? null);
const icsLink = computed(() =>
  gebucht.value ? `data:text/calendar;charset=utf-8,${encodeURIComponent(demoIcs(gebucht.value))}` : "",
);

async function zeitenHolen() {
  zeitenLaden.value = true;
  try {
    const antwort = await $fetch<{ slots: DemoSlot[] }>("/api/software/demo-zeiten");
    slots.value = antwort?.slots ?? [];
  } catch {
    slots.value = [];
  } finally {
    zeitenLaden.value = false;
  }
  if (!slots.value.some((s) => s.start === form.demo_termin)) form.demo_termin = "";
  if (!tage.value.some((t) => t.datum === tag.value)) tag.value = tage.value[0]?.datum ?? "";
}
onMounted(zeitenHolen);

/** Meldung steht oben im Formular: dorthin scrollen, sonst sieht man sie am Knopf nicht. */
async function zeigeFehler(text: string) {
  fehler.value = text;
  await nextTick();
  formEl.value?.scrollIntoView({ behavior: "smooth", block: "start" });
}
const vornameAnzeige = computed(() => form.name.trim().split(/\s+/)[0] ?? "");

/** Seite, UTM, Klick-IDs und Referrer, damit wir sehen, woher Anfragen kommen. */
function herkunft(): Record<string, string> {
  const h: Record<string, string> = { seite: route.path };
  if (!import.meta.client) return h;
  const q = new URLSearchParams(window.location.search);
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"]) {
    const v = q.get(k);
    if (v) h[k] = v;
  }
  if (document.referrer) h.referrer = document.referrer;
  return h;
}

async function absenden() {
  fehler.value = null;
  const eingabe = { ...form, herkunft: herkunft() };
  const pruefung = pruefeSoftwareEingabe(eingabe);
  if (!pruefung.ok) {
    await zeigeFehler(pruefung.fehler);
    return;
  }
  if (form.wunsch === "Demo-Termin" && tage.value.length && !gewaehlt.value && !form.nachricht.trim()) {
    await zeigeFehler("Bitte wähl einen Termin für die Demo oder schreib uns deine Wunschzeit ins Feld unten.");
    return;
  }
  laedt.value = true;
  try {
    const antwort = await $fetch<{ status: string; id?: string | null; demo_termin?: string | null }>(
      "/api/software/anfrage",
      { method: "POST", body: eingabe },
    );
    // Nur als gebucht zeigen, was die App wirklich gebucht hat.
    gebucht.value = antwort?.demo_termin ? (slots.value.find((s) => s.start === antwort.demo_termin) ?? null) : null;
    erfolg.value = true;
    emit("gesendet", antwort?.id ?? null);
    trackEvent("software_anfrage", {
      event_category: "conversion",
      wunsch: form.wunsch || undefined,
      nutzer: form.nutzer || undefined,
      demo_gebucht: gebucht.value ? "ja" : "nein",
    });
  } catch (e: any) {
    if (e?.statusCode === 409 || e?.status === 409) {
      await zeitenHolen();
      await zeigeFehler("Dieser Termin wurde gerade vergeben. Bitte wähl eine andere Zeit.");
      return;
    }
    await zeigeFehler(
      e?.data?.statusMessage || e?.statusMessage || "Das hat nicht geklappt. Bitte versuch es gleich noch einmal.",
    );
  } finally {
    laedt.value = false;
  }
}
</script>

<style scoped>
.sw { display: grid; gap: 16px; max-width: 720px; }
.sw__titel { margin: 0; }
.sw__text { margin: 0; color: #555; line-height: 1.5; }
.sw__form { display: grid; gap: 16px; scroll-margin-top: 120px; }
.sw__reihe { display: grid; gap: 16px; grid-template-columns: 1fr; }
@media (min-width: 640px) { .sw__reihe { grid-template-columns: 1fr 1fr; } }
.sw__feld { display: grid; gap: 6px; min-width: 0; }
.sw__feld > label, .sw__gruppe legend { font-weight: 600; font-size: 14px; }
.sw__feld :deep(.p-inputtext), .sw__feld :deep(.p-select), .sw__feld :deep(.p-textarea) { width: 100%; }
.sw__gruppe { border: 0; padding: 0; margin: 0; }
.sw__gruppe legend { margin-bottom: 8px; padding: 0; }
.sw__haken-liste { display: flex; flex-wrap: wrap; gap: 10px 20px; }
.sw__haken { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; }
/* Im Store-Thema ist der gewaehlte Punkt sonst kaum zu sehen. */
.sw__haken :deep(.p-radiobutton-checked .p-radiobutton-box) { border-color: #111; background: #111; }
.sw__haken :deep(.p-radiobutton-checked .p-radiobutton-icon) { background: #fff; }
.sw__einwilligung { display: flex; gap: 10px; align-items: flex-start; font-size: 14px; line-height: 1.45; }
.sw__honeypot { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
.sw__knopf {
  justify-self: start;
  min-height: 52px;
  padding: 0 28px;
  border-radius: 999px;
  border: 2px solid #111;
  background: #111;
  color: #fff;
  font-weight: 700;
  font-size: 16px;
  cursor: pointer;
}
.sw__knopf:disabled { opacity: 0.6; cursor: wait; }
.sw__meldung { margin: 0; }
.sw__tage, .sw__zeiten { display: flex; flex-wrap: wrap; gap: 8px; }
.sw__zeiten { margin-top: 10px; }
.sw__wahl {
  min-height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid #bbb;
  background: #fff;
  color: #111;
  font-size: 14px;
  cursor: pointer;
}
.sw__wahl--an { border-color: #111; background: #111; color: #fff; font-weight: 600; }
.sw__gewaehlt, .sw__hinweis { margin: 10px 0 0; font-size: 14px; color: #555; }
.sw__kalender { display: inline-block; margin-top: 8px; font-weight: 600; text-decoration: underline; }
</style>
