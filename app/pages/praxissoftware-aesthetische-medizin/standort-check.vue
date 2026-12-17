<template>
  <div class="pp sc">
    <section class="pp__hero">
      <div class="pp__breite">
        <nav class="sc__pfad" aria-label="Breadcrumb">
          <NuxtLink :to="SW_BASIS">Praxissoftware</NuxtLink><span aria-hidden="true"> › </span><span>Standort-Check</span>
        </nav>
        <p class="pp__eyebrow">Standort-Check für Ärzte, die gründen</p>
        <h1>Standortanalyse für ästhetische Arztpraxen: 30&nbsp;Städte im Vergleich</h1>
        <p class="pp__lead">
          Gib deinen Ort ein. Für die 30 größten Städte siehst du, wie sie bei Nachfrage, Zahl der Praxen und Einkommen abschneiden.
        </p>
        <form class="sc__suche" role="search" @submit.prevent="nimmErsten">
          <label for="sc-ort">Dein Ort</label>
          <div class="sc__feld">
            <input id="sc-ort" v-model="eingabe" type="text" autocomplete="off" placeholder="z. B. Hannover" aria-describedby="sc-hilfe" @input="offen = true">
            <button type="submit" class="pp__knopf">Prüfen</button>
          </div>
          <ul v-if="offen && treffer.length" class="sc__treffer" role="list">
            <li v-for="o in treffer" :key="o.slug">
              <button type="button" @click="waehle(o)">{{ o.name }}<small v-if="o.zusatz">{{ o.zusatz }}</small></button>
            </li>
          </ul>
          <p id="sc-hilfe" class="sc__hilfe" aria-live="polite">{{ hilfe }}</p>
        </form>
      </div>
    </section>

    <section v-if="ort" id="ergebnis" ref="ergebnisEl" class="pp__abschnitt" aria-live="polite">
      <div class="pp__breite">
        <p class="pp__eyebrow">Ergebnis</p>
        <h2>{{ ort.name }}</h2>

        <template v-if="stadt && spanne">
          <div class="sc__raster">
            <div class="sc__karte sc__karte--dunkel">
              <p class="sc__gruppe">{{ GRUPPEN[spanne.gruppe].titel }}</p>
              <p class="sc__punkte"><strong>{{ stadt.gerundet }}</strong> von 100 Punkten</p>
              <div class="sc__skala" role="img" :aria-label="`Score ${stadt.gerundet}, wahrscheinlicher Bereich ${spanne.von} bis ${spanne.bis}`">
                <span class="sc__spanne" :style="{ left: `${spanne.von}%`, width: `${spanne.bis - spanne.von}%` }" />
                <span class="sc__punkt" :style="{ left: `${stadt.gerundet}%` }" />
              </div>
              <div class="sc__enden"><span>0</span><span>100</span></div>
              <p>Der Wert liegt wahrscheinlich zwischen {{ spanne.von }} und {{ spanne.bis }} Punkten. {{ GRUPPEN[spanne.gruppe].satz }}</p>
            </div>
            <div class="sc__karte">
              <h3>Das spricht dafür</h3>
              <ul class="sc__liste sc__liste--plus">
                <li v-for="f in urteil.staerken" :key="f.id"><strong>{{ f.hoch }}:</strong> {{ satz(f) }}</li>
                <li v-if="!urteil.staerken.length">Bei keinem Faktor liegt {{ ort.name }} deutlich über den anderen Städten.</li>
              </ul>
              <h3>Das spricht dagegen</h3>
              <ul class="sc__liste sc__liste--minus">
                <li v-for="f in urteil.schwaechen" :key="f.id"><strong>{{ f.tief }}:</strong> {{ satz(f) }}</li>
                <li v-if="!urteil.schwaechen.length">Bei keinem Faktor liegt {{ ort.name }} deutlich unter den anderen Städten.</li>
              </ul>
              <p class="sc__median">Median heißt: Die eine Hälfte der 30 Städte liegt darüber, die andere darunter.</p>
            </div>
          </div>
          <h3 class="sc__unter">So setzt sich der Score zusammen</h3>
          <div class="sc__scroll">
            <table class="sc__tabelle">
              <thead><tr><th>Faktor</th><th>Gewicht</th><th>{{ ort.name }}</th><th>Median der 30 Städte</th><th>Punkte</th></tr></thead>
              <tbody>
                <tr v-for="f in FAKTOREN" :key="f.id">
                  <td><strong>{{ f.name }}</strong><small>{{ f.einheit }}</small></td>
                  <td>{{ f.gewicht }} %</td><td>{{ zahl(stadt[f.id], f.stellen) }}</td><td>{{ zahl(mitte[f.id], f.stellen) }}</td>
                  <td><span class="sc__balken"><i :style="{ width: `${stadt.teil[f.id]}%` }" /></span></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="pp__hinweis">
            Grundlage sind {{ zahl(stadt.suchen) }} Google-Suchen im Monat und {{ zahl(stadt.praxen) }} Praxen, die Faltenbehandlung oder Filler anbieten.
            <template v-if="eigene"> MY HEALTH &amp; BEAUTY betreibt in {{ ort.name }} selbst eine Praxis. Sie ist nicht mitgezählt.</template>
          </p>
        </template>

        <div v-else class="sc__karte sc__karte--hell">
          <h3>Für {{ ort.name }} gibt es keinen Score</h3>
          <p>
            Google-Suchen und Praxen haben wir nur für die 30 größten Städte gezählt.
            Ohne diese Zahlen wäre ein Score geraten. Die amtlichen Werte findest du weiter unten.
          </p>
          <p v-if="eigene">MY HEALTH &amp; BEAUTY betreibt in {{ ort.name }} selbst eine Praxis.</p>
        </div>

        <h3 class="sc__unter">Amtliche Zahlen für {{ ort.name }}</h3>
        <dl class="sc__werte">
          <div><dt>Einwohner</dt><dd>{{ zahl(ort.ew) }}</dd></div>
          <div><dt>Durchschnittsalter</dt><dd>{{ zahl(ort.alter, 1) }} Jahre</dd></div>
          <div><dt>25 bis 64 Jahre alt</dt><dd>{{ zahl(ort.alter2564, 1) }} %</dd></div>
          <div><dt>Verfügbares Einkommen je Einwohner und Jahr<template v-if="ort.einkommenGebiet !== ort.name"> ({{ ort.einkommenGebiet }})</template></dt><dd>{{ zahl(ort.einkommen) }} €</dd></div>
          <div><dt>Anteil der Arbeitslosen</dt><dd>{{ zahl(ort.arbeitslos, 1) }} %</dd></div>
        </dl>
        <p class="pp__hinweis">
          Stand {{ D.jahr }}. Einwohnerzahl, Durchschnittsalter und Arbeitslose dienen der Einordnung und sind keine eigenen Faktoren im Score.
          Der Anteil der Arbeitslosen bezieht sich auf Beschäftigte und Arbeitslose zusammen. Er ist deshalb nicht die amtliche Arbeitslosenquote und liegt meist etwas höher.
        </p>
      </div>
    </section>

    <section class="pp__abschnitt pp__abschnitt--hell">
      <div class="pp__breite">
        <p class="pp__eyebrow">Städtevergleich</p>
        <h2>Die 30 größten Städte auf einen Blick</h2>
        <p class="pp__text">Die Tabelle zeigt, wie viele Google-Suchen nach Faltenbehandlung und Lippen es im Monat gibt, wie viele Praxen wir gezählt haben und wie hoch das verfügbare Einkommen ist. Tippe auf eine Stadt, um das ganze Ergebnis zu sehen.</p>
        <div class="sc__scroll">
          <table class="sc__tabelle sc__tabelle--alle">
            <thead><tr><th scope="col">Stadt</th><th scope="col">Score</th><th scope="col">Bereich</th><th scope="col">Suchen im Monat</th><th scope="col">Praxen</th><th scope="col">Suchen je Praxis</th><th scope="col">Einkommen je Einwohner</th></tr></thead>
            <tbody v-for="g in rangliste" :key="g.titel">
              <tr><th colspan="7" scope="rowgroup" class="sc__zwischen">{{ g.titel }}</th></tr>
              <tr v-for="s in g.staedte" :key="s.stadt">
                <td><button type="button" class="sc__stadt" @click="waehle(s.ort)">{{ s.stadt }}</button></td>
                <td><strong>{{ s.gerundet }}</strong></td><td>{{ s.von }}–{{ s.bis }}</td><td>{{ zahl(s.suchen) }}</td><td>{{ s.praxen }}</td><td>{{ zahl(s.jePraxis) }}</td><td>{{ zahl(s.einkommen) }} €</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="pp__hinweis">Im Mittelfeld sind die Abstände zu klein für eine genaue Reihenfolge.</p>
      </div>
    </section>

    <section class="pp__abschnitt pp__abschnitt--puder">
      <div class="pp__breite pp__zwei">
        <div>
          <p class="pp__eyebrow">Mini-Marktanalyse</p>
          <h2>Alle Werte als PDF</h2>
        </div>
        <div class="pp__text">
          <p>Auch wenn wir mit anderen Annahmen rechnen, liegen diese {{ vorn.length }} Städte vorn: {{ aufzaehlung(vorn) }}.</p>
          <p>Im PDF findest du die Werte aller Städte, die Spannen und die Methode. Du brauchst dafür keine Anmeldung.</p>
          <a :href="PDF" class="pp__knopf" download @click="trackEvent('standortcheck_pdf', { event_category: 'engagement' })">Mini-Marktanalyse laden (PDF)</a>
        </div>
      </div>
    </section>

    <section class="pp__abschnitt">
      <div class="pp__breite pp__zwei">
        <div>
          <p class="pp__eyebrow">Methode</p>
          <h2>So rechnet der Check</h2>
        </div>
        <div class="pp__text">
          <p v-for="f in FAKTOREN" :key="f.id"><strong>{{ f.name }} ({{ f.gewicht }} %):</strong> {{ f.warum }}</p>
          <p>Für jeden Faktor gibt es 0 bis 100 Punkte: 0 Punkte für die drei schwächsten der 30 Städte, 100 Punkte für die drei stärksten. Aus den Punkten und den Gewichten ergibt sich der Score. Die Gewichte haben wir selbst festgelegt. Deshalb rechnen wir 2.000-mal mit anderen Annahmen und zeigen dir den Bereich, in dem die meisten Ergebnisse liegen.</p>
          <h3>Was der Check nicht kann</h3>
          <ul><li v-for="g in GRENZEN" :key="g">{{ g }}</li></ul>
          <h3>Quellen</h3>
          <ul class="sc__quellen"><li v-for="q in QUELLEN" :key="q.name">{{ q.name }}. <a :href="q.url" target="_blank" rel="noopener">Zur Quelle</a></li></ul>
        </div>
      </div>
    </section>

    <section class="pp__abschnitt pp__abschnitt--hell">
      <div class="pp__breite">
        <h2>Fragen und Antworten</h2>
        <div class="pp__fragen">
          <details v-for="f in FRAGEN" :key="f.frage">
            <summary>{{ f.frage }}</summary>
            <p>{{ f.antwort }}</p>
          </details>
        </div>
        <p class="pp__text">Mehr Zahlen zum Markt stehen in unserer Studie: <NuxtLink to="/studie/schoenheitsatlas" class="sc__link">Schönheitsatlas</NuxtLink>.</p>
      </div>
    </section>

    <section class="pp__abschnitt pp__abschnitt--dunkel">
      <div class="pp__breite pp__zwei">
        <div>
          <p class="pp__eyebrow">Der nächste Schritt</p>
          <h2>Du planst eine eigene Praxis?</h2>
        </div>
        <div class="pp__text">
          <p>Wir betreiben selbst 9 Standorte für ästhetische Medizin. Unsere Praxissoftware bringt Termine, Fragebogen, Einwilligung, Fotos, Chargen und Rechnung in einer App zusammen.</p>
          <div class="pp__knoepfe">
            <NuxtLink :to="SW_BASIS" class="pp__knopf pp__knopf--hell">Praxissoftware ansehen</NuxtLink>
            <NuxtLink to="/partnerpraxis/privatpraxis-eroeffnen" class="sc__link">Checkliste: Privatpraxis eröffnen</NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
