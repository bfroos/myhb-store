<template>
  <!-- myhb-os#1445: Startseiten-Teaser der kostenlosen Hautanalyse, bebildert
       (Benjamin 30.10.2026: Text plus Knopf war zu lieblos). Die Chips nennen
       nur, WAS die Analyse anschaut, keine Ergebnisse und keine Behandlung (HWG). -->
  <UiLayoutSectionBlock spacing="sibling">
    <section class="ha-teaser" data-track-placement="hautanalyse_cta">
      <figure class="ha-teaser__media">
        <img
          class="ha-teaser__img"
          :src="BILD.large"
          :srcset="`${BILD.large} 800w, ${BILD.original} 1600w`"
          sizes="(min-width: 900px) 50vw, 100vw"
          width="800"
          height="533"
          loading="lazy"
          decoding="async"
          alt="Frau macht ein Selfie mit dem Handy"
        />
        <span class="ha-teaser__frame" aria-hidden="true">
          <span class="ha-teaser__scan" />
        </span>
        <!-- Exploded View: Beim Scrollen loest sich der Gesichtsausschnitt in vier
             beschriftete Ebenen und setzt sich wieder zusammen. Reines CSS, siehe
             unten. Gleiche Bilddatei wie oben, daher kein zweiter Download. -->
        <div class="ha-teaser__layers" aria-hidden="true">
          <div
            v-for="ebene in EBENEN"
            :key="ebene.art"
            class="ha-teaser__layer"
            :class="`ha-teaser__layer--${ebene.art}`"
          >
            <div class="ha-teaser__sheet">
              <div class="ha-teaser__zoom">
                <img
                  :src="BILD.large"
                  :srcset="`${BILD.large} 800w, ${BILD.original} 1600w`"
                  sizes="(min-width: 900px) 50vw, 100vw"
                  width="800"
                  height="533"
                  loading="lazy"
                  decoding="async"
                  alt=""
                />
                <!-- viewBox = Bildausschnitt in Pixeln des 800er-Fotos, die
                     Markierungen sitzen dadurch genau auf dem Gesicht. -->
                <svg viewBox="360 64 224 320">
                  <template v-if="ebene.art === 'linien'">
                    <path v-for="d in LINIEN" :key="d" class="ha-teaser__linie" pathLength="1" :d="d" />
                  </template>
                  <template v-else-if="ebene.art === 'feuchtigkeit'">
                    <defs>
                      <radialGradient v-for="f in FELDER" :id="`${uid}-${f.id}`" :key="f.id">
                        <stop offset="0" :stop-color="f.farbe" stop-opacity="0.85" />
                        <stop offset="1" :stop-color="f.farbe" stop-opacity="0" />
                      </radialGradient>
                      <radialGradient :id="`${uid}-rand`">
                        <stop offset="0.6" stop-color="#fff" />
                        <stop offset="0.95" stop-color="#fff" stop-opacity="0" />
                      </radialGradient>
                      <mask :id="`${uid}-haut`" maskUnits="userSpaceOnUse" x="360" y="64" width="224" height="320">
                        <ellipse cx="470" cy="224" rx="106" ry="140" :fill="`url(#${uid}-rand)`" />
                        <ellipse cx="419" cy="210" rx="23" ry="10" transform="rotate(-4 419 210)" />
                        <ellipse cx="514" cy="193" rx="24" ry="11" transform="rotate(-14 514 193)" />
                        <ellipse cx="484" cy="295" rx="52" ry="17" transform="rotate(-11 484 295)" />
                      </mask>
                    </defs>
                    <g :mask="`url(#${uid}-haut)`">
                      <ellipse
                        v-for="f in FELDER"
                        :key="f.id"
                        :cx="f.x"
                        :cy="f.y"
                        :rx="f.rx"
                        :ry="f.ry"
                        :fill="`url(#${uid}-${f.id})`"
                      />
                    </g>
                    <path v-for="d in HOEHENLINIEN" :key="d" class="ha-teaser__hoehe" :d="d" />
                  </template>
                  <template v-else-if="ebene.art === 'poren'">
                    <path class="ha-teaser__poren" :d="POREN" />
                    <circle v-for="k in KREISE" :key="k[0]" class="ha-teaser__kontur" :cx="k[0]" :cy="k[1]" :r="k[2]" />
                  </template>
                  <template v-else>
                    <path class="ha-teaser__netz" :d="NETZ" />
                    <path class="ha-teaser__netzpunkte" :d="NETZPUNKTE" />
                  </template>
                </svg>
              </div>
            </div>
            <span class="ha-teaser__label">{{ ebene.name }}</span>
          </div>
        </div>
        <ul class="ha-teaser__chips" aria-label="Was die Analyse anschaut">
          <li v-for="chip in CHIPS" :key="chip">{{ chip }}</li>
        </ul>
      </figure>

      <div class="ha-teaser__body">
        <p class="ha-teaser__kicker">Neu · kostenlos</p>
        <h2 class="ha-teaser__title">Deine Hautanalyse per Selfie</h2>
        <ol class="ha-teaser__steps">
          <li><strong>Selfie machen</strong> in unserer App</li>
          <li><strong>Hautbild sehen</strong> in rund 30 Sekunden</li>
          <li><strong>Besprechen</strong> in einer kostenlosen Beratung bei uns</li>
        </ol>
        <UiAtomBaseButton
          class="ha-teaser__cta"
          as="a"
          :href="href"
          variant="secondary"
          size="lg"
        >
          Kostenlose Hautanalyse starten
        </UiAtomBaseButton>
        <p class="ha-teaser__hint">
          Mit kostenlosem Konto. KI-gestützt, ersetzt keine ärztliche Untersuchung.
        </p>
      </div>
    </section>
  </UiLayoutSectionBlock>
