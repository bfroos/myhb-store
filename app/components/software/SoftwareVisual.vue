<template>
  <figure class="swv" :class="[`swv--${art}`, { 'swv--kippen': kippen }]">
    <!-- Echtes Bildschirmfoto aus der Demo "Praxis Muster" im Browserrahmen -->
    <div v-if="bild" class="swv__fenster">
      <div class="swv__leiste" aria-hidden="true"><i /><i /><i /><span>app.myhealthandbeauty.com</span></div>
      <img :src="bild.bild!" :alt="bild.alt" width="1280" height="770" :loading="lazy ? 'lazy' : 'eager'" :fetchpriority="lazy ? undefined : 'high'">
    </div>

    <!-- KI-Telefon: Gespraech mit Hinweis "du sprichst mit einer KI" -->
    <div v-else-if="visual === 'mock-telefon'" class="swv__handy" role="img" aria-label="Vereinfachte Darstellung: Das KI-Telefon bucht einen Termin im Gespräch">
      <div class="swv__handyKopf"><strong>Praxis Muster</strong><span><b class="swv__punktLive" />Anruf läuft · KI-Telefon</span></div>
      <div class="swv__chat">
        <p class="swv__blase swv__blase--ki">Hallo, hier ist die KI-Assistenz der Praxis Muster. Du sprichst mit einer KI. Wie kann ich helfen?</p>
        <p class="swv__blase">Ich hätte gern einen Termin zur Beratung.</p>
        <p class="swv__blase swv__blase--ki">Donnerstag um 15:30 Uhr ist frei. Soll ich das für dich buchen?</p>
        <p class="swv__blase">Ja, gern.</p>
      </div>
      <p class="swv__erfolg">✓ Termin gebucht · Do 15:30 · steht im Kalender</p>
    </div>

    <!-- Online-Buchung am Handy -->
    <div v-else-if="visual === 'mock-buchung'" class="swv__handy" role="img" aria-label="Vereinfachte Darstellung: Kunde bucht einen Termin am Handy">
      <div class="swv__handyKopf"><strong>Termin buchen</strong><span>Praxis Muster · Schritt 2 von 3</span></div>
      <p class="swv__klein">Beratung · 30 Minuten</p>
      <div class="swv__tage">
        <span v-for="(t, i) in ['Mo 8', 'Di 9', 'Mi 10', 'Do 11', 'Fr 12']" :key="t" :class="{ an: i === 3 }">{{ t }}</span>
      </div>
      <div class="swv__zeiten">
        <span v-for="(z, i) in ['10:00', '11:30', '14:15', '15:30', '16:45', '18:00']" :key="z" :class="{ an: i === 3 }">{{ z }}</span>
      </div>
      <span class="swv__knopf">Termin buchen</span>
      <p class="swv__toast">✓ Bestätigung per WhatsApp verschickt</p>
    </div>

    <!-- Einwilligung am iPad -->
    <div v-else-if="visual === 'mock-einwilligung'" class="swv__tablet" role="img" aria-label="Vereinfachte Darstellung: Einwilligung mit Unterschrift am iPad">
      <div class="swv__blatt">
        <strong class="swv__titel">Aufklärung und Einwilligung</strong>
        <span class="swv__zeile" /><span class="swv__zeile swv__zeile--kurz" /><span class="swv__zeile" />
        <p class="swv__haken">✓ Fragebogen zu Hause ausgefüllt</p>
        <p class="swv__haken">✓ Aufklärung gelesen und verstanden</p>
        <div class="swv__unterschriften">
          <div>
            <svg viewBox="0 0 160 48" aria-hidden="true"><path d="M6 34c14-22 22-26 24-12s-4 20 6 8 16-24 20-10 2 16 12 4 14-14 22-6 10 10 22 2" /></svg>
            <span>Kunde ✓ 14:02</span>
          </div>
          <div>
            <svg viewBox="0 0 160 48" aria-hidden="true"><path d="M8 30c10-4 16-18 26-14s-8 22 4 18 20-26 30-18-6 18 10 12 18-12 30-10 14 4 24-2" /></svg>
            <span>Arzt ✓ 14:03</span>
          </div>
        </div>
      </div>
      <span class="swv__marke">PDF an den Kunden</span>
    </div>

    <!-- Fotodoku: Zonen und Einheiten auf dem Foto (gezeichnet, kein echtes Gesicht) -->
    <div v-else-if="visual === 'mock-foto'" class="swv__tablet swv__tablet--foto" role="img" aria-label="Vereinfachte Darstellung: Zonen und Einheiten auf einem Behandlungsfoto markieren">
      <div class="swv__foto">
        <svg viewBox="0 0 200 240" aria-hidden="true">
          <path class="swv__gesicht" d="M100 18c-44 0-70 34-70 84 0 40 16 76 40 98 10 9 20 14 30 14s20-5 30-14c24-22 40-58 40-98 0-50-26-84-70-84z" />
          <path class="swv__linie" d="M62 104c10-6 22-6 30 0M108 104c8-6 20-6 30 0M100 116v34M86 166c8 6 20 6 28 0" />
          <g class="swv__marken">
            <circle cx="100" cy="82" r="5" /><circle cx="84" cy="70" r="5" /><circle cx="116" cy="70" r="5" />
            <circle cx="52" cy="112" r="5" /><circle cx="148" cy="112" r="5" />
          </g>
        </svg>
        <span class="swv__etikett" style="left: 54%; top: 24%">Glabella · 20 E</span>
        <span class="swv__etikett" style="left: 2%; top: 52%">Seitlich · 12 E</span>
      </div>
      <div class="swv__seite">
        <strong>Behandlung heute</strong>
        <p>Botulinumtoxin</p>
        <p>3 Zonen · 44 Einheiten</p>
        <p>Charge erfasst ✓</p>
        <span class="swv__marke swv__marke--klein">Vergleich mit dem letzten Termin</span>
      </div>
    </div>

    <!-- Charge per Foto -->
    <div v-else-if="visual === 'mock-charge'" class="swv__charge" role="img" aria-label="Vereinfachte Darstellung: Die KI liest Charge und Verfallsdatum vom Etikett">
      <div class="swv__etikettKarte">
        <span class="swv__scan" aria-hidden="true" />
        <small>Filler 1 ml</small>
        <strong>LOT A1234B</strong>
        <strong>EXP 2028-03</strong>
      </div>
      <span class="swv__pfeil" aria-hidden="true">→</span>
      <div class="swv__formular">
        <span class="swv__marke swv__marke--klein">KI erkannt</span>
        <p><span>Charge</span><b>A1234B ✓</b></p>
        <p><span>Verfall</span><b>03/2028 ✓</b></p>
        <p><span>Lager</span><b>− 1 Spritze</b></p>
      </div>
    </div>

    <!-- GOAE-Rechnung aus der Doku -->
    <div v-else-if="visual === 'mock-rechnung'" class="swv__papier" role="img" aria-label="Vereinfachte Darstellung: GOÄ-Rechnung entsteht aus der Behandlungsdoku">
      <strong class="swv__titel">Rechnung nach GOÄ</strong>
      <span class="swv__zeile swv__zeile--kurz" />
      <div class="swv__tab">
        <p class="kopf"><span>Ziffer</span><span>Leistung</span><span>Faktor</span></p>
        <p><span>1</span><span>Beratung</span><span>2,3</span></p>
        <p><span>5</span><span>Untersuchung</span><span>2,3</span></p>
        <p><span>analog</span><span>Behandlung laut Doku</span><span>vom Arzt</span></p>
        <p><span>–</span><span>Material laut Doku</span><span>–</span></p>
      </div>
      <span class="swv__marke">✓ aus der Doku erzeugt · PDF</span>
    </div>

    <figcaption>{{ unterschrift }}</figcaption>
  </figure>
