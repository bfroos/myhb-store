<template>
  <div class="pp studie">
    <section class="pp__hero">
      <div class="pp__breite">
        <p class="pp__eyebrow">{{ R.reihe.untertitel }}</p>
        <h1>{{ R.titel }}</h1>
        <p class="pp__lead">
          Die Studie vergleicht die {{ R.glowIndex.length }} größten Städte Deutschlands: Wo wird am meisten nach
          Faltenbehandlung und Lippen gegoogelt, und wo gibt es die meisten Praxen? Dazu zeigen Termine von
          {{ R.kunden.toLocaleString("de-DE") }} Kunden unserer Praxen in neun Städten, wer sich wofür entscheidet.
        </p>
        <div class="pp__knoepfe">
          <a :href="R.pdf" class="pp__knopf" download @click="klick('pdf_hero')">Ausgabe 2026 als PDF</a>
          <a href="#zitieren" class="pp__knopf pp__knopf--rand">Für die Presse</a>
        </div>
        <ul class="studie__kpis" role="list">
          <li><strong>{{ R.glowIndex.length }}</strong><span>Städte im Vergleich</span></li>
          <li><strong>{{ suchenGesamt.toLocaleString("de-DE") }}</strong><span>Google-Suchen im Monat</span></li>
          <li><strong>{{ R.praxenBundesweit.toLocaleString("de-DE") }}</strong><span>Praxen bundesweit gezählt</span></li>
          <li><strong>{{ R.kunden.toLocaleString("de-DE") }}</strong><span>Kunden in neun Städten</span></li>
        </ul>
      </div>
    </section>

    <section class="pp__abschnitt">
      <div class="pp__breite">
        <p class="pp__eyebrow">Nachfrage und Angebot</p>
        <h2>Suchen und Praxen im Städtevergleich</h2>
        <div class="studie__raster">
          <StudieGrafik :d="G.glow" />
          <StudieGrafik :d="G.praxen" />
        </div>
        <div class="pp__text studie__erklaerung">
          <p>
            <strong>Suchen:</strong> {{ platz1.stadt }} liegt vorn. Auf 100.000 Einwohner kommen dort {{ platz1.wert }} Google-Suchen
            im Monat nach Faltenbehandlung und aufgespritzten Lippen. Auf Platz 2 folgt {{ platz2.stadt }} mit {{ platz2.wert }}.
          </p>
          <p>
            <strong>Praxen:</strong> Gemessen an der Einwohnerzahl hat {{ dichte1.stadt }} die meisten. Auf 100.000 Einwohner kommen dort
            {{ komma(dichte1.wert) }} Praxen, die Faltenbehandlung oder Filler anbieten. Auf Platz 2 folgt {{ dichte2.stadt }} mit {{ komma(dichte2.wert) }}.
          </p>
          <p>
            Kleine Abstände sagen wenig aus: Google zählt auch Suchen von Pendlern und Besuchern mit,
            und die Liste der Praxen ist nicht vollständig.
          </p>
        </div>
        <h3 class="studie__unter">Wo auf eine Praxis die meisten Suchen kommen</h3>
        <div class="studie__raster">
          <StudieGrafik :d="G.jePraxis" />
          <div class="pp__text">
            <p>
              Teilt man die Suchen durch die Zahl der Praxen, liegt {{ jePraxisOben[0]!.stadt }} vorn: Auf jede Praxis kommen
              {{ komma(jePraxisOben[0]!.wert) }} Google-Suchen im Monat. Es folgen {{ jePraxisOben[1]!.stadt }}
              ({{ komma(jePraxisOben[1]!.wert) }}) und {{ jePraxisOben[2]!.stadt }} ({{ komma(jePraxisOben[2]!.wert) }}).
            </p>
            <p>
              Am wenigsten Suchen je Praxis haben {{ jePraxisUnten[2]!.stadt }} ({{ komma(jePraxisUnten[2]!.wert) }}),
              {{ jePraxisUnten[1]!.stadt }} ({{ komma(jePraxisUnten[1]!.wert) }}) und {{ jePraxisUnten[0]!.stadt }}
              ({{ komma(jePraxisUnten[0]!.wert) }}). Im Schnitt aller {{ R.glowIndex.length }} Städte sind es {{ komma(jePraxisSchnitt) }}.
            </p>
            <p>
              Das ist ein Hinweis, kein Urteil über eine Stadt: Nicht alle Praxen sind erfasst, unsere eigenen zählen nicht mit,
              und in Städten mit wenigen Praxen verändert schon eine weitere das Ergebnis deutlich.
            </p>
            <p>
              Du planst eine eigene Praxis? In der
              <NuxtLink to="/praxissoftware-aesthetische-medizin/standort-check" class="studie__link">Standortanalyse für 30 Städte</NuxtLink>
              siehst du zusätzlich Einkommen und Altersgruppe.
            </p>
          </div>
        </div>
        <details class="studie__details">
          <summary>Alle Werte zu Suchen und Praxen</summary>
          <div class="studie__scroll">
            <table class="studie__tabelle">
              <thead><tr><th>Stadt</th><th>Einwohner</th><th>Suchen im Monat</th><th>je 100.000</th><th>Praxen</th><th>je 100.000</th><th>Suchen je Praxis</th></tr></thead>
              <tbody>
                <tr v-for="g in staedteWerte" :key="g.stadt">
                  <td>{{ g.stadt }}</td><td>{{ g.einwohner.toLocaleString("de-DE") }}</td>
                  <td>{{ g.suchen.toLocaleString("de-DE") }}</td><td>{{ g.wert }}</td>
                  <td>{{ g.praxen }}</td><td>{{ komma(g.dichte) }}</td><td>{{ komma(g.jePraxis) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </section>

    <section class="pp__abschnitt pp__abschnitt--hell">
      <div class="pp__breite">
        <p class="pp__eyebrow">Suchtrend</p>
        <h2>Wie sich das Interesse verändert</h2>
        <div class="studie__raster">
          <StudieGrafik :d="G.suchtrend" />
          <StudieGrafik :d="G.laender" />
        </div>
        <div class="pp__text studie__erklaerung">
          <p v-for="t in R.suchtrend.text" :key="t">{{ t }}</p>
        </div>
        <details class="studie__details">
          <summary>Alle Werte zum Suchtrend</summary>
          <div class="studie__scroll">
            <table class="studie__tabelle">
              <thead><tr><th>Jahr (Dezember bis November)</th><th>Faltenbehandlung</th><th>Lippen aufspritzen</th></tr></thead>
              <tbody>
                <tr v-for="j in R.suchtrend.jahre" :key="j.jahr">
                  <td>{{ j.jahr }}</td><td>{{ index(j.falten, R.suchtrend.jahre[0]!.falten) }}</td><td>{{ index(j.lippen, R.suchtrend.jahre[0]!.lippen) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="pp__hinweis">
            Anteil an allen Google-Suchen in Deutschland, 2022 = 100. Quelle: Google Trends, Abruf 17.12.2026.
            Die beiden Werte eines Jahres zeigen nicht, welcher Begriff häufiger gesucht wird.
          </p>
        </details>
      </div>
    </section>

    <section class="pp__abschnitt">
      <div class="pp__breite">
        <p class="pp__eyebrow">Markt</p>
        <h2>Wie sich der Markt entwickelt</h2>
        <div class="studie__raster">
          <StudieGrafik :d="G.markt" />
          <StudieGrafik :d="G.marktWelt" />
        </div>
        <div class="pp__text studie__erklaerung">
          <p v-for="t in R.markt.text" :key="t">{{ t }}</p>
        </div>
        <details class="studie__details" open>
          <summary>Markt im Überblick: Deutschland, Europa und die Welt</summary>
          <div class="studie__scroll">
            <table class="studie__tabelle studie__tabelle--text">
              <thead><tr><th>Was gezählt wird</th><th>Art der Zahl</th><th>Wert</th><th>Veränderung</th><th>Quelle</th></tr></thead>
              <tbody v-for="g in marktGruppen" :key="g.name">
                <tr class="studie__gruppe"><th colspan="5" scope="rowgroup">{{ g.name }}</th></tr>
                <tr v-for="z in g.zeilen" :key="z.thema">
                  <td>{{ z.thema }}</td><td>{{ z.art }}</td><td>{{ z.wert }}</td><td>{{ z.veraenderung }}</td><td>({{ z.quelle }})</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="pp__hinweis">{{ R.markt.widersprueche }}</p>
        </details>
        <h3 class="studie__unter">Quellen</h3>
        <ol class="studie__quellen">
          <li v-for="q in R.markt.quellen" :key="q.url">
            {{ q.name }}. <a class="studie__link" :href="q.url" target="_blank" rel="noopener">{{ q.url.replace(/^https:\/\//, "") }}</a>
          </li>
        </ol>
      </div>
    </section>

    <section class="pp__abschnitt pp__abschnitt--hell">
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

    <section id="downloads" class="pp__abschnitt">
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

    <section class="pp__abschnitt pp__abschnitt--hell">
      <div class="pp__breite">
        <p class="pp__eyebrow">Ausgabe {{ R.stand }}</p>
        <h2>Die wichtigsten Ergebnisse 2026</h2>
        <ul class="pp__karten pp__karten--drei studie__ergebnisse" role="list">
          <li v-for="e in R.ergebnisse" :key="e.titel" class="pp__karte">
            <span class="studie__zahl">{{ e.zahl }}</span>
            <h3>{{ e.titel }}</h3>
            <p>{{ e.text }}</p>
          </li>
        </ul>
      </div>
    </section>

    <section class="pp__abschnitt">
      <div class="pp__breite">
        <p class="pp__eyebrow">Die Städte</p>
        <h2>Männeranteil und Alter je Stadt</h2>
        <div class="studie__raster">
          <StudieGrafik :d="G.maenner" />
          <StudieGrafik :d="G.alter" />
        </div>
        <details class="studie__details">
          <summary>Tabelle 1: Kunden je Stadt</summary>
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
        </details>
      </div>
    </section>

    <section class="pp__abschnitt pp__abschnitt--hell">
      <div class="pp__breite">
        <p class="pp__eyebrow">Frauen und Männer</p>
        <h2>Frauen und Männer im Vergleich</h2>
        <div class="studie__raster">
          <StudieGrafik :d="G.fm" />
          <StudieGrafik :d="G.alterBeh" />
        </div>
        <details class="studie__details">
          <summary>Tabelle 2: Frauen und Männer im Vergleich</summary>
          <div class="studie__scroll">
            <table class="studie__tabelle">
              <thead><tr><th>Merkmal</th><th>Frauen</th><th>Männer</th></tr></thead>
              <tbody>
                <tr v-for="g in R.geschlecht" :key="g.merkmal"><td>{{ g.merkmal }}</td><td>{{ g.frauen }}</td><td>{{ g.maenner }}</td></tr>
              </tbody>
            </table>
          </div>
        </details>
        <details class="studie__details">
          <summary>Tabelle 3: Frauen (F) und Männer (M) je Stadt</summary>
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
        </details>
      </div>
    </section>

    <section class="pp__abschnitt">
      <div class="pp__breite">
        <p class="pp__eyebrow">Behandlungen</p>
        <h2>Was behandelt wird</h2>
        <div class="studie__raster">
          <StudieGrafik :d="G.behandlungen" class="studie__hoch">
            Anteil an {{ R.behandlungen.termine.toLocaleString("de-DE") }} abgeschlossenen Terminen. Ein Termin kann mehrere Behandlungen enthalten.
          </StudieGrafik>
          <div class="studie__spalte">
            <StudieGrafik :d="G.zonen">
              Anteil an {{ R.zonen.termine.toLocaleString("de-DE") }} Terminen mit dokumentierten Zonen. Häufigste Kombinationen:
              {{ R.zonen.kombis.map((k) => `${k.name} (${k.anteil})`).join(", ") }}.
            </StudieGrafik>
            <StudieGrafik :d="G.hyaluron">
              Aus dem verwendeten Präparat abgeleitet, daher eine Näherung.
            </StudieGrafik>
          </div>
        </div>
        <details class="studie__details">
          <summary>Tabelle 4: Die häufigsten Behandlungen</summary>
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
        </details>
        <details class="studie__details">
          <summary>Tabelle 5: Behandelte Zonen und Hyaluron-Bereiche</summary>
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
          <div class="studie__scroll">
            <table class="studie__tabelle">
              <thead><tr><th>Bereich</th><th>Anteil der Hyaluron-Behandlungen</th></tr></thead>
              <tbody>
                <tr v-for="h in R.hyaluronOrte" :key="h.ort"><td>{{ h.ort }}</td><td>{{ h.anteil }}</td></tr>
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </section>

    <section class="pp__abschnitt pp__abschnitt--hell">
      <div class="pp__breite">
        <p class="pp__eyebrow">Einordnung</p>
        <h2>Im Vergleich mit anderen Erhebungen</h2>
        <div class="studie__raster">
          <StudieGrafik :d="G.vergleich" />
          <div class="pp__text">
            <p>{{ R.einordnung.text }}</p>
          </div>
        </div>
        <details class="studie__details" open>
          <summary>Tabelle 6: Im Vergleich mit anderen Erhebungen</summary>
          <div class="studie__scroll">
            <table class="studie__tabelle studie__tabelle--text">
              <thead><tr><th>Thema</th><th>Andere Erhebungen</th><th>{{ R.reihe.name }}</th></tr></thead>
              <tbody>
                <tr v-for="z in R.einordnung.zeilen" :key="z.thema"><td>{{ z.thema }}</td><td>{{ z.andere }}</td><td>{{ z.wir }}</td></tr>
              </tbody>
            </table>
          </div>
        </details>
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
 * Studienreihe (bfroos/myhb-store#389), Name nur in der JSON (titel, reihe.name). Aufbau wie die Fachkraft-2030-Seite
 * von jobvalley: feste Adresse für die ganze Reihe, Downloads je Jahr, damit sich
 * Links aller Ausgaben auf einer Seite sammeln. Studienseite: Quelle zum Zitieren
 * für die Pressemails und Ziel für Backlinks. Zahlen fest im Code
 * (shared/studie2026.json), dieselbe Datei baut das PDF
 * (scripts/studie-pdf.mjs). Nur Deutsch (nuxt.config i18n.pages).
 * Wortwahl: „Faltenbehandlung“ statt Markenname, die eigene Website ist Werbung (§ 10 HWG).
 */
import R from "#shared/studie2026.json";
import { alleDiagramme } from "#shared/studieDiagramme";

const SITE = "https://www.myhealthandbeauty.com";
const url = `${SITE}${R.pfad}`;
const de = (x: number) => String(x).replace(".", ",");
const G = alleDiagramme(R);
const platz1 = R.glowIndex[0]!;
const platz2 = R.glowIndex[1]!;
const dichte1 = R.praxisdichte[0]!;
const dichte2 = R.praxisdichte[1]!;
const komma = (x: number) => x.toFixed(1).replace(".", ",");
const staedteWerte = R.glowIndex.map((g) => {
  const p = R.praxisdichte.find((x) => x.stadt === g.stadt)!;
  const j = R.suchenJePraxis.find((x) => x.stadt === g.stadt)!;
  return { ...g, praxen: p.praxen, dichte: p.wert, jePraxis: j.wert };
});
const jePraxisOben = R.suchenJePraxis.slice(0, 3);
const jePraxisUnten = R.suchenJePraxis.slice(-3).reverse();
const index = (wert: number, start: number) => Math.round((wert / start) * 100);
const marktGruppen = [
  { name: "Ästhetische Medizin", zeilen: R.markt.zeilen.filter((z) => z.gruppe === "Ästhetische Medizin") },
  { name: "Zum Vergleich: Kosmetik und Körperpflege, keine Medizin", zeilen: R.markt.zeilen.filter((z) => z.gruppe === "Kosmetik") },
];
const suchenGesamt = R.glowIndex.reduce((a, g) => a + g.suchen, 0);
const jePraxisSchnitt = suchenGesamt / R.praxisdichte.reduce((a, p) => a + p.praxen, 0);
const { trackEvent } = useGoogleAnalytics();
const { isAdsMode } = useSiteModeFlags();
const kopiert = ref(false);

const TITEL = `${R.titel}: Google-Suchen, Praxen und Behandlungen`;
const BESCHREIBUNG =
`Wo wird am meisten nach Faltenbehandlung gegoogelt, wo gibt es die meisten Praxen? ${R.glowIndex.length} Städte im Vergleich, dazu Termine von ${R.kunden.toLocaleString("de-DE")} Kunden. Mit PDF.`;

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
    temporalCoverage: "2019/2026-12",
    spatialCoverage: [...new Set([...R.glowIndex, ...R.staedte].map((s) => s.stadt))].join(", "),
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
.studie__erklaerung { max-width: 46rem; margin-top: 1.5rem; }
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
.studie__tabelle .studie__gruppe th { padding-top: 22px; text-align: left; color: var(--st-akzent); }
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

/* Diagramme im Stil des Investoren-Decks (Rost #A8522F, Puder, Aubergine) */
.studie { --st-akzent: #a8522f; --st-dunkel: #1e1b2e; }
.studie__kpis {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 28px 24px;
}
.studie__kpis li { border-top: 4px solid var(--st-akzent); padding-top: 16px; display: grid; gap: 6px; }
.studie__kpis strong { font-size: clamp(32px, 4.4vw, 52px); line-height: 1; letter-spacing: -1px; color: var(--st-dunkel); }
.studie__kpis span { font-size: 14px; line-height: 1.4; color: var(--pp-leise); }
.studie__ergebnisse .pp__karte { border-top: 4px solid var(--st-akzent); border-radius: 0 0 20px 20px; }
.studie .studie__zahl { color: var(--st-akzent); font-size: 40px; letter-spacing: -1px; }
.studie__raster { display: grid; gap: 20px; grid-template-columns: minmax(0, 1fr); align-items: stretch; margin-top: 8px; }
.studie__spalte { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.studie__spalte > .studie__grafik { flex: 1 0 auto; }
.studie__grafik {
  margin: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid var(--pp-linie);
  border-radius: 20px;
  padding: 24px 20px 20px;
}
.pp h3.studie__gtitel { margin: 0 0 4px; font-size: 19px; }
.studie__gunter { margin: 0 0 18px; font-size: 14px; color: var(--pp-leise); }
.studie__svg svg { display: block; width: 100%; height: auto; overflow: visible; }
.studie__svg text { font-family: inherit; }
.studie__gnote { margin: auto 0 0; padding-top: 16px; font-size: 14px; line-height: 1.5; color: var(--pp-leise); }
.studie__raster > .pp__text { align-self: center; }
.studie__details { margin-top: 20px; border-top: 1px solid var(--pp-linie); }
.studie__details + .studie__details { margin-top: 0; }
.studie__details:last-of-type { border-bottom: 1px solid var(--pp-linie); }
.studie__details summary {
  cursor: pointer;
  list-style: none;
  position: relative;
  padding: 18px 36px 18px 0;
  font-weight: 700;
  font-size: 16px;
}
.studie__details summary::-webkit-details-marker { display: none; }
.studie__details summary::after { content: "+"; position: absolute; right: 4px; top: 14px; font-size: 22px; font-weight: 400; }
.studie__details[open] summary::after { content: "–"; }
.studie__details > .studie__scroll { margin-bottom: 16px; }
.studie__details > .pp__hinweis { margin: 0 0 20px; }
@media (min-width: 760px) {
  .studie__kpis { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .studie__raster { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
  .studie__grafik { padding: 28px 28px 24px; }
}
</style>