/**
 * Standort-Check (E34, Werbemittel für die Praxissoftware). Freigegeben am
 * 17.12.2026, verlinkt von der Praxissoftware-Seite und vom Ratgeber „Privatpraxis eröffnen“.
 * Modell: shared/standortCheck.ts, Methode: docs/standort-check.md.
 * Keine Kontaktdaten, kein Formular an uns. Der Ort steht in der Adresse (?ort=), damit
 * man das Ergebnis teilen kann. Öffentliche Seite, daher keine Markennamen und
 * keine Wirkstoffe (§ 10 HWG).
 */
import R from "#shared/studie2026.json";
import D from "#shared/standortCheckDaten.json";
import { SW_BASIS, SW_SITE, SW_STANDORT_CHECK, swBreadcrumbSchema, swFaqSchema, swRobots } from "#shared/praxissoftware";
import {
  aufzaehlung, bewerte, FAKTOREN, faktorSatz, GRENZEN, GRUPPEN, QUELLEN, quantil, staerkenSchwaechen, sucheOrte, zahl, zeilen,
  type FaktorId, type Ort, type Spanne,
} from "#shared/standortCheck";

const PDF = "/standort-check/myhb-mini-marktanalyse-2026.pdf";
const orte = D.orte as Ort[];
const staedte = bewerte(zeilen(R, orte));
const vorn = (D.spannen as Spanne[]).filter((s) => s.gruppe === "vorn").map((s) => s.stadt).sort((a, b) => a.localeCompare(b, "de"));
const rangliste = (["vorn", "mitte", "hinten"] as const).map((g) => ({
  titel: GRUPPEN[g].titel,
  staedte: staedte
    .flatMap((s) => (D.spannen as Spanne[]).filter((x) => x.stadt === s.stadt && x.gruppe === g).map((x) => ({ ...s, von: x.von, bis: x.bis })))
    .sort((a, b) => b.gerundet - a.gerundet || a.stadt.localeCompare(b.stadt, "de")),
}));
const meistePraxen = [...staedte].sort((a, b) => b.praxen - a.praxen).slice(0, 3).map((s) => `${s.stadt} (${s.praxen})`);
const FRAGEN = [
  { frage: "Wo lohnt sich eine ästhetische Praxis?",
    antwort: `Im Vergleich der 30 größten deutschen Städte liegen ${aufzaehlung(vorn)} vorn. Verglichen haben wir Google-Suchen, Zahl der Praxen, Einkommen und Altersgruppe. Ob sich deine Praxis rechnet, hängt außerdem von Miete, Lage, Team und Preisen ab.` },
  { frage: "Wie mache ich eine Standortanalyse für eine Arztpraxis?",
    antwort: "Vergleiche zuerst die Städte: Wie groß ist die Nachfrage, wie viele Praxen gibt es schon und wie viel Geld haben die Menschen zur Verfügung? Prüfe danach die Lage in der Stadt: Miete, Erreichbarkeit, Sichtbarkeit und andere Praxen in der Nähe. Der Standort-Check hilft dir beim ersten Schritt. Den zweiten ersetzt er nicht." },
  { frage: "Wie viele ästhetische Praxen gibt es in den größten Städten?",
    antwort: `Die meisten haben wir in ${aufzaehlung(meistePraxen)} gezählt, Stand Dezember 2026. Mitgezählt sind Praxen, die Faltenbehandlung oder Filler anbieten. Die Liste ist nicht vollständig: Wir schätzen, dass darin 55 bis 85 % aller Praxen stehen.` },
  { frage: "Kann ich mir den Ort für meine Privatpraxis frei aussuchen?",
    antwort: "Ja. Eine Privatpraxis rechnet nicht mit den Krankenkassen ab, deshalb gilt für sie keine Bedarfsplanung. Du zeigst die Niederlassung bei deiner Landesärztekammer an." },
  { frage: "Warum gibt es für meinen Ort keinen Score?",
    antwort: "Google-Suchen und Praxen haben wir nur für die 30 größten Städte gezählt. Für alle anderen Orte ab 20.000 Einwohnern zeigen wir dir die amtlichen Zahlen zu Einwohnern, Alter, Einkommen und Arbeitslosen." },
];
const mitte = Object.fromEntries(FAKTOREN.map((f) => [f.id, quantil(staedte.map((s) => s[f.id]), 0.5)])) as Record<FaktorId, number>;