</template>

<script setup lang="ts">
/**
 * Bild neben einem Text auf den Software-Seiten (E34): echtes Bildschirmfoto
 * aus der Demo "Praxis Muster" (erfundene Daten) oder eine gezeichnete,
 * vereinfachte Darstellung einer Funktion, die heute schon laeuft.
 * Keine Vorher-Nachher-Bilder, keine echten Gesichter.
 */
import { BILDSCHIRME, type Visual } from "#shared/praxissoftware";

const props = withDefaults(defineProps<{ visual: Visual; kippen?: boolean; lazy?: boolean }>(), { kippen: false, lazy: true });
const bild = computed(() => (props.visual.startsWith("mock-") ? null : BILDSCHIRME.find((b) => b.id === props.visual && b.bild) ?? null));
const art = computed(() => (bild.value ? "bild" : "mock"));
const unterschrift = computed(() =>
  bild.value ? `${bild.value.titel}: Demo-Praxis mit erfundenen Daten.` : "Vereinfachte Darstellung.",
);
</script>

<style>
.swv { margin: 0; display: grid; gap: 10px; }
.swv figcaption { font-size: 13px; color: var(--pp-leise, #666); }
.swv--mock > div { justify-self: center; }

/* Browserfenster */
.swv__fenster {
  border-radius: 14px; overflow: hidden; background: #fff;
  box-shadow: 0 1px 0 rgba(0,0,0,.04), 0 30px 60px -20px rgba(60,40,30,.28), 0 12px 24px -12px rgba(60,40,30,.18);
  border: 1px solid #eee4dd;
}
.swv__leiste { display: flex; align-items: center; gap: 6px; height: 30px; padding: 0 12px; background: #faf7f4; border-bottom: 1px solid #eee4dd; }
.swv__leiste i { width: 9px; height: 9px; border-radius: 50%; background: #e3d4ca; }
.swv__leiste span { margin-left: 12px; font-size: 11px; color: #8a7d75; background: #fff; border-radius: 6px; padding: 2px 10px; }
.swv__fenster img { display: block; width: 100%; height: auto; }
@media (min-width: 900px) and (prefers-reduced-motion: no-preference) {
  .swv--kippen .swv__fenster { transform: perspective(1800px) rotateY(-7deg) rotateX(2deg); transform-origin: left center; transition: transform .6s cubic-bezier(.2,.7,.2,1); }
  .swv--kippen:hover .swv__fenster { transform: perspective(1800px) rotateY(-2deg) rotateX(0); }
}

/* Handy */
.swv__handy {
  width: min(320px, 100%); background: #fff; border: 10px solid #111; border-radius: 40px; padding: 18px 16px 20px;
  box-shadow: 0 30px 60px -24px rgba(60,40,30,.4); display: grid; gap: 12px; font-size: 14px;
}
.swv__handyKopf { display: grid; gap: 2px; padding-bottom: 10px; border-bottom: 1px solid #eee4dd; }
.swv__handyKopf span { font-size: 12px; color: #7a6d66; display: flex; align-items: center; gap: 6px; }
.swv__punktLive { width: 8px; height: 8px; border-radius: 50%; background: #2e9e5b; display: inline-block; }
.swv__chat { display: grid; gap: 8px; }
.swv__blase { margin: 0; padding: 9px 12px; border-radius: 16px 16px 16px 4px; background: #f3ece7; line-height: 1.4; max-width: 85%; justify-self: end; border-radius: 16px 16px 4px 16px; }
.swv__blase--ki { justify-self: start; background: #111; color: #fff; border-radius: 16px 16px 16px 4px; }
.swv__erfolg, .swv__toast { margin: 0; padding: 10px 12px; border-radius: 12px; background: #e3f1e6; color: #1d5b2c; font-weight: 700; font-size: 13px; }
.swv__klein { margin: 0; color: #7a6d66; font-size: 13px; }
.swv__tage, .swv__zeiten { display: grid; gap: 6px; }
.swv__tage { grid-template-columns: repeat(5, 1fr); }
.swv__zeiten { grid-template-columns: repeat(3, 1fr); }
.swv__tage span, .swv__zeiten span { text-align: center; padding: 8px 0; border-radius: 10px; border: 1px solid #eee4dd; font-size: 12px; font-weight: 600; }
.swv__tage .an, .swv__zeiten .an { background: #111; color: #fff; border-color: #111; }
.swv__knopf { display: block; text-align: center; padding: 12px; border-radius: 999px; background: #111; color: #fff; font-weight: 700; }

/* Tablet */
.swv__tablet {
  position: relative; width: min(520px, 100%); background: #111; border-radius: 28px; padding: 14px;
  box-shadow: 0 30px 60px -24px rgba(60,40,30,.4);
}
.swv__blatt { background: #fff; border-radius: 16px; padding: 22px; display: grid; gap: 10px; }
.swv__titel { font-size: 16px; }
.swv__zeile { display: block; height: 8px; border-radius: 4px; background: #efe7e1; }
.swv__zeile--kurz { width: 60%; }
.swv__haken { margin: 0; font-size: 14px; color: #1d5b2c; font-weight: 600; }
.swv__unterschriften { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 6px; }
.swv__unterschriften div { border: 1px dashed #d9c8bd; border-radius: 12px; padding: 6px 10px 8px; display: grid; }
.swv__unterschriften svg { width: 100%; height: 44px; }
.swv__unterschriften path { fill: none; stroke: #1f2a44; stroke-width: 2.2; stroke-linecap: round; }
.swv__unterschriften span { font-size: 12px; color: #1d5b2c; font-weight: 700; }
.swv__marke { position: absolute; right: -10px; bottom: -14px; background: #9a7b6c; color: #fff; font-weight: 700; font-size: 13px; padding: 8px 14px; border-radius: 999px; box-shadow: 0 10px 20px -10px rgba(0,0,0,.4); }
.swv__marke--klein { position: static; display: inline-block; justify-self: start; width: max-content; max-width: 100%; font-size: 12px; padding: 4px 10px; box-shadow: none; background: #4a3328; color: #fff; }

.swv__tablet--foto { display: grid; grid-template-columns: 1.2fr 1fr; gap: 10px; }
.swv__foto { position: relative; background: linear-gradient(160deg, #f6ede7, #ead9ce); border-radius: 16px; padding: 12px; }
.swv__foto svg { width: 100%; height: auto; display: block; }
.swv__gesicht { fill: #f8efe9; stroke: #c8ad9e; stroke-width: 2; }
.swv__linie { fill: none; stroke: #c8ad9e; stroke-width: 2; stroke-linecap: round; }
.swv__marken circle { fill: #9a7b6c; stroke: #fff; stroke-width: 2; }
.swv__etikett { position: absolute; background: #fff; border-radius: 8px; padding: 3px 8px; font-size: 11px; font-weight: 700; box-shadow: 0 4px 10px -4px rgba(0,0,0,.25); white-space: nowrap; }
.swv__seite { background: #fff; border-radius: 16px; padding: 14px; display: grid; align-content: start; gap: 6px; font-size: 13px; }
.swv__seite p { margin: 0; color: #444; padding: 6px 0; border-top: 1px solid #f0e7e1; }

/* Charge */
.swv__charge { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 14px; width: min(520px, 100%); }
.swv__etikettKarte { position: relative; background: #fff; border-radius: 14px; padding: 18px 16px; display: grid; gap: 4px; transform: rotate(-4deg); box-shadow: 0 20px 40px -20px rgba(60,40,30,.45); font-family: ui-monospace, Menlo, monospace; font-size: 14px; }
.swv__etikettKarte small { font-family: inherit; color: #7a6d66; }
.swv__scan { position: absolute; inset: -8px; border: 3px dashed #9a7b6c; border-radius: 18px; }
.swv__pfeil { font-size: 28px; font-weight: 700; color: #9a7b6c; }
.swv__formular { background: #fff; border-radius: 16px; padding: 16px; display: grid; gap: 4px; box-shadow: 0 20px 40px -20px rgba(60,40,30,.35); }
.swv__formular p { margin: 0; display: flex; justify-content: space-between; gap: 8px; padding: 8px 0; border-top: 1px solid #f0e7e1; font-size: 14px; }
.swv__formular span { color: #7a6d66; }
.swv__formular b { color: #1d5b2c; white-space: nowrap; }

/* Rechnung */
.swv__papier { position: relative; width: min(440px, 100%); background: #fff; border-radius: 6px; padding: 26px 24px 30px; display: grid; gap: 12px; box-shadow: 0 30px 60px -24px rgba(60,40,30,.4); transform: rotate(-1.5deg); }
.swv__tab p { margin: 0; display: grid; grid-template-columns: 64px 1fr 72px; gap: 8px; padding: 8px 0; border-top: 1px solid #f0e7e1; font-size: 14px; }
.swv__tab .kopf { font-weight: 700; border-top: 0; font-size: 12px; color: #7a6d66; }

@media (max-width: 520px) {
  .swv__charge { grid-template-columns: 1fr; justify-items: center; }
  .swv__pfeil { transform: rotate(90deg); }
  .swv__etikettKarte, .swv__formular { width: 80%; }
  .swv__tablet--foto { grid-template-columns: 1fr; }
  .swv__marke { right: 8px; }
}
</style>
