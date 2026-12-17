<template>
  <div class="pp sws">
    <!-- 1. Kopf: kurze Botschaft links, grosses Produktbild rechts -->
    <section ref="kopf" class="pp__hero sws__hero">
      <div class="pp__breite pp__heroRaster sws__heroRaster">
        <div>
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
          <ul v-if="seite.vorteile?.length" class="sws__vorteile" role="list">
            <li v-for="v in seite.vorteile" :key="v">{{ v }}</li>
          </ul>
          <div class="pp__knoepfe">
            <a v-if="SW_DEMO_URL" :href="SW_DEMO_URL" class="pp__knopf" target="_blank" rel="noopener" @click="klick('demo_ansehen', 'kopf')">Demo ansehen</a>
            <a href="#anfrage" class="pp__knopf" :class="{ 'pp__knopf--rand': SW_DEMO_URL }" @click="klick('demo_anfragen', 'kopf')">Demo-Termin buchen</a>
            <NuxtLink v-if="seite.slug !== 'preise' && seite.slug !== 'vergleich'" :to="swPfad('preise')" class="sws__textlink">Preise ansehen →</NuxtLink>
            <a v-else href="#rechner" class="sws__textlink">{{ seite.slug === 'vergleich' ? 'Preise vergleichen' : 'Preis berechnen' }} →</a>
          </div>
        </div>
        <SoftwareVisual :visual="seite.heroVisual ?? 'kalender'" kippen :lazy="false" />
        <ul class="pp__fakten pp__vollbreit" role="list">
          <li v-for="k in kennzahlen" :key="k.zahl"><strong>{{ k.zahl }}</strong><span>{{ k.text }}</span></li>
        </ul>
      </div>
    </section>

    <!-- 2. Grosse Zahlen aus unseren Standorten -->
    <section v-if="seite.zahlen?.length" class="pp__abschnitt pp__abschnitt--dunkel sws__zahlen">
      <div class="pp__breite">
        <ul class="sws__zahlenListe" role="list">
          <li v-for="z in seite.zahlen" :key="z.zahl"><strong>{{ z.zahl }}</strong><span>{{ z.text }}</span></li>
        </ul>
        <p class="sws__zahlenQuelle">Gemessen an unseren eigenen Standorten im November 2026.</p>
      </div>
    </section>

    <!-- 3. Nutzen mit Bild, abwechselnd -->
    <section v-for="(sp, i) in seite.spotlights ?? []" :key="sp.titel" class="pp__abschnitt sws__spot" :class="{ 'sws__spot--hell': i % 2 === 1 }">
      <div class="pp__breite sws__spotRaster" :class="{ 'sws__spotRaster--rechts': i % 2 === 1 }">
        <div class="sws__spotText">
          <p class="pp__eyebrow">{{ sp.eyebrow }}</p>
          <h2>{{ sp.titel }}</h2>
          <p class="sws__spotSatz">{{ sp.text }}</p>
          <ul class="sws__vorteile" role="list">
            <li v-for="p in sp.punkte" :key="p">{{ p }}</li>
          </ul>
          <p v-if="sp.hinweis" class="sws__hinweis">{{ sp.hinweis }}</p>
          <NuxtLink v-if="sp.link" :to="swPfad(sp.link)" class="pp__mehr">Mehr zu {{ kurzVon(sp.link) }} →</NuxtLink>
        </div>
        <div class="sws__spotBild">
          <SoftwareVisual :visual="sp.visual" />
        </div>
      </div>
    </section>

    <!-- 4. Warum MYHB -->
    <section v-if="seite.warum?.length" class="pp__abschnitt pp__abschnitt--puder">
      <div class="pp__breite">
        <p class="pp__eyebrow">Warum MYHB</p>
        <h2>Von einer Praxis gebaut, nicht von einer Agentur</h2>
        <ul class="pp__karten pp__karten--drei" role="list">
          <li v-for="(w, i) in seite.warum" :key="w.titel" class="pp__karte">
            <span class="pp__nummer">{{ i + 1 }}</span>
            <h3>{{ w.titel }}</h3>
            <p>{{ w.text }}</p>
          </li>
        </ul>
      </div>
    </section>

    <!-- 5. Preise: Rechner auf der Preisseite, sonst zwei Preiskarten -->
    <section v-if="seite.slug === 'preise'" id="rechner" class="pp__abschnitt pp__abschnitt--puder">
      <div class="pp__breite sws__rechnerRaster">
        <div>
          <p class="pp__eyebrow">Dein Preis</p>
          <h2>Rechne in 10 Sekunden aus, was deine Praxis zahlt</h2>
          <p class="pp__text">Netto, mindestens {{ PREIS.mindest }} je Praxis und Monat. {{ gross(PREIS.einrichtung) }}. Monatlich kündbar: Basis {{ PREIS.basisMonatlich }}, Pro {{ PREIS.proMonatlich }} je Nutzer.</p>
        </div>
        <PraxissoftwareRechner />
      </div>
    </section>
    <section v-else-if="seite.slug === 'vergleich'" id="rechner" class="pp__abschnitt pp__abschnitt--puder">
      <div class="pp__breite">
        <p class="pp__eyebrow">Dein Vergleich</p>
        <h2>Rechne mit deinem Team: Was kostet deine Praxis im ersten Jahr?</h2>
        <PraxissoftwareVergleich />
      </div>
    </section>
    <section v-else class="pp__abschnitt sws__preise">
      <div class="pp__breite">
        <p class="pp__eyebrow">Preise</p>
        <h2>Offene Preise, Software ohne Einrichtungsgebühr</h2>
        <p class="pp__text pp__text--schmal">Je Nutzer und Monat im Jahresabo, netto. Mindestens {{ PREIS.mindest }} je Praxis. Kunden zählen nicht als Nutzer.</p>
        <div class="sws__preisKarten">
          <div v-for="st in STUFEN" :key="st.name" class="sws__preisKarte" :class="{ 'sws__preisKarte--pro': st.pro }">
            <p class="sws__preisName">{{ st.name }}<span v-if="st.pro" class="sws__empfohlen">Empfohlen</span></p>
            <p class="sws__preis"><strong>{{ st.preis }}</strong> <span>je Nutzer / Monat</span></p>
            <p class="sws__preisMonat">monatlich kündbar {{ st.monatlich }}</p>
            <p class="sws__preisKurz">{{ st.kurz }}</p>
          </div>
        </div>
        <NuxtLink :to="`${swPfad('preise')}#rechner`" class="pp__knopf sws__preisKnopf">Preis für deine Praxis berechnen</NuxtLink>
      </div>
    </section>

    <!-- 6. Weitere echte Bildschirme (nur vorhandene Fotos, keine Platzhalter) -->
    <section v-if="bilder.length >= 1" class="pp__abschnitt pp__abschnitt--hell">
      <div class="pp__breite">
        <p class="pp__eyebrow">So sieht es aus</p>
        <h2>Aufgeräumt, auch an vollen Tagen</h2>
        <ul class="sws__bilder" role="list">
          <li v-for="b in bilder" :key="b.id">
            <SoftwareVisual :visual="b.id as Visual" />
            <strong>{{ b.titel }}</strong>
            <span>{{ b.text }}</span>
          </li>
        </ul>
      </div>
    </section>

    <!-- 7. Inhalte der Seite (Tabellen, Listen) -->
    <section v-for="(ab, i) in seite.abschnitte" :key="ab.titel" class="pp__abschnitt sws__abschnitt" :class="{ 'pp__abschnitt--hell': (i + (bilder.length ? 1 : 0)) % 2 === 1 }">
      <div class="pp__breite" :class="{ 'pp__zwei pp__zwei--bild': nurText(ab) }">
        <div>
        <h2>{{ ab.titel }}</h2>
        <div v-if="ab.tabelle" class="sws__tabelle">
          <table>
            <thead>
              <tr><th v-for="(z, j) in ab.tabelle[0]" :key="j" scope="col">{{ z }}</th></tr>
            </thead>
            <tbody>
              <tr v-for="(zeile, k) in ab.tabelle.slice(1)" :key="k">
                <td v-for="(z, j) in zeile" :key="j" :data-l="ab.tabelle[0]![j]">{{ z }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="ab.absaetze?.length" class="pp__text sws__absaetze">
          <p v-for="(p, j) in ab.absaetze" :key="j">{{ p }}</p>
        </div>
        <ul v-if="ab.liste" class="sws__punkte" role="list">
          <li v-for="l in ab.liste" :key="l">
            <template v-if="teile(l).label"><strong>{{ teile(l).label }}:</strong> {{ teile(l).text }}</template>
            <template v-else>{{ l }}</template>
          </li>
        </ul>
        </div>
        <img v-if="nurText(ab)" class="pp__bild" :src="BILDER.beratung.src" :alt="BILDER.beratung.alt" :width="BILDER.beratung.width" :height="BILDER.beratung.height" loading="lazy">
      </div>
    </section>

    <!-- 8. Was schon laeuft (nur Fertiges; Offenes steht in Tickets, nicht auf der Seite) -->
    <section v-if="laeuft.length" class="pp__abschnitt">
      <div class="pp__breite">
        <p class="pp__eyebrow">Im Alltag erprobt</p>
        <h2>Das läuft schon an unseren 9 Standorten</h2>
        <ul class="sws__chips" role="list">
          <li v-for="e in laeuft" :key="e.punkt">✓ {{ e.punkt }}</li>
        </ul>
      </div>
    </section>

    <!-- 9. Weitere Seiten -->
    <section class="pp__abschnitt pp__abschnitt--hell">
      <div class="pp__breite">
        <p class="pp__eyebrow">{{ seite.slug ? "Mehr zur Software" : "Alle Funktionen" }}</p>
        <h2>{{ seite.slug ? "Das kann die Software noch" : "Alles für deinen Praxisalltag" }}</h2>
        <ul class="sws__kacheln" role="list">
          <li v-for="s in weitere" :key="s.slug">
            <NuxtLink :to="swPfad(s.slug)" class="sws__kachel">
              <strong>{{ s.kurz }}</strong>
              <span>{{ s.vorteile?.[0] ?? s.eyebrow }}</span>
              <em aria-hidden="true">→</em>
            </NuxtLink>
          </li>
        </ul>
        <p v-if="ratgeber" class="sws__ratgeber">
          Wie macht man das in der Praxis? Unser Ratgeber:
          <NuxtLink :to="ratgeberPfad(ratgeber.slug)">{{ ratgeber.h1 }}</NuxtLink>
        </p>
        <p v-if="!seite.slug" class="sws__ratgeber">
          Du planst deine Praxis noch? Schau dir deinen Ort an:
          <NuxtLink :to="SW_STANDORT_CHECK">Standortanalyse mit 30 Städten im Vergleich</NuxtLink>
        </p>
      </div>
    </section>

    <!-- 10. Fragen, Quellen und Steckbrief (fuer Leser und KI-Suchen) -->
    <section class="pp__abschnitt">
      <div class="pp__breite sws__schmal">
        <p class="pp__eyebrow">Gut zu wissen</p>
        <h2>Fragen und Antworten</h2>
        <div class="pp__fragen">
          <details v-for="f in seite.fragen" :key="f.frage" @toggle="frageGeoeffnet($event, f.frage)">
            <summary>{{ f.frage }}</summary>
            <p>{{ f.antwort }}</p>
          </details>
        </div>
        <details class="sws__details sws__steckbrief">
          <summary>Steckbrief: alle Fakten auf einen Blick</summary>
          <dl class="sws__fakten">
            <div v-for="f in fakten" :key="f.text">
              <dt>{{ f.label }}</dt>
              <dd>{{ f.text }}</dd>
            </div>
          </dl>
          <p class="sws__stand">Alle Preise netto, zzgl. 19 % USt.</p>
        </details>
        <div v-if="seite.quellen?.length" class="sws__quellen">
          <h3>Quellen (abgerufen im Dezember 2026)</h3>
          <ul>
            <li v-for="q in seite.quellen" :key="q.url">
              <a :href="q.url" target="_blank" rel="noopener nofollow">{{ q.titel }}</a>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- 11. Anfrage -->
    <section ref="formular" class="pp__abschnitt pp__abschnitt--puder">
      <div class="pp__breite sws__anfrageRaster">
        <div class="sws__anfrageText">
          <p class="pp__eyebrow">Demo</p>
          <h2>Lass dir die Software zeigen</h2>
          <p class="pp__text">In der Demo siehst du deinen Praxisalltag mit Beispieldaten, ganz ohne Verpflichtung.</p>
          <img class="pp__bild" :src="BILDER.software.src" :alt="BILDER.software.alt" :width="BILDER.software.width" :height="BILDER.software.height" loading="lazy">
        </div>
        <div>
          <SoftwareAnfrage
            titel="Demo-Termin buchen"
            text="Erzähl uns kurz von deiner Praxis und such dir einen Termin aus. In 30 Minuten zeigen wir dir die Software online."
            :interesse="seite.interesse ?? []"
          />
          <p v-if="SW_DEMO_URL" class="sws__demo">
            Lieber gleich selbst klicken?
            <a :href="SW_DEMO_URL" target="_blank" rel="noopener" @click="klick('demo_ansehen', 'formular')">Demo „Praxis Dr. Muster“ ansehen</a>
          </p>
        </div>
      </div>
    </section>

    <!-- Am Handy: feste Leiste, sobald der Kopf weg ist und bis das Formular kommt -->
    <div class="sws__leiste" :class="{ 'sws__leiste--an': leisteAn }">
      <a v-if="SW_DEMO_URL" :href="SW_DEMO_URL" class="pp__knopf" target="_blank" rel="noopener" @click="klick('demo_ansehen', 'leiste')">Demo ansehen</a>
      <a href="#anfrage" class="pp__knopf" :class="{ 'pp__knopf--rand': SW_DEMO_URL }" @click="klick('demo_anfragen', 'leiste')">Termin buchen</a>
      <NuxtLink v-if="!SW_DEMO_URL && seite.slug !== 'preise'" :to="swPfad('preise')" class="pp__knopf pp__knopf--rand">Preise</NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Gemeinsame Vorlage aller Seiten unter /praxissoftware-aesthetische-medizin
 * (E34, myhb-app/myhb-os#2471). Inhalte in shared/praxissoftware.ts, Preise in
 * shared/praxissoftwarePreise.json. Nur Deutsch.
 *
 * Aufbau nach dem UX-Konzept vom 10.12.2026: Kopf mit Produktbild, Zahlen,
 * Nutzen-Abschnitte mit Bild, Preise, dann Details. Steckbrief und FAQ bleiben
 * als Text im HTML (KI-Suchen), aber weiter unten bzw. aufklappbar.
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
  SW_PREISE,
  SW_SEITEN,
  SW_SITE,
  SW_STANDORT_CHECK,
  swPfad,
  swRobots,
  swSchema,
  type SwSeite,
  type Visual,
} from "#shared/praxissoftware";
import { findeRatgeber, ratgeberPfad } from "#shared/partnerRatgeber";
import { BILDER } from "#shared/partnerProgramm";
import PraxissoftwareRechner from "./PraxissoftwareRechner.vue";
import PraxissoftwareVergleich from "./PraxissoftwareVergleich.vue";
import SoftwareAnfrage from "./SoftwareAnfrage.vue";
import SoftwareVisual from "./SoftwareVisual.vue";

const props = defineProps<{ seite: SwSeite }>();

const gross = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** "Label: Text" in Label und Text teilen (Steckbrief und Listenpunkte). */
function teile(satz: string): { label: string; text: string } {
  const m = satz.match(/^([^:.]{2,40}):\s+(.*)$/);
  return m ? { label: m[1]!, text: m[2]! } : { label: "", text: satz };
}
const fakten = computed(() => [...STECKBRIEF, ...(props.seite.fakten ?? [])].map((f) => {
  const t = teile(f);
  return t.label ? t : { label: "Gut zu wissen", text: f };
}));

const kennzahlen = computed(() =>
  props.seite.slug === ""
    ? [
        { zahl: "9 Standorte", text: "arbeiten jeden Tag damit" },
        { zahl: "5.300 Termine", text: "im Monat" },
        { zahl: "58 %", text: "online gebucht, ohne Personal" },
        { zahl: `ab ${PREIS.basis}`, text: "je Nutzer und Monat im Jahresabo" },
      ]
    : [
        { zahl: "9 Standorte", text: "nutzen die Software jeden Tag" },
        { zahl: `ab ${PREIS.basis}`, text: "je Nutzer und Monat im Jahresabo" },
        { zahl: "0 € Einrichtung", text: PREIS.laufzeit },
        { zahl: "Frankfurt", text: "eigene Datenbank je Praxis" },
      ],
);

const STUFEN = [
  { name: SW_PREISE.stufen.basis.name, preis: PREIS.basis, monatlich: PREIS.basisMonatlich, kurz: SW_PREISE.stufen.basis.kurz, pro: false },
  { name: SW_PREISE.stufen.pro.name, preis: PREIS.pro, monatlich: PREIS.proMonatlich, kurz: SW_PREISE.stufen.pro.kurz, pro: true },
];

const bilder = computed(() =>
  (props.seite.bildschirme ?? [])
    .map((id) => BILDSCHIRME.find((b) => b.id === id && b.bild))
    .filter((b): b is NonNullable<typeof b> => !!b && b.id !== (props.seite.heroVisual ?? "kalender") && !(props.seite.spotlights ?? []).some((sp) => sp.visual === b.id)),
);
const laeuft = computed(() => (props.seite.ehrlich ?? []).filter((e) => e.status === "ja"));
const ratgeber = computed(() => (props.seite.ratgeber ? findeRatgeber(props.seite.ratgeber) : undefined));
const weitere = computed(() => {
  const andere = SW_SEITEN.filter((s) => s.slug && s.slug !== props.seite.slug);
  return props.seite.slug ? andere : [...SW_FUNKTIONSSEITEN, ...andere.filter((s) => !SW_FUNKTIONSSEITEN.includes(s))];
});
const nurText = (ab: SwSeite["abschnitte"][number]) => !!ab.absaetze?.length && !ab.tabelle && !ab.liste;
const kurzVon = (slug: string) => SW_SEITEN.find((s) => s.slug === slug)?.kurz ?? "";

// Feste Leiste am Handy
const kopf = ref<HTMLElement | null>(null);
const formular = ref<HTMLElement | null>(null);
const kopfSichtbar = ref(true);
const formularSichtbar = ref(false);
const leisteAn = computed(() => !kopfSichtbar.value && !formularSichtbar.value);
let beobachter: IntersectionObserver | null = null;
onMounted(() => {
  if (!("IntersectionObserver" in window)) return;
  beobachter = new IntersectionObserver((eintraege) => {
    for (const e of eintraege) {
      if (e.target === kopf.value) kopfSichtbar.value = e.isIntersecting;
      if (e.target === formular.value) formularSichtbar.value = e.isIntersecting;
    }
  });
  if (kopf.value) beobachter.observe(kopf.value);
  if (formular.value) beobachter.observe(formular.value);
});
onBeforeUnmount(() => beobachter?.disconnect());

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
.sws__pfad { font-size: 14px; margin-bottom: 18px; color: var(--pp-text); }
.sws__pfad a { color: inherit; text-decoration: underline; }
.sws h1 { max-width: none; font-size: clamp(34px, 4.2vw, 56px); text-wrap: balance; hyphens: auto; -webkit-hyphens: auto; overflow-wrap: break-word; }
.sws__textlink { align-self: center; font-weight: 700; color: inherit; text-decoration: underline; text-underline-offset: 4px; white-space: nowrap; padding: 8px 4px; }
.sws__hero .pp__breite { max-width: 1280px; }
.sws .pp__lead { margin-top: 20px; }
.sws .pp__knoepfe { margin-top: 28px; }
.sws__hero { overflow: hidden; }
@media (min-width: 900px) {
  .sws .sws__heroRaster { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 56px; }
  .sws__heroRaster > .swv--bild { margin-right: -120px; }
}

.sws__vorteile { list-style: none; margin: 20px 0 0; padding: 0; display: grid; gap: 10px; }
.sws__vorteile li { position: relative; padding-left: 30px; font-size: 17px; line-height: 1.5; color: var(--pp-text); }
.sws__vorteile li::before { content: "✓"; position: absolute; left: 0; top: 1px; width: 20px; height: 20px; border-radius: 50%; background: var(--pp-akzent); color: #fff; font-size: 11px; font-weight: 700; display: grid; place-items: center; }

/* Zahlen-Band */
.sws__zahlen { padding: clamp(40px, 6vw, 72px) 0; }
.sws__zahlenListe { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 20px; }
@media (min-width: 760px) { .sws__zahlenListe { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
.sws__zahlenListe li { display: grid; gap: 6px; }
.sws__zahlenListe li::before { content: ""; width: 32px; height: 3px; background: #d8bfb2; margin-bottom: 8px; }
.sws__zahlenListe strong { font-size: clamp(36px, 4.6vw, 60px); line-height: 1; letter-spacing: -2px; font-variant-numeric: tabular-nums; color: #fff; }
.sws__zahlenListe span { color: #cfc6c0; font-size: 15px; line-height: 1.4; }
.sws__zahlenQuelle { margin: 28px 0 0; font-size: 13px; color: #9b918b; }

/* Nutzen-Abschnitte */
.sws__spot { padding: clamp(64px, 9vw, 120px) 0; }
.sws__spot--hell { background: var(--pp-hell); }
.sws__spotRaster { display: grid; gap: 40px; align-items: center; }
.sws__spotBild { display: grid; place-items: center; background: var(--pp-puder); border-radius: 28px; padding: clamp(24px, 4vw, 48px); min-height: 280px; }
.sws__spot--hell .sws__spotBild { background: #fff; }
@media (min-width: 900px) {
  .sws__spotRaster { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(40px, 6vw, 96px); }
  .sws__spotRaster--rechts { grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); }
  .sws__spotRaster--rechts .sws__spotText { order: 2; }
  .sws__spotRaster--rechts .sws__spotBild { order: 1; }
}
.sws__spotBild .swv { width: 100%; }
.sws__spotText h2 { max-width: 16ch; }
.sws__spotSatz { margin: 0; font-size: clamp(18px, 1.6vw, 20px); line-height: 1.55; color: #444; max-width: 46ch; }
.sws__hinweis { margin: 16px 0 0; font-size: 14px; color: var(--pp-leise); }
.sws .pp__mehr { display: inline-block; margin-top: 20px; font-weight: 700; color: inherit; text-decoration: underline; text-underline-offset: 3px; }

/* Preise */
.sws__preisKarten { display: grid; gap: 16px; grid-template-columns: minmax(0, 1fr); max-width: 820px; }
@media (min-width: 700px) { .sws__preisKarten { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.sws__preisKarte { background: var(--pp-hell); border: 1px solid var(--pp-linie); border-radius: 24px; padding: 28px; display: grid; gap: 6px; align-content: start; }
.sws__preisKarte--pro { background: var(--pp-schwarz); color: #fff; border-color: var(--pp-schwarz); }
.sws__preisName { margin: 0; font-weight: 700; font-size: 14px; letter-spacing: 2px; text-transform: uppercase; color: var(--pp-akzent); }
.sws__preisKarte--pro .sws__preisName { color: #d8bfb2; }
.sws__preis { margin: 0; display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.sws__preis strong { font-size: clamp(40px, 5vw, 56px); letter-spacing: -1.5px; line-height: 1.1; white-space: nowrap; }
.sws__preis span, .sws__preisMonat { font-size: 14px; color: var(--pp-leise); }
.sws__preisKarte--pro .sws__preis span, .sws__preisKarte--pro .sws__preisMonat { color: #cfc6c0; }
.sws__preisMonat { margin: 0; }
.sws__preisKurz { margin: 10px 0 0; line-height: 1.55; font-size: 15px; }
.sws__preisKnopf { margin-top: 28px; }
.sws__rechnerRaster { display: grid; gap: 32px; align-items: start; }
@media (min-width: 900px) { .sws__rechnerRaster { grid-template-columns: 1fr 1fr; } }

/* Bildschirme */
.sws__bilder { list-style: none; margin: 32px 0 0; padding: 0; display: grid; gap: 32px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); }
.sws__bilder li { display: grid; gap: 6px; align-content: start; }
.sws__bilder strong { margin-top: 8px; font-size: 18px; }
.sws__bilder span { color: var(--pp-text); line-height: 1.5; }

/* Abschnitte */
.sws__absaetze { max-width: 68ch; }
.sws__punkte { list-style: none; margin: 8px 0 0; padding: 0; display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); max-width: 1000px; }
@media (min-width: 760px) { .sws__punkte > li:last-child:nth-child(odd) { grid-column: 1 / -1; } }
@media (min-width: 760px) { .sws__punkte { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.sws__punkte li { position: relative; background: #fff; border: 1px solid var(--pp-linie); border-radius: 16px; padding: 16px 18px 16px 50px; line-height: 1.5; color: var(--pp-text); }
.sws__punkte li::before { content: "✓"; position: absolute; left: 16px; top: 16px; width: 22px; height: 22px; border-radius: 50%; background: var(--pp-akzent); color: #fff; font-size: 12px; font-weight: 700; display: grid; place-items: center; }
.sws__punkte strong { color: var(--pp-schwarz); }
.sws__tabelle { overflow-x: auto; margin: 16px 0; -webkit-overflow-scrolling: touch; max-width: 1000px; }
.sws__tabelle table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 16px; overflow: hidden; font-size: 15px; border: 1px solid var(--pp-linie); }
.sws__tabelle th, .sws__tabelle td { text-align: left; padding: 13px 16px; border-bottom: 1px solid var(--pp-linie); vertical-align: top; }
.sws__tabelle th { font-weight: 700; background: var(--pp-hell); }
.sws__tabelle tr:last-child td { border-bottom: 0; }
@media (max-width: 600px) {
  .sws__tabelle table { font-size: 14px; }
  .sws__tabelle thead { display: none; }
  .sws__tabelle tr { display: grid; grid-template-columns: 1fr 1fr; padding: 10px 0; border-bottom: 1px solid var(--pp-linie); }
  .sws__tabelle td { border: 0; padding: 3px 14px; display: grid; gap: 2px; }
  .sws__tabelle td:first-child { grid-column: 1 / -1; font-weight: 700; }
  .sws__tabelle td:first-child::before { content: none; }
  .sws__tabelle td:nth-child(2):last-child { grid-column: 1 / -1; }
  .sws__tabelle td::before { content: attr(data-l); font-weight: 700; color: var(--pp-leise); font-size: 13px; }
  .sws__tabelle td:empty { display: none; }
}

/* Ehrlich */
.sws__status { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; white-space: nowrap; }
.sws__status--ja { background: #e3f1e6; color: #1d5b2c; }
.sws__status--teilweise { background: #fff2d6; color: #7a5300; }
.sws__status--noch-nicht { background: #f3e3e0; color: #7a2b1f; }
.sws__ehrlich { display: grid; gap: 28px; }
@media (min-width: 900px) { .sws__ehrlich { grid-template-columns: 1fr 1.3fr; gap: 48px; } }
.sws__chips { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
.sws__chips li { background: #e3f1e6; color: #1d5b2c; font-weight: 600; font-size: 15px; padding: 8px 14px; border-radius: 999px; }
.sws__details { margin-top: 24px; }
.sws__details summary { cursor: pointer; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }

/* Kacheln */
.sws__kacheln { list-style: none; margin: 8px 0 0; padding: 0; display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr)); }
.sws__kachel { position: relative; display: grid; gap: 6px; height: 100%; padding: 20px 44px 20px 20px; background: #fff; border: 1px solid var(--pp-linie); border-radius: 18px; color: inherit; text-decoration: none; transition: border-color .2s, transform .2s; }
.sws__kachel:hover { border-color: var(--pp-schwarz); transform: translateY(-2px); }
.sws__kachel strong { font-size: 17px; }
.sws__kachel span { color: var(--pp-leise); font-size: 14px; line-height: 1.45; }
.sws__kachel em { position: absolute; right: 18px; top: 18px; font-style: normal; font-weight: 700; }
.sws__ratgeber { margin-top: 28px; font-size: 16px; }
.sws__ratgeber a, .sws__demo a, .sws__quellen a { color: inherit; text-decoration: underline; text-underline-offset: 3px; }

/* Fragen und Steckbrief */
.sws__schmal { max-width: 860px; }
.sws__steckbrief { margin-top: 32px; padding: 18px 20px; border: 1px solid var(--pp-linie); border-radius: 16px; }
.sws__fakten { margin: 16px 0 0; display: grid; gap: 10px; }
.sws__fakten div { display: grid; gap: 2px; padding-top: 10px; border-top: 1px solid var(--pp-linie); }
.sws__fakten dt { font-size: 13px; font-weight: 700; color: var(--pp-akzent); }
.sws__fakten dd { margin: 0; font-size: 15px; line-height: 1.55; color: var(--pp-text); }
.sws__empfohlen { margin-left: 12px; font-size: 13px; font-weight: 800; background: #fff; color: #111; border-radius: 999px; padding: 3px 10px; vertical-align: 3px; letter-spacing: 0; text-transform: none; }
.sws__stand { margin: 14px 0 0; font-size: 14px; color: var(--pp-leise); }
.sws__quellen { margin-top: 32px; font-size: 14px; }
.sws__quellen h3 { font-size: 16px; }

/* Anfrage */
.sws__anfrageRaster { display: grid; gap: 32px; align-items: start; }
@media (min-width: 900px) { .sws__anfrageRaster { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 56px; } }
.sws__demo { margin-top: 20px; }

/* Feste Leiste am Handy */
.sws__leiste { display: none; }
@media (max-width: 760px) {
  .sws__leiste {
    display: flex; gap: 10px; position: fixed; left: 0; right: 0; bottom: 0; z-index: 40;
    padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); background: rgba(255, 255, 255, .96);
    border-top: 1px solid var(--pp-linie); box-shadow: 0 -10px 30px -16px rgba(0, 0, 0, .25);
    transform: translateY(110%); transition: transform .25s ease;
  }
  .sws__leiste--an { transform: none; }
  .sws__leiste .pp__knopf { flex: 1; min-height: 48px; padding: 0 12px; white-space: nowrap; font-size: 15px; }
}
@media (prefers-reduced-motion: reduce) { .sws__leiste, .sws__kachel { transition: none; } }
</style>