</template>

<script setup lang="ts">
import { hautanalyseDeeplink } from "#shared/hautanalyseCta";

/** Strapi-Mediathek, Datei 876 (Selfie-Motiv). */
const BILD = {
  large:
    "https://media.myhealthandbeauty.app/large_attractive_young_woman_holding_camera_stretched_hand_taking_selfie_making_her_photo_mobile_phone_smiling_standing_white_background_1_1f47acbb21.webp",
  original:
    "https://media.myhealthandbeauty.app/attractive_young_woman_holding_camera_stretched_hand_taking_selfie_making_her_photo_mobile_phone_smiling_standing_white_background_1_1f47acbb21.webp",
};
const EBENEN = [
  { art: "linien", name: "Linien" },
  { art: "feuchtigkeit", name: "Feuchtigkeit" },
  { art: "poren", name: "Poren" },
  { art: "hautbild", name: "Hautbild" },
] as const;
const CHIPS = EBENEN.map((ebene) => ebene.name);
const uid = useId();

// Markierungen in Pixelkoordinaten des 800 x 533 Fotos. Sie zeigen nur, WO die
// Analyse hinschaut, keine Messwerte. Bei einem neuen Foto hier neu setzen.
const LINIEN = [
  // Stirn
  "M400 141Q446 125 502 132",
  "M394 154Q446 139 510 146",
  "M404 167Q446 153 490 159",
  // Zornesfalte
  "M454 179Q451 189 455 199",
  "M466 177Q465 187 468 196",
  // Augenwinkel
  "M393 206L380 199",
  "M391 212L376 211",
  "M393 218L380 224",
  "M540 183L553 175",
  "M542 189L557 186",
  "M541 195L555 199",
  // unter den Augen
  "M402 223Q420 233 441 221",
  "M495 212Q517 216 535 202",
  // Nase zu Mund, Mundwinkel
  "M441 250Q427 266 423 287",
  "M506 246Q530 255 538 275",
  "M429 298Q424 306 429 314",
  "M534 285Q541 292 539 301",
];
const FELDER = [
  { id: "stirn", x: 452, y: 138, rx: 82, ry: 46, farbe: "#19c8d8" },
  { id: "nase", x: 472, y: 236, rx: 30, ry: 52, farbe: "#37e0c8" },
  { id: "wange-l", x: 406, y: 254, rx: 48, ry: 46, farbe: "#2b6cff" },
  { id: "wange-r", x: 538, y: 240, rx: 50, ry: 52, farbe: "#2b6cff" },
  { id: "kinn", x: 482, y: 336, rx: 56, ry: 28, farbe: "#19c8d8" },
];
// Hoehenlinien wie auf einer Landkarte, je Feld innen und aussen
const HOEHENLINIEN = [
  "M428 136Q440 124 462 126Q484 128 480 140Q470 152 448 150Q424 148 428 136Z",
  "M406 140Q420 112 462 112Q508 114 504 140Q486 164 448 163Q400 164 406 140Z",
  "M394 250Q400 238 412 242Q424 248 418 260Q408 270 398 264Q390 258 394 250Z",
  "M383 246Q394 226 416 230Q440 240 430 264Q414 286 394 276Q378 264 383 246Z",
  "M526 236Q534 222 546 228Q554 238 548 250Q538 258 530 250Q522 244 526 236Z",
  "M512 236Q522 210 548 212Q566 224 560 254Q548 274 530 266Q508 256 512 236Z",
  "M460 334Q482 326 502 332Q504 342 484 345Q464 344 460 334Z",
];
const POREN =
  "M471 248h0M471 235h0M464 237h0M485 246h0M479 243h0M460 250h0M462 223h0M480 230h0M468 260h0M479 257h0M467 229h0M465 244h0M478 221h0M458 236h0M473 227h0M480 249h0M472 255h0M485 240h0M465 253h0M488 234h0M486 227h0M485 252h0M484 221h0M490 243h0M402 249h0M391 247h0M421 239h0M409 261h0M419 264h0M405 257h0M417 233h0M408 252h0M420 252h0M423 247h0M428 243h0M397 238h0M424 257h0M410 238h0M401 264h0M394 260h0M415 255h0M414 243h0M428 250h0M396 254h0M404 234h0M406 244h0M414 267h0M397 246h0M546 233h0M523 222h0M553 240h0M539 213h0M543 238h0M533 239h0M516 241h0M538 223h0M546 247h0M518 225h0M538 235h0M529 220h0M522 235h0M539 245h0M540 229h0M515 233h0M522 241h0M526 214h0M523 247h0M546 220h0M530 245h0M532 252h0M534 216h0M533 232h0M554 229h0M539 251h0M463 153h0M474 149h0M470 136h0M468 125h0M481 127h0M450 138h0M484 138h0M435 141h0M441 155h0M491 138h0M463 132h0M486 130h0M474 132h0M439 147h0M455 142h0M485 149h0M447 157h0M456 148h0M439 137h0M429 152h0M430 124h0M454 134h0M480 330h0M481 338h0M490 335h0M468 337h0M476 343h0M488 344h0M502 331h0M462 332h0M502 338h0M495 332h0";