const route = useRoute();
const router = useRouter();
const { trackEvent } = useGoogleAnalytics();
const ergebnisEl = ref<HTMLElement | null>(null);
const ort = ref<Ort | undefined>();
const eingabe = ref("");
const offen = ref(false);
const gesucht = ref(false);

const treffer = computed(() => sucheOrte(orte, eingabe.value));
const stadt = computed(() => staedte.find((s) => s.ort.slug === ort.value?.slug));
const spanne = computed(() => (D.spannen as Spanne[]).find((s) => s.stadt === stadt.value?.stadt));
const urteil = computed(() => (stadt.value ? staerkenSchwaechen(stadt.value) : { staerken: [], schwaechen: [] }));
const eigene = computed(() => R.staedte.some((s) => s.stadt === ort.value?.name));
const hilfe = computed(() =>
  (gesucht.value || eingabe.value.trim().length > 3) && !treffer.value.length
    ? "Diesen Ort haben wir nicht gefunden. Der Check umfasst Orte ab 20.000 Einwohnern. Versuch es mit der nächsten größeren Stadt."
    : "Du findest hier Orte ab 20.000 Einwohnern. Eine Anmeldung brauchst du nicht.",
);
const satz = (f: (typeof FAKTOREN)[number]) =>
  `${faktorSatz(f, stadt.value![f.id], mitte[f.id])}.`;

