<template>
  <div class="pp sws">
    <section class="pp__abschnitt sws__kopf">
      <div class="pp__breite">
        <nav class="sws__pfad" aria-label="Breadcrumb">
          <NuxtLink :to="SW_BASIS">Praxissoftware</NuxtLink>
          <template v-if="seite.slug">
            <span aria-hidden="true"> › </span>
            <span>{{ seite.kurz }}</span>
          </template>
        </nav>
        <p class="pp__eyebrow">{{ seite.eyebrow }}</p>
        <h1>{{ seite.h1 }}</h1>
        <p class="pp__lead">{{ seite.einleitung }}</p>
        <div class="pp__knoepfe">
          <a href="#anfrage" class="pp__knopf" @click="klick('demo_anfragen', 'kopf')">Demo anfragen</a>
          <a v-if="SW_DEMO_URL" :href="SW_DEMO_URL" class="pp__knopf pp__knopf--rand" target="_blank" rel="noopener" @click="klick('demo_ansehen', 'kopf')">Demo ansehen</a>
          <NuxtLink v-if="seite.slug !== 'preise'" :to="swPfad('preise')" class="pp__knopf pp__knopf--rand">Preise ansehen</NuxtLink>
        </div>

        <aside class="sws__steckbrief" aria-labelledby="sws-steckbrief">
          <h2 id="sws-steckbrief">Steckbrief: MYHB Praxissoftware</h2>
          <ul>
            <li v-for="f in fakten" :key="f">{{ f }}</li>
          </ul>
          <p class="sws__stand">Stand: {{ SW_STAND }}. Alle Preise netto, zzgl. 19 % USt.</p>
        </aside>
      </div>
    </section>

    <section v-if="mitRechner" id="rechner" class="pp__abschnitt pp__abschnitt--puder">
      <div class="pp__breite sws__rechnerRaster">
        <div>
          <p class="pp__eyebrow">Preise je Nutzer</p>
          <h2>Basis {{ PREIS.basis }}, Pro {{ PREIS.pro }} je Nutzer und Monat im Jahresabo</h2>
          <p class="pp__text">
            Netto, mindestens {{ PREIS.mindest }} je Praxis und Monat. {{ PREIS.einrichtung.charAt(0).toUpperCase() + PREIS.einrichtung.slice(1) }}.
            Monatlich kündbar: Basis {{ PREIS.basisMonatlich }}, Pro {{ PREIS.proMonatlich }}.
          </p>
          <NuxtLink v-if="seite.slug !== 'preise'" :to="swPfad('preise')" class="pp__mehr">Alle Preise und Rechenbeispiele →</NuxtLink>
        </div>
        <PraxissoftwareRechner />
      </div>
    </section>

    <section v-for="(ab, i) in seite.abschnitte" :key="ab.titel" class="pp__abschnitt sws__abschnitt" :class="{ 'pp__abschnitt--hell': i % 2 === 0 }">
      <div class="pp__breite sws__inhalt">
        <h2>{{ ab.titel }}</h2>
        <div v-if="ab.tabelle" class="sws__tabelle">
          <table>
            <thead>
              <tr><th v-for="(z, j) in ab.tabelle[0]" :key="j" scope="col">{{ z }}</th></tr>
            </thead>
            <tbody>
              <tr v-for="(zeile, k) in ab.tabelle.slice(1)" :key="k">
                <td v-for="(z, j) in zeile" :key="j">{{ z }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-for="(p, j) in ab.absaetze ?? []" :key="j" class="pp__text">{{ p }}</p>
        <ul v-if="ab.liste" class="pp__haekchen sws__liste" role="list">
          <li v-for="l in ab.liste" :key="l">{{ l }}</li>
        </ul>
      </div>
    </section>

    <section v-if="seite.bildschirme?.length" class="pp__abschnitt pp__abschnitt--dunkel">
      <div class="pp__breite">
        <p class="pp__eyebrow">So sieht es aus</p>
        <h2>Die Software im neuen Design</h2>
        <p class="pp__text sws__hell">Alle Bilder stammen aus unserer Demo-Praxis mit erfundenen Daten.</p>
        <ul class="sws__bilder" role="list">
          <li v-for="b in bilder" :key="b.id" class="sws__bildKarte">
            <img v-if="b.bild" :src="b.bild" :alt="b.alt" loading="lazy" width="1280" height="800">
            <div v-else class="sws__platzhalter" role="img" :aria-label="`${b.titel}: Bildschirmfoto folgt`">
              <span>{{ b.titel }}</span>
              <small>Bildschirmfoto folgt</small>
            </div>
            <strong>{{ b.titel }}</strong>
            <span>{{ b.text }}</span>
          </li>
        </ul>
      </div>
    </section>

    <section v-if="seite.ehrlich?.length" class="pp__abschnitt">
      <div class="pp__breite sws__inhalt">
        <p class="pp__eyebrow">Ehrlich gesagt</p>
        <h2>Was die Software kann und was noch nicht</h2>
        <div class="sws__tabelle">
          <table>
            <thead><tr><th scope="col">Frage</th><th scope="col">Antwort</th><th scope="col">Was genau</th></tr></thead>
            <tbody>
              <tr v-for="e in seite.ehrlich" :key="e.punkt">
                <td>{{ e.punkt }}</td>
                <td><span class="sws__status" :class="`sws__status--${e.status.replace(' ', '-')}`">{{ e.status }}</span></td>
                <td>{{ e.text }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="pp__abschnitt pp__abschnitt--hell">
      <div class="pp__breite">
        <p class="pp__eyebrow">{{ seite.slug ? "Mehr zur Software" : "Funktionen" }}</p>
        <h2>{{ seite.slug ? "Weitere Funktionen und Seiten" : "Alles für deinen Praxisalltag" }}</h2>
        <ul class="pp__karten pp__karten--drei" role="list">
          <li v-for="s in weitere" :key="s.slug" class="pp__karte">
            <h3><NuxtLink :to="swPfad(s.slug)" class="sws__kartenLink">{{ s.kurz }}</NuxtLink></h3>
            <p>{{ s.beschreibung }}</p>
          </li>
        </ul>
        <p v-if="ratgeber" class="sws__ratgeber">
          Wie macht man das in der Praxis? Unser Ratgeber:
          <NuxtLink :to="ratgeberPfad(ratgeber.slug)">{{ ratgeber.h1 }}</NuxtLink>
        </p>
      </div>
    </section>

    <section class="pp__abschnitt">
      <div class="pp__breite">
        <p class="pp__eyebrow">Gut zu wissen</p>
        <h2>Fragen und Antworten</h2>
        <div class="pp__fragen">
          <details v-for="f in seite.fragen" :key="f.frage" @toggle="frageGeoeffnet($event, f.frage)">
            <summary>{{ f.frage }}</summary>
            <p>{{ f.antwort }}</p>
          </details>
        </div>
        <div v-if="seite.quellen?.length" class="sws__quellen">
          <h3>Quellen (abgerufen am 10. Dezember 2026)</h3>
          <ul>
            <li v-for="q in seite.quellen" :key="q.url">
              <a :href="q.url" target="_blank" rel="noopener nofollow">{{ q.titel }}</a>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="pp__abschnitt pp__abschnitt--puder">
      <div class="pp__breite">
        <SoftwareAnfrage
          titel="Demo anfragen"
          text="Erzähl uns kurz von deiner Praxis. Wir zeigen dir die Software in einer Demo mit Beispieldaten oder rufen dich zurück."
          :interesse="seite.interesse ?? []"
        />
        <p v-if="SW_DEMO_URL" class="sws__demo">
          Lieber gleich selbst klicken?
          <a :href="SW_DEMO_URL" target="_blank" rel="noopener" @click="klick('demo_ansehen', 'formular')">Demo „Praxis Muster“ ansehen</a>
        </p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
/**
 * Gemeinsame Vorlage aller Seiten unter /praxissoftware-aesthetische-medizin
 * (E34, myhb-app/myhb-os#2471). Inhalte in shared/praxissoftware.ts, Preise in
 * shared/praxissoftwarePreise.json. Nur Deutsch.
 *
 * noindex, solange die Preise nicht freigegeben sind (swRobots), auf go.
 * (Ads) immer. Canonical fest auf www wie die Partnerseiten.
 */
import {
  BILDSCHIRME,
  PREIS,
  STECKBRIEF,
  SW_BASIS,
  SW_DEMO_URL,
  SW_FUNKTIONSSEITEN,
  SW_SEITEN,
  SW_SITE,
  SW_STAND,
  swPfad,
  swRobots,
  swSchema,
  type SwSeite,
} from "#shared/praxissoftware";
import { findeRatgeber, ratgeberPfad } from "#shared/partnerRatgeber";
import PraxissoftwareRechner from "./PraxissoftwareRechner.vue";
import SoftwareAnfrage from "./SoftwareAnfrage.vue";

const props = defineProps<{ seite: SwSeite }>();

const fakten = computed(() => [...STECKBRIEF, ...(props.seite.fakten ?? [])]);
const mitRechner = computed(() => props.seite.slug === "" || props.seite.slug === "preise");
const bilder = computed(() => (props.seite.bildschirme ?? []).map((id) => BILDSCHIRME.find((b) => b.id === id)!).filter(Boolean));
const ratgeber = computed(() => (props.seite.ratgeber ? findeRatgeber(props.seite.ratgeber) : undefined));
const weitere = computed(() => {
  const andere = SW_SEITEN.filter((s) => s.slug && s.slug !== props.seite.slug);
  return props.seite.slug ? andere : [...SW_FUNKTIONSSEITEN, ...andere.filter((s) => !SW_FUNKTIONSSEITEN.includes(s))];
});

const { isAdsMode } = useSiteModeFlags();
const robots = swRobots(isAdsMode.value);
const url = computed(() => `${SW_SITE}${swPfad(props.seite.slug)}`);

useHead(() => ({
  title: props.seite.seoTitel,
  link: [{ rel: "canonical", href: url.value }],
  meta: [
    { name: "description", content: props.seite.beschreibung },
    { property: "og:title", content: props.seite.seoTitel },
    { property: "og:description", content: props.seite.beschreibung },
    { property: "og:url", content: url.value },
    { property: "og:type", content: "website" },
    ...(robots ? [{ name: "robots", content: robots }] : []),
  ],
}));
useSchemaOrg(computed(() => swSchema(props.seite, SW_SITE)));

const { trackEvent } = useGoogleAnalytics();
function klick(ziel: string, wo: string) {
  trackEvent("software_cta_click", { event_category: "engagement", ziel, position: wo, seite: props.seite.slug || "start" });
}
function frageGeoeffnet(e: Event, frage: string) {
  if ((e.target as HTMLDetailsElement)?.open) {
    trackEvent("faq_open", { event_category: "engagement", faq_question: frage, page: `software:${props.seite.slug || "start"}` });
  }
}
</script>

<style src="~/assets/css/partner-seite.css"></style>
<style>
.sws__kopf { padding-bottom: 40px; }
.sws__pfad { font-size: 14px; margin-bottom: 16px; color: var(--pp-text); }
.sws__pfad a { color: inherit; text-decoration: underline; }
.sws h1 { max-width: 900px; }
.sws .pp__lead { max-width: 760px; margin-top: 20px; }
.sws .pp__knoepfe { margin-top: 24px; }
.sws__steckbrief {
  margin-top: 32px;
  max-width: 860px;
  padding: 20px 24px;
  border-left: 4px solid var(--pp-schwarz);
  background: var(--pp-hell);
  border-radius: 0 16px 16px 0;
}
.sws .sws__steckbrief h2 { font-size: 18px; margin: 0 0 10px; }
.sws__steckbrief ul { margin: 0; padding-left: 20px; list-style: disc; display: grid; gap: 6px; line-height: 1.55; }
.sws__stand { margin: 12px 0 0; font-size: 14px; color: var(--pp-leise); }
.sws__rechnerRaster { display: grid; gap: 32px; align-items: start; }
@media (min-width: 900px) { .sws__rechnerRaster { grid-template-columns: 1fr 1fr; } }
.sws__inhalt { max-width: 960px; }
.sws__inhalt .pp__text { max-width: none; }
.sws .sws__liste li { color: var(--pp-text); }
.sws .sws__liste li::before { background: var(--pp-schwarz); color: #fff; }
.sws__tabelle { overflow-x: auto; margin: 16px 0; -webkit-overflow-scrolling: touch; }
.sws__tabelle table { width: 100%; min-width: 560px; border-collapse: collapse; background: #fff; border-radius: 12px; overflow: hidden; font-size: 15px; }
.sws__tabelle th, .sws__tabelle td { text-align: left; padding: 12px 14px; border-bottom: 1px solid var(--pp-linie); vertical-align: top; }
.sws__tabelle th { font-weight: 700; }
.sws__tabelle tr:last-child td { border-bottom: 0; }
.sws__status { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 13px; font-weight: 700; white-space: nowrap; }
.sws__status--ja { background: #e3f1e6; color: #1d5b2c; }
.sws__status--teilweise { background: #fff2d6; color: #7a5300; }
.sws__status--noch-nicht { background: #f3e3e0; color: #7a2b1f; }
.sws__hell { color: #ddd; }
.sws__bilder { list-style: none; margin: 32px 0 0; padding: 0; display: grid; gap: 24px; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
.sws__bildKarte { display: grid; gap: 6px; color: #ddd; }
.sws__bildKarte strong { color: #fff; margin-top: 6px; }
.sws__bildKarte img { width: 100%; height: auto; border-radius: 14px; display: block; }
.sws__platzhalter {
  aspect-ratio: 16 / 10;
  border: 2px dashed #555;
  border-radius: 14px;
  display: grid;
  place-content: center;
  text-align: center;
  gap: 4px;
  color: #aaa;
  background: #1b1b1b;
}
.sws__platzhalter span { font-weight: 700; color: #ddd; }
.sws__kartenLink { color: inherit; text-decoration: none; }
.sws__kartenLink:hover { text-decoration: underline; }
.sws__ratgeber { margin-top: 28px; font-size: 16px; }
.sws__ratgeber a, .sws__demo a, .sws__quellen a { color: inherit; text-decoration: underline; text-underline-offset: 3px; }
.sws__quellen { margin-top: 32px; font-size: 14px; }
.sws__quellen h3 { font-size: 16px; }
.sws__demo { margin-top: 20px; }
.sws .pp__mehr { display: inline-block; margin-top: .5rem; font-weight: 600; color: inherit; text-decoration: underline; text-underline-offset: 3px; }
</style>
