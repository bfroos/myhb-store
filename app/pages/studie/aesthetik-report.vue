<template>
  <div class="pp studie">
    <section class="pp__hero">
      <div class="pp__breite">
        <p class="pp__eyebrow">Studienreihe</p>
        <h1>{{ R.reihe.name }}</h1>
        <p class="pp__lead">
          {{ R.reihe.untertitel }}. Wer lässt sich in welcher Stadt behandeln? Frauen und Männer, Alter und
          Behandlungen, ausgewertet aus echten Terminen. Neu: die Ausgabe {{ R.stand }} mit
          {{ R.kunden.toLocaleString("de-DE") }} Kunden in neun Städten.
        </p>
        <div class="pp__knoepfe">
          <a :href="R.pdf" class="pp__knopf" download @click="klick('pdf_hero')">Ausgabe 2026 als PDF</a>
          <a href="#zitieren" class="pp__knopf pp__knopf--rand">Für die Presse</a>
        </div>
        <ul class="pp__fakten" role="list">
          <li><strong>{{ R.kunden.toLocaleString("de-DE") }}</strong><span>Kunden ausgewertet</span></li>
          <li><strong>{{ R.staedte.length }}</strong><span>Städte</span></li>
          <li><strong>{{ de(R.gesamt.maenner) }} %</strong><span>Männer insgesamt</span></li>
          <li><strong>{{ R.gesamt.median }}</strong><span>Jahre beim ersten Termin (Median)</span></li>
        </ul>
      </div>
    </section>

    <section class="pp__abschnitt">
      <div class="pp__breite pp__zwei">
        <div>
          <p class="pp__eyebrow">Über die Studie</p>
          <h2>Was ist der {{ R.reihe.name }}?</h2>
        </div>
        <div class="pp__text">
          <p v-for="t in R.reihe.was" :key="t">{{ t }}</p>
        </div>
      </div>
    </section>

    <section id="downloads" class="pp__abschnitt pp__abschnitt--hell">
      <div class="pp__breite">
        <p class="pp__eyebrow">Downloads</p>
        <h2>Alle Ausgaben</h2>
        <div v-for="a in R.reihe.ausgaben" :key="a.jahr" class="studie__jahr">
          <h3>{{ a.jahr }}</h3>
          <ul class="studie__downloads" role="list">
            <li v-for="e in a.eintraege" :key="e.pdf">
              <span>{{ e.titel }}</span>
              <a :href="e.pdf" download class="studie__link" @click="klick('pdf_liste')">Download (PDF)</a>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="pp__abschnitt">
      <div class="pp__breite">
        <p class="pp__eyebrow">Ausgabe {{ R.stand }}</p>
        <h2>Die wichtigsten Ergebnisse 2026</h2>
        <ul class="pp__karten" role="list">
          <li v-for="e in R.ergebnisse" :key="e.titel" class="pp__karte">
            <span class="studie__zahl">{{ e.zahl }}</span>
            <h3>{{ e.titel }}</h3>
            <p>{{ e.text }}</p>
          </li>
        </ul>
      </div>
    </section>

    <section class="pp__abschnitt pp__abschnitt--hell">
      <div class="pp__breite">
        <p class="pp__eyebrow">Tabelle 1</p>
        <h2>Kunden je Stadt</h2>
        <div class="studie__scroll">
          <table class="studie__tabelle">
            <thead>
              <tr><th>Stadt</th><th>Kunden</th><th>Männer</th><th>Alter (Median)</th><th>unter 30</th><th>ab 50</th></tr>
            </thead>
            <tbody>
              <tr v-for="s in R.staedte" :key="s.stadt">
                <td>{{ s.stadt }}</td><td>{{ s.kunden.toLocaleString("de-DE") }}</td><td>{{ de(s.maenner) }} %</td>
                <td>{{ de(s.median) }}</td><td>{{ s.unter30 }} %</td><td>{{ s.ab50 }} %</td>
              </tr>
              <tr class="studie__summe">
                <td>Alle</td><td>{{ R.kunden.toLocaleString("de-DE") }}</td><td>{{ de(R.gesamt.maenner) }} %</td>
                <td>{{ R.gesamt.median }}</td><td>{{ R.gesamt.unter30 }} %</td><td>{{ R.gesamt.ab50 }} %</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="pp__abschnitt">
      <div class="pp__breite">
        <p class="pp__eyebrow">Tabelle 2</p>
        <h2>Frauen und Männer im Vergleich</h2>
        <div class="studie__scroll">
          <table class="studie__tabelle">
            <thead><tr><th>Merkmal</th><th>Frauen</th><th>Männer</th></tr></thead>
            <tbody>
              <tr v-for="g in R.geschlecht" :key="g.merkmal"><td>{{ g.merkmal }}</td><td>{{ g.frauen }}</td><td>{{ g.maenner }}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="pp__abschnitt pp__abschnitt--hell">
      <div class="pp__breite">
        <p class="pp__eyebrow">Tabelle 3</p>
        <h2>Frauen (F) und Männer (M) je Stadt</h2>
        <div class="studie__scroll">
          <table class="studie__tabelle">
            <thead>
              <tr><th>Stadt</th><th>Faltenbeh. F</th><th>M</th><th>Hyaluron F</th><th>M</th><th>Alter Faltenbeh. F</th><th>M</th></tr>
            </thead>
            <tbody>
              <tr v-for="s in R.stadtGeschlecht" :key="s.stadt">
                <td>{{ s.stadt }}</td>
                <td>{{ s.faltenF }} %</td><td>{{ s.faltenM }} %{{ s.klein ? "*" : "" }}</td>
                <td>{{ s.hyaF }} %</td><td>{{ s.hyaM }} %{{ s.klein ? "*" : "" }}</td>
                <td>{{ de(s.alterF) }}</td><td>{{ de(s.alterM) }}{{ s.klein ? "*" : "" }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="pp__hinweis">
          Anteile = Anteil an allen Terminen der Gruppe. * weniger als 40 Männer mit Termin in dieser Stadt, Wert schwankt stark.
        </p>
      </div>
    </section>

    <section class="pp__abschnitt">
      <div class="pp__breite">
        <p class="pp__eyebrow">Tabelle 4</p>
        <h2>Die häufigsten Behandlungen</h2>
        <div class="studie__scroll">
          <table class="studie__tabelle">
            <thead><tr><th>Behandlung</th><th>alle</th><th>Frauen</th><th>Männer</th></tr></thead>
            <tbody>
              <tr v-for="b in R.behandlungen.zeilen" :key="b.name"><td>{{ b.name }}</td><td>{{ b.alle }}</td><td>{{ b.frauen }}</td><td>{{ b.maenner }}</td></tr>
            </tbody>
          </table>
        </div>
        <p class="pp__hinweis">
          Anteil an {{ R.behandlungen.termine.toLocaleString("de-DE") }} abgeschlossenen Terminen. Ein Termin kann mehrere Behandlungen enthalten.
        </p>
      </div>
    </section>

    <section class="pp__abschnitt pp__abschnitt--hell">
      <div class="pp__breite">
        <p class="pp__eyebrow">Tabelle 5</p>
        <h2>Welche Zonen behandelt werden</h2>
        <div class="studie__scroll">
          <table class="studie__tabelle">
            <thead><tr><th>Zone (Faltenbehandlung mit Muskelrelaxans)</th><th>alle</th><th>Frauen</th><th>Männer</th></tr></thead>
            <tbody>
              <tr v-for="z in R.zonen.zeilen" :key="z.name"><td>{{ z.name }}</td><td>{{ z.alle }}</td><td>{{ z.frauen }}</td><td>{{ z.maenner }}</td></tr>
            </tbody>
          </table>
        </div>
        <p class="pp__hinweis">
          Anteil an {{ R.zonen.termine.toLocaleString("de-DE") }} Terminen mit dokumentierten Zonen. Häufigste Kombinationen:
          {{ R.zonen.kombis.map((k) => `${k.name} (${k.anteil})`).join(", ") }}.
        </p>
        <h3 class="studie__unter">Wo Hyaluron gespritzt wird</h3>
        <div class="studie__scroll">
          <table class="studie__tabelle">
            <thead><tr><th>Bereich</th><th>Anteil der Hyaluron-Behandlungen</th></tr></thead>
            <tbody>
              <tr v-for="h in R.hyaluronOrte" :key="h.ort"><td>{{ h.ort }}</td><td>{{ h.anteil }}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="pp__abschnitt">
      <div class="pp__breite">
        <p class="pp__eyebrow">Tabelle 6</p>
        <h2>Im Vergleich mit anderen Erhebungen</h2>
        <p class="studie__einleitung">{{ R.einordnung.text }}</p>
        <div class="studie__scroll">
          <table class="studie__tabelle studie__tabelle--text">
            <thead><tr><th>Thema</th><th>Andere Erhebungen</th><th>{{ R.reihe.name }}</th></tr></thead>
            <tbody>
              <tr v-for="z in R.einordnung.zeilen" :key="z.thema"><td>{{ z.thema }}</td><td>{{ z.andere }}</td><td>{{ z.wir }}</td></tr>
            </tbody>
          </table>
        </div>
        <h3 class="studie__unter">Quellen</h3>
        <ol class="studie__quellen">
          <li v-for="q in R.einordnung.quellen" :key="q.url">
            {{ q.name }}. <a class="studie__link" :href="q.url" target="_blank" rel="noopener">{{ q.url.replace(/^https:\/\//, "") }}</a>
          </li>
        </ol>
      </div>
    </section>

    <section class="pp__abschnitt pp__abschnitt--puder">
      <div class="pp__breite pp__zwei">
        <div>
          <p class="pp__eyebrow">Hintergrund</p>
          <h2>Warum es den {{ R.reihe.name }} gibt</h2>
        </div>
        <div class="pp__text">
          <p v-for="t in R.reihe.hintergrund" :key="t">{{ t }}</p>
        </div>
      </div>
    </section>

    <section class="pp__abschnitt">
      <div class="pp__breite pp__zwei">
        <div>
          <p class="pp__eyebrow">Methode</p>
          <h2>So haben wir gezählt</h2>
        </div>
        <div class="pp__text">
          <p v-for="m in R.methode" :key="m">{{ m }}</p>
        </div>
      </div>
    </section>

    <section id="zitieren" class="pp__abschnitt pp__abschnitt--dunkel">
      <div class="pp__breite pp__zwei">
        <div>
          <p class="pp__eyebrow">Für Redaktionen</p>
          <h2>Zahlen verwenden und zitieren</h2>
          <p class="pp__text">
            Alle Zahlen und Tabellen dürfen mit Quellenangabe frei verwendet werden. Wir freuen uns über
            einen Link auf diese Seite.
          </p>
        </div>
        <div>
          <p class="studie__zitat">{{ R.zitat }}, {{ url }}</p>
          <div class="pp__knoepfe">
            <button type="button" class="pp__knopf pp__knopf--hell" @click="kopieren">{{ kopiert ? "Kopiert" : "Quellenangabe kopieren" }}</button>
            <a :href="R.pdf" class="pp__knopf pp__knopf--hell" download @click="klick('pdf_presse')">PDF laden</a>
          </div>
          <p class="pp__text">
            Rückfragen, weitere Auswertungen oder ein Gespräch mit einem unserer Ärzte:
            <a :href="`mailto:${R.kontakt.mail}`" class="studie__link">{{ R.kontakt.mail }}</a>
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
/**
 * Studienreihe Ästhetik-Report (bfroos/myhb-store#389), Aufbau wie die Fachkraft-2030-Seite
 * von jobvalley: feste Adresse für die ganze Reihe, Downloads je Jahr, damit sich
 * Links aller Ausgaben auf einer Seite sammeln. Studienseite: Quelle zum Zitieren
 * für die Pressemails und Ziel für Backlinks. Zahlen fest im Code
 * (shared/aesthetikReport2026.json), dieselbe Datei baut das PDF
 * (scripts/studie-pdf.mjs). Nur Deutsch (nuxt.config i18n.pages).
 * Wortwahl: „Faltenbehandlung“ statt Markenname, die eigene Website ist Werbung (§ 10 HWG).
 */
import R from "#shared/aesthetikReport2026.json";

const SITE = "https://www.myhealthandbeauty.com";
const url = `${SITE}${R.pfad}`;
const de = (x: number) => String(x).replace(".", ",");
const { trackEvent } = useGoogleAnalytics();
const { isAdsMode } = useSiteModeFlags();
const kopiert = ref(false);

const TITEL = `${R.reihe.name}: Studie zu Frauen, Männern und Alter in der ästhetischen Medizin`;
const BESCHREIBUNG =
  "Studienreihe zur ästhetischen Medizin: anonyme Auswertung von 6.765 Kunden in neun Städten. Männeranteil, Alter und Behandlungen von Frauen und Männern, mit PDF zum Download.";

useHead({
  title: TITEL,
  link: [{ rel: "canonical", href: url }],
  meta: [
    { name: "description", content: BESCHREIBUNG },
    { property: "og:title", content: TITEL },
    { property: "og:description", content: BESCHREIBUNG },
    { property: "og:url", content: url },
    { property: "og:type", content: "article" },
    ...(isAdsMode.value ? [{ name: "robots", content: "noindex, nofollow" }] : []),
  ],
});
useSchemaOrg(
  computed(() => ({
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: R.reihe.name,
    description: BESCHREIBUNG,
    url,
    creator: { "@type": "Organization", name: "MY HEALTH & BEAUTY", url: SITE },
    temporalCoverage: "2026-01/2026-12",
    spatialCoverage: R.staedte.map((s) => s.stadt).join(", "),
    isAccessibleForFree: true,
    distribution: [{ "@type": "DataDownload", encodingFormat: "application/pdf", contentUrl: `${SITE}${R.pdf}` }],
  })),
);

function klick(wo: string) {
  trackEvent("studie_pdf_download", { event_category: "engagement", position: wo });
}

async function kopieren() {
  try {
    await navigator.clipboard.writeText(`${R.zitat}, ${url}`);
    kopiert.value = true;
    trackEvent("studie_quelle_kopiert", { event_category: "engagement" });
  } catch (e) {
    console.warn("Kopieren nicht möglich", e);
  }
}
</script>

<style src="~/assets/css/partner-seite.css"></style>
<style>
.studie__zahl { display: block; font-size: 32px; font-weight: 700; line-height: 1.1; margin-bottom: 8px; }
.studie__scroll { overflow-x: auto; }
.studie__tabelle { width: 100%; border-collapse: collapse; font-size: 15px; min-width: 520px; }
.studie__tabelle th, .studie__tabelle td { padding: 10px 12px; border-bottom: 1px solid rgba(0, 0, 0, .1); text-align: right; }
.studie__tabelle th:first-child, .studie__tabelle td:first-child { text-align: left; }
.studie__tabelle thead th { font-weight: 600; }
.studie__summe td { font-weight: 700; }
.studie__zitat { font-size: 18px; font-weight: 600; padding: 16px 20px; border-radius: 12px; background: rgba(255, 255, 255, .1); margin: 0 0 16px; }
.studie__jahr h3 { margin: 24px 0 8px; }
.studie__downloads { list-style: none; padding: 0; margin: 0; }
.studie__downloads li { display: flex; flex-wrap: wrap; gap: 4px 16px; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid rgba(0, 0, 0, .1); }
.studie__link { color: inherit; text-decoration: underline; overflow-wrap: anywhere; }
.studie__zitat { overflow-wrap: anywhere; }
.studie .pp__zwei > * { min-width: 0; }
.studie__einleitung {
  max-width: 46rem;
  margin: 0 0 1.5rem;
}
.studie__tabelle--text td {
  text-align: left;
  vertical-align: top;
  white-space: normal;
  min-width: 12rem;
}
.studie__tabelle--text td:first-child {
  min-width: 8rem;
  font-weight: 600;
}
.studie__tabelle--text th {
  text-align: left;
}
.studie__quellen {
  font-size: 0.9rem;
  padding-left: 1.2rem;
}
.studie__quellen li {
  margin-bottom: 0.5rem;
  overflow-wrap: anywhere;
}
.pp h3.studie__unter {
  margin-top: 2rem;
}
</style>