// Erst im Browser lesen: Die Seite kommt aus dem ISR-Cache, der Server sieht ?ort= nicht.
// Sonst passen Server- und Browser-Fassung nicht zusammen (Hydration-Fehler).
onMounted(() => {
  const o = orte.find((x) => x.slug === String(route.query.ort ?? ""));
  if (!o) return;
  ort.value = o;
  eingabe.value = o.name;
});

async function waehle(o: Ort) {
  ort.value = o;
  eingabe.value = o.name;
  offen.value = false;
  gesucht.value = false;
  await router.replace({ query: { ...route.query, ort: o.slug } });
  trackEvent("standortcheck_ergebnis", { event_category: "engagement", mit_score: stadt.value ? "ja" : "nein" });
  await nextTick();
  ergebnisEl.value?.scrollIntoView({ behavior: "smooth", block: "start" });
}
function nimmErsten() {
  gesucht.value = true;
  if (treffer.value[0]) waehle(treffer.value[0]);
}

const TITEL = "Standortanalyse Arztpraxis: 30 Städte für Ästhetik | MYHB";
const BESCHREIBUNG = "Wo lohnt sich eine ästhetische Arztpraxis? Standortanalyse für 30 Städte mit Google-Suchen, Zahl der Praxen und Einkommen. Ohne Anmeldung, mit PDF.";
const URL_WWW = `${SW_SITE}${SW_STANDORT_CHECK}`;
// Auf go. (Ads) nie in den Index, wie die anderen Softwareseiten.
const { isAdsMode } = useSiteModeFlags();
const robots = swRobots(isAdsMode.value);
useHead({
  title: TITEL,
  // Ohne ?ort=, damit die Stadt-Links nicht als eigene Seiten zählen.
  link: [{ rel: "canonical", href: URL_WWW }],
  meta: [
    { name: "description", content: BESCHREIBUNG },
    { property: "og:title", content: TITEL },
    { property: "og:description", content: BESCHREIBUNG },
    { property: "og:url", content: URL_WWW },
    ...(robots ? [{ name: "robots", content: robots }] : []),
  ],
});
useSchemaOrg(computed(() => ({
  "@context": "https://schema.org",
  "@graph": [
  swFaqSchema(FRAGEN),
  swBreadcrumbSchema({ slug: "standort-check", kurz: "Standort-Check" }),
  {
    "@type": "Dataset",
    name: "Standortanalyse für ästhetische Arztpraxen 2026",
    description: "Die 30 größten deutschen Städte im Vergleich: Google-Suchen nach Faltenbehandlung und Lippen, Zahl der Praxen, verfügbares Einkommen und Anteil der 25- bis 64-Jährigen.",
    url: URL_WWW,
    creator: { "@type": "Organization", name: "MY HEALTH & BEAUTY", url: SW_SITE },
    spatialCoverage: staedte.map((s) => s.stadt).join(", "),
    isAccessibleForFree: true,
    distribution: [{ "@type": "DataDownload", encodingFormat: "application/pdf", contentUrl: `${SW_SITE}${PDF}` }],
  },
],
})));
</script>