const KREISE = [
  [474, 240, 27],
  [410, 250, 25],
  [534, 232, 26],
] as const;
const NETZ =
  "M464 94L420 110M464 94L508 108M464 94L455 140M420 110L392 138M420 110L455 140M508 108L455 140M508 108L526 146M392 138L455 140M392 138L384 182M392 138L436 184M455 140L436 184M455 140L482 174M455 140L526 146M526 146L482 174M526 146L540 166M482 174L540 166M384 182L436 184M436 184L482 174M436 184L460 200M482 174L460 200M384 182L396 211M436 184L441 212M396 211L441 212M460 200L441 212M460 200L492 202M492 202L536 186M540 166L536 186M482 174L492 202M384 182L376 222M396 211L376 222M396 211L408 246M441 212L408 246M376 222L408 246M536 186L566 215M540 166L566 215M536 186L534 232M492 202L534 232M566 215L534 232M460 200L470 254M441 212L446 262M492 202L500 250M446 262L470 254M500 250L470 254M408 246L446 262M534 232L500 250M376 222L390 285M408 246L390 285M408 246L432 294M446 262L432 294M390 285L432 294M446 262L478 280M500 250L478 280M470 254L478 280M432 294L478 280M478 280L530 276M500 250L530 276M534 232L530 276M534 232L558 285M566 215L558 285M530 276L558 285M432 294L486 314M486 314L530 276M390 285L424 330M432 294L424 330M486 314L424 330M424 330L484 354M486 314L484 354M486 314L536 325M530 276L536 325M558 285L536 325M536 325L484 354";