<style src="~/assets/css/partner-seite.css"></style>
<style scoped>
.sc { --sc-akzent: #a8522f; --sc-dunkel: #1e1b2e; }
.sc__pfad { font-size: 14px; margin-bottom: 20px; }
.sc__pfad a { color: inherit; }
.sc__suche { position: relative; max-width: 620px; margin-top: 28px; }
.sc__suche label { display: block; font-weight: 700; margin-bottom: 8px; }
.sc__feld { display: flex; gap: 10px; }
.sc__feld input { flex: 1; min-width: 0; height: 54px; padding: 0 18px; font: inherit; font-size: 18px; border: 2px solid var(--sc-dunkel); border-radius: 14px; background: #fff; color: #111; }
.sc__hilfe { margin: 10px 0 0; font-size: 14px; color: var(--pp-leise, #666); }
.sc__treffer { list-style: none; margin: 8px 0 0; padding: 6px; background: #fff; border: 1px solid var(--pp-linie, #e8dcd4); border-radius: 14px; box-shadow: 0 12px 32px rgba(30, 27, 46, .12); }
.sc__treffer button { display: flex; justify-content: space-between; gap: 12px; width: 100%; min-height: 44px; align-items: center; padding: 8px 12px; border: 0; border-radius: 10px; background: none; font: inherit; text-align: left; cursor: pointer; color: #111; }
.sc__treffer button:hover, .sc__treffer button:focus-visible { background: #f1ebe4; }
.sc__treffer small { color: var(--pp-leise, #666); }
.sc__raster { display: grid; gap: 20px; }
.sc__karte { border: 1px solid var(--pp-linie, #e8dcd4); border-radius: 20px; padding: 24px; background: #fff; min-width: 0; }
.sc__karte h3 { margin: 0 0 10px; font-size: 19px; }
.sc__karte--hell { background: #f1ebe4; }
.sc__karte--dunkel { background: var(--sc-dunkel); color: #fff; border: 0; }
.sc__karte--dunkel p { color: #fff; }
.sc__gruppe { margin: 0; font-weight: 700; font-size: 20px; }
.sc__punkte { margin: 16px 0 20px; }
.sc__punkte strong { font-size: 72px; line-height: 1; letter-spacing: -2px; margin-right: 6px; }
.sc__skala { position: relative; height: 14px; border-radius: 99px; background: rgba(255, 255, 255, .18); }
.sc__spanne { position: absolute; top: 0; bottom: 0; border-radius: 99px; background: #e9c9b6; }
.sc__punkt { position: absolute; top: -5px; width: 24px; height: 24px; margin-left: -12px; border-radius: 50%; background: var(--sc-akzent); border: 3px solid #fff; }
.sc__enden { display: flex; justify-content: space-between; font-size: 13px; margin: 10px 0 14px; opacity: .8; }
.sc__liste { margin: 0 0 20px; padding: 0; list-style: none; display: grid; gap: 10px; line-height: 1.5; }
.sc__liste li { padding-left: 28px; position: relative; }
.sc__liste li::before { position: absolute; left: 4px; font-weight: 700; color: var(--sc-akzent); content: "+"; }
.sc__liste--minus li::before { content: "–"; }
.sc__median { margin: 0; font-size: 14px; color: var(--pp-leise, #666); }
.pp h3.sc__unter { margin: 36px 0 12px; }
.sc__scroll { overflow-x: auto; }
.sc__tabelle { width: 100%; min-width: 600px; border-collapse: collapse; font-size: 15px; }
.sc__tabelle th, .sc__tabelle td { padding: 12px; border-bottom: 1px solid rgba(0, 0, 0, .1); text-align: right; }
.sc__tabelle th:first-child, .sc__tabelle td:first-child { text-align: left; padding-left: 0; }
.sc__tabelle small { display: block; color: var(--pp-leise, #666); }
.sc__tabelle--alle { margin-top: 20px; }
.sc__tabelle .sc__zwischen { padding: 24px 0 8px; text-align: left; font-size: 17px; }
.sc__stadt { min-height: 32px; padding: 0; border: 0; background: none; font: inherit; font-weight: 700; color: inherit; text-align: left; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.sc__balken { display: inline-block; width: 120px; height: 10px; border-radius: 9px; background: #f1ebe4; overflow: hidden; vertical-align: middle; }
.sc__balken i { display: block; height: 100%; background: var(--sc-akzent); }
.sc__werte { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); margin: 0; }
.sc__werte div { display: flex; flex-direction: column; justify-content: space-between; gap: 8px; border-top: 4px solid var(--sc-akzent); padding-top: 12px; }
.sc__werte dt { font-size: 14px; line-height: 1.4; color: var(--pp-leise, #666); }
.sc__werte dd { margin: 0; font-size: 24px; font-weight: 700; }
.sc__quellen { font-size: 14px; overflow-wrap: anywhere; }
.sc__link { color: inherit; text-decoration: underline; align-self: center; }
@media (min-width: 820px) { .sc__raster { grid-template-columns: 5fr 7fr; } .sc__karte { padding: 32px; } }
@media (max-width: 480px) { .sc__feld { flex-direction: column; } .sc__feld .pp__knopf { width: 100%; } .sc__feld input { flex: none; width: 100%; } }
</style>