const NETZPUNKTE =
  "M464 94h0M420 110h0M508 108h0M392 138h0M526 146h0M455 140h0M384 182h0M436 184h0M482 174h0M540 166h0M460 200h0M396 211h0M441 212h0M492 202h0M536 186h0M376 222h0M566 215h0M408 246h0M534 232h0M470 254h0M446 262h0M500 250h0M432 294h0M530 276h0M478 280h0M486 314h0M390 285h0M558 285h0M424 330h0M536 325h0M484 354h0";

const href = hautanalyseDeeplink("startseite", "startseite");
</script>

<style scoped>
.ha-teaser {
  display: grid;
  grid-template-columns: 1fr;
  overflow: hidden;
  /* clip statt hidden: hidden waere ein eigener Scroll-Container, dann liefe
     die Scroll-Animation des Bildes nicht mit der Seite. */
  overflow: clip;
  background: var(--color-gray-950, #0b0b0b);
  color: var(--color-white, #fff);
  border-radius: var(--border-radius-card, 24px);
}
@media (min-width: 900px) {
  .ha-teaser {
    grid-template-columns: 1.05fr 1fr;
  }
}

.ha-teaser__media {
  position: relative;
  /* Festes Seitenverhaeltnis wie das Foto: kein Zuschnitt, der Rahmen sitzt
     dadurch bei jeder Breite auf dem Gesicht. */
  align-self: center;
  margin: 0;
  aspect-ratio: 3 / 2;
  background: var(--color-gray-100, #f2f2f2);
}
.ha-teaser__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

/* Scan-Rahmen ums Gesicht: vier Ecken plus eine langsam laufende Linie. */
.ha-teaser__frame {
  position: absolute;
  left: 45%;
  top: 12%;
  width: 28%;
  height: 60%;
  --ecke: 22px;
  background:
    linear-gradient(#fff, #fff) left top / var(--ecke) 2px,
    linear-gradient(#fff, #fff) left top / 2px var(--ecke),
    linear-gradient(#fff, #fff) right top / var(--ecke) 2px,
    linear-gradient(#fff, #fff) right top / 2px var(--ecke),
    linear-gradient(#fff, #fff) left bottom / var(--ecke) 2px,
    linear-gradient(#fff, #fff) left bottom / 2px var(--ecke),
    linear-gradient(#fff, #fff) right bottom / var(--ecke) 2px,
    linear-gradient(#fff, #fff) right bottom / 2px var(--ecke);
  background-repeat: no-repeat;
  filter: drop-shadow(0 0 4px rgba(0, 0, 0, 0.35));
  overflow: hidden;
}
.ha-teaser__scan {
  position: absolute;
  left: 6%;
  right: 6%;
  top: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.9), transparent);
  animation: ha-scan 3.2s ease-in-out infinite alternate;
}
@keyframes ha-scan {
  from { top: 8%; }
  to { top: 92%; }
}
@media (prefers-reduced-motion: reduce) {
  .ha-teaser__scan { animation: none; top: 50%; }
}

.ha-teaser__chips {
  position: absolute;
  left: var(--space-300);
  right: var(--space-300);
  bottom: var(--space-300);
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-100);
  margin: 0;
  padding: 0;
  list-style: none;
}
.ha-teaser__chips li {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(6px);
  color: var(--color-gray-900, #111);
  font-size: var(--font-xs);
  font-weight: var(--font-bold);
  line-height: 1.4;
  white-space: nowrap;
}
@media (min-width: 600px) {
  .ha-teaser__chips {
    left: var(--space-400);
    bottom: var(--space-400);
    gap: var(--space-200);
  }
  .ha-teaser__chips li {
    padding: 6px 12px;
    font-size: var(--font-sm);
  }
}

/* Exploded View. Nur transform und opacity, kein JavaScript. Browser ohne
   scroll-gesteuerte Animationen und Nutzer mit reduzierter Bewegung sehen den
   Teaser wie bisher (Foto, Scan-Rahmen, Chips). */
.ha-teaser__layers {
  display: none;
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .ha-teaser__media {
      overflow: clip;
      view-timeline-name: --ha-foto;
      view-timeline-axis: block;
    }
    .ha-teaser__media::after {
      content: "";
      position: absolute;
      inset: 0;
      background: rgba(11, 11, 11, 0.78);
      opacity: 0;
      animation-name: ha-einblenden;
    }
    .ha-teaser__layers {
      position: absolute;
      inset: 0;
      z-index: 1;
      display: block;
      perspective: 1100px;
      pointer-events: none;
    }
    /* Startlage = Scan-Rahmen auf dem Gesicht; --x schiebt die Ebene an ihren Platz. */
    .ha-teaser__layer {
      position: absolute;
      left: 45%;
      top: 12%;
      width: 28%;
      height: 60%;
      opacity: 0;
      animation-name: ha-ebene;
    }
    .ha-teaser__layer--linien { --x: -162%; }
    .ha-teaser__layer--feuchtigkeit { --x: -76%; }
    .ha-teaser__layer--poren { --x: 10%; }
    .ha-teaser__layer--hautbild { --x: 95%; }

    /* Beschriftung erst, wenn die Ebenen auseinander sind (sonst ueberlappt sie). */
    .ha-teaser__label {
      animation-name: ha-beschriften;
    }

    .ha-teaser__zoom {
      animation-name: ha-zoom;
    }
    /* Markierungen erscheinen erst auf den geoeffneten Ebenen, Linien zeichnen sich. */
    .ha-teaser__zoom svg {
      animation-name: ha-beschriften;
    }
    .ha-teaser__linie {
      animation-name: ha-zeichnen;
    }

    .ha-teaser__frame,
    .ha-teaser__chips {
      animation-name: ha-ausblenden;
    }
    .ha-teaser__media::after,
    .ha-teaser__layer,
    .ha-teaser__label,
    .ha-teaser__zoom,
    .ha-teaser__zoom svg,
    .ha-teaser__linie,
    .ha-teaser__frame,
    .ha-teaser__chips {
      animation-duration: auto;
      animation-timing-function: ease-in-out;
      animation-fill-mode: both;
      animation-timeline: --ha-foto;
      animation-range: cover 20% cover 85%;
    }
  }
}
.ha-teaser__sheet {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 12px;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.45), 0 14px 30px rgba(0, 0, 0, 0.45);
}
.ha-teaser__zoom {
  position: absolute;
  inset: 0;
  transform-origin: 49% 49%;
}
/* Gleicher Ausschnitt wie der Scan-Rahmen: 45 % / 12 % / 28 % / 60 % des Fotos. */
.ha-teaser__zoom img {
  position: absolute;
  left: -160.71%;
  top: -20%;
  width: 357.14%;
  max-width: none;
  height: 166.67%;
  object-fit: cover;
}
.ha-teaser__zoom svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}
/* Foto etwas abdunkeln, damit die hellen Markierungen auf der Haut lesbar sind. */
.ha-teaser__layer--linien img,
.ha-teaser__layer--poren img {
  filter: brightness(0.62) saturate(0.7);
}
.ha-teaser__layer--feuchtigkeit img {
  filter: brightness(0.82) saturate(0.6);
}
.ha-teaser__linie {
  stroke: #7dffe3;
  stroke-width: 2.6;
  stroke-dasharray: 1;
}
.ha-teaser__kontur {
  stroke: rgba(255, 255, 255, 0.75);
  stroke-width: 1.4;
}
.ha-teaser__hoehe {
  stroke: rgba(220, 252, 255, 0.85);
  stroke-width: 1.1;
}
.ha-teaser__poren {
  stroke: #ffd98a;
  stroke-width: 3.4;
}
.ha-teaser__netz {
  stroke: rgba(255, 255, 255, 0.7);
  stroke-width: 1;
}
.ha-teaser__netzpunkte {
  stroke: #fff;
  stroke-width: 4;
}
/* Auf dem Desktop sind die Ebenen groesser, die Striche duerfen feiner sein. */
@media (min-width: 900px) {
  .ha-teaser__linie {
    stroke-width: 1.7;
  }
  .ha-teaser__poren {
    stroke-width: 2.4;
  }
  .ha-teaser__netz {
    stroke-width: 0.7;
  }
  .ha-teaser__netzpunkte {
    stroke-width: 3;
  }
}
.ha-teaser__label {
  position: absolute;
  top: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%);
  color: var(--color-white, #fff);
  font-size: var(--font-xs);
  font-weight: var(--font-bold);
  line-height: 1.4;
  white-space: nowrap;
}
@media (min-width: 600px) {
  .ha-teaser__label {
    font-size: var(--font-sm);
  }
}
@keyframes ha-ebene {
  0%, 8% { opacity: 0; transform: none; }
  14% { opacity: 1; transform: none; }
  38%, 66% { opacity: 1; transform: translateX(var(--x)) rotateY(-12deg) scale(0.83); }
  90% { opacity: 1; transform: none; }
  96%, 100% { opacity: 0; transform: none; }
}
@keyframes ha-einblenden {
  0%, 12% { opacity: 0; }
  34%, 70% { opacity: 1; }
  92%, 100% { opacity: 0; }
}
@keyframes ha-zoom {
  0%, 14% { transform: none; }
  38%, 66% { transform: scale(1.12); }
  90%, 100% { transform: none; }
}
@keyframes ha-zeichnen {
  0%, 34% { stroke-dashoffset: 1; }
  48%, 100% { stroke-dashoffset: 0; }
}
@keyframes ha-beschriften {
  0%, 32% { opacity: 0; }
  40%, 64% { opacity: 1; }
  71%, 100% { opacity: 0; }
}
@keyframes ha-ausblenden {
  0%, 10% { opacity: 1; }
  24%, 80% { opacity: 0; }
  94%, 100% { opacity: 1; }
}

.ha-teaser__body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: var(--space-400);
  padding: var(--space-card-pad);
}
@media (min-width: 900px) {
  .ha-teaser__body {
    gap: var(--space-500);
  }
}
.ha-teaser__kicker {
  margin: 0;
  font-size: var(--font-xs);
  font-weight: var(--font-bold);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-gray-300, #ccc);
}
.ha-teaser__title {
  margin: 0;
  font-size: var(--font-xl);
  font-weight: var(--font-bold);
  line-height: 1.15;
  hyphens: manual;
  overflow-wrap: normal;
}
@media (min-width: 600px) {
  .ha-teaser__title {
    font-size: var(--font-2xl);
  }
}
@media (min-width: 900px) {
  .ha-teaser__title {
    font-size: var(--font-3xl);
  }
}
.ha-teaser__steps {
  display: grid;
  gap: var(--space-300);
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: schritt;
}
.ha-teaser__steps li {
  position: relative;
  padding-left: 2.25rem;
  line-height: 1.5;
  color: var(--color-gray-200, #e5e5e5);
  counter-increment: schritt;
}
.ha-teaser__steps li::before {
  content: counter(schritt);
  position: absolute;
  left: 0;
  top: 0.1em;
  display: grid;
  place-items: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  border: 1.5px solid rgba(255, 255, 255, 0.55);
  color: var(--color-white, #fff);
  font-size: var(--font-xs);
  font-weight: var(--font-bold);
}
.ha-teaser__steps strong {
  color: var(--color-white, #fff);
}
/* Heller Knopf auf Schwarz statt Grau; auf dem Handy volle Breite. */
.ha-teaser__cta {
  --button-secondary-color-bg: var(--color-white, #fff);
  --button-secondary-color-bg-hover: var(--color-gray-200, #e5e5e5);
  --button-secondary-color-text: var(--color-black, #000);
  width: 100%;
  margin-top: var(--space-200);
}
@media (min-width: 600px) {
  .ha-teaser__cta {
    width: auto;
  }
}
.ha-teaser__hint {
  margin: 0;
  font-size: var(--font-xs);
  color: var(--color-gray-400, #999);
}
</style>
