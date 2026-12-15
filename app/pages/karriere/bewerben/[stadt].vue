<template>
  <!--
    Recruiting-Funnel Aerzte fuer Meta-Anzeigen, eine Seite je Stadt.
    Ersetzt den Perspective-Funnel recruiting.myhealthandbeauty.com/docs1 und
    folgt ihm Seite fuer Seite (Start mit erster Frage, "Warum MY",
    "Ein typischer Tag", Fragen, Kontakt). Look wie die Partnerpraxis-Seite
    (assets/css/partner-seite.css, Klassen .pp), Bilder vom eigenen Shooting.
    Ablauf (Schritt in der Adresse, Zwischenstand, Fortschritt) in
    useRecruitingFunnel. Die Bewerbung landet im Bewerber-Board der App.
    noindex: nur fuer Anzeigen-Traffic.
  -->
  <div class="pp rf">
    <div
      class="rf__fortschritt"
      role="progressbar"
      aria-label="Fortschritt deiner Bewerbung"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="fortschritt"
    >
      <span :style="{ width: `${fortschritt}%` }" />
    </div>

    <!-- ============ Seite 1: Start ============ -->
    <template v-if="schritt === 'start'">
      <section class="pp__hero rf__start">
        <div class="pp__breite pp__heroRaster">
          <div class="pp__heroText">
            <p class="pp__eyebrow">Arzt (m/w/d) · {{ stadt.name }} · Ohne Lebenslauf</p>
            <h1 tabindex="-1" data-rf-fokus>
              Bewirb dich in 2 Minuten als Arzt für ästhetische Medizin in {{ stadt.name }}
            </h1>
            <div ref="frageKarte" class="rf__frageKarte">
              <p class="rf__zaehler">Frage 1 von {{ FUNNEL_FRAGEN.length }} · ein Tipp genügt</p>
              <CareerFunnelFrage
                :frage="FUNNEL_FRAGEN[0]!"
                :antwort="antworten[FUNNEL_FRAGEN[0]!.id]"
                @gewaehlt="beantworte(FUNNEL_FRAGEN[0]!, $event)"
              />
            </div>
            <!-- Sterne unter der ersten Frage wie bei Perspective (fairer A/B-Test, 10.12.2026) -->
            <div class="rf__bewertung">
              <UiMoleculeReviewsBadge :source="ReviewSource.GOOGLE" :rating="5" />
              <!-- #307: Echtheitshinweis (§ 5b Abs. 3 UWG) an den Sternen -->
              <UiMoleculeReviewAuthenticityNote />
            </div>
            <p class="pp__lead">
              Festes Gehalt plus Provision. Du beantwortest ein paar kurze Fragen, dann ruft dich unser Recruiting an.
            </p>
          </div>
          <img class="pp__heroBild" v-bind="B.team" fetchpriority="high">
          <ul class="pp__fakten pp__vollbreit" role="list">
            <li><strong>2 Minuten</strong><span>dauert die Bewerbung</span></li>
            <li><strong>Kein Lebenslauf</strong><span>und kein Anschreiben nötig</span></li>
            <li><strong>Fix + Provision</strong><span>faire Vergütung</span></li>
            <li><strong>Max. 2 Wochen</strong><span>bis zur Entscheidung</span></li>
          </ul>
        </div>
      </section>

      <section class="pp__abschnitt">
        <div class="pp__breite pp__zwei pp__zwei--bild">
          <img class="pp__bild" v-bind="B.beratung" loading="lazy">
          <div>
            <p class="pp__eyebrow">Über MY</p>
            <h2>Gestalte die Zukunft der Schönheit mit uns.</h2>
            <div class="pp__text">
              <p>
                MY HEALTH &amp; BEAUTY ist das, was entsteht, wenn leidenschaftliche Menschen zusammenkommen, um
                ästhetische Behandlungen neu zu gestalten. Unsere Werte sind uns wichtig und spiegeln sich in
                allem wider, was wir tun.
              </p>
              <p>
                Wir glauben, dass jeder Zugang zu hochwertigen Beauty-Behandlungen haben sollte. Begleite uns auf
                unserer Mission, die Schönheitsbranche mit unserem Walk-in-Konzept zu verändern.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section class="pp__abschnitt pp__abschnitt--hell">
        <div class="pp__breite">
          <p class="pp__eyebrow">Deine Vorteile</p>
          <h2>Diese Vorteile erwarten dich</h2>
          <p class="pp__text pp__text--schmal">
            Wir suchen leidenschaftliche Menschen, denen Qualität und zufriedene Kunden am Herzen liegen. Bei uns
            erwartet dich eine Kultur der Innovation und Professionalität – mit dem Raum, den du brauchst, um dich
            fachlich und persönlich weiterzuentwickeln.
          </p>
          <img class="pp__band" v-bind="B.empfang" loading="lazy">
          <ul class="pp__karten pp__karten--drei" role="list">
            <li v-for="k in VORTEILE_START" :key="k.titel" class="pp__karte">
              <span class="rf__kachelIcon"><component :is="kachelIcon(k.titel)" :size="26" :stroke-width="1.6" aria-hidden="true" /></span>
              <h3>{{ k.titel }}</h3>
              <p>{{ k.text }}</p>
            </li>
          </ul>
          <div class="rf__mitte">
            <button type="button" class="pp__knopf rf__knopfZwei" @click="zurFrage">
              <span>Bewirb dich in nur 2 Minuten</span>
              <small>Ohne Anschreiben oder Lebenslauf</small>
            </button>
          </div>
        </div>
      </section>

      <section class="pp__abschnitt">
        <div class="pp__breite pp__zwei">
          <div>
            <p class="pp__eyebrow">Im Video</p>
            <h2>So arbeiten wir bei MY HEALTH &amp; BEAUTY</h2>
            <p class="pp__text">
              Mit unserem Walk-in-Konzept können Kunden während ihrer Mittagspause oder beim Shopping spontan zu uns
              kommen. Mehr Flexibilität und Zugänglichkeit in der Ästhetik – genau das bieten wir.
            </p>
          </div>
          <div class="rf__videos">
            <CareerFunnelVideo v-for="v in FUNNEL_VIDEOS" :id="v.id" :key="v.id" :titel="v.titel" :poster="v.poster" />
          </div>
        </div>
      </section>

      <section class="pp__abschnitt pp__abschnitt--puder">
        <div class="pp__breite">
          <p class="pp__eyebrow">So geht es weiter</p>
          <h2>In 6 Schritten ins Team</h2>
          <p class="pp__text pp__text--schmal">
            Unser Ziel ist es, den Bewerbungsprozess unkompliziert zu gestalten und auf maximal 2 Wochen zu verkürzen,
            damit wir gemeinsam herausfinden, ob wir gut zueinander passen.
          </p>
          <img class="pp__band" v-bind="B.gespraech" loading="lazy">
          <ol class="pp__schritte rf__schritte">
            <li v-for="k in SCHRITTE" :key="k.titel">
              <strong>{{ k.titel }}</strong>
              <span>{{ k.text }}</span>
            </li>
          </ol>
        </div>
      </section>

      <section class="pp__abschnitt">
        <div class="pp__breite">
          <p class="pp__eyebrow">Deine Lounge</p>
          <h2 v-if="stadt.neu">Unsere neue Lounge in {{ stadt.name }}: sei von Anfang an dabei</h2>
          <h2 v-else>Unsere Lounge in {{ stadt.name }}: ein moderner Wohlfühlort</h2>
          <p v-if="stadt.neu" class="pp__text pp__text--schmal">
            In {{ stadt.name }} eröffnen wir eine neue Lounge und bauen dafür jetzt das Team auf. Sie wird so
            eingerichtet wie unsere bestehenden Lounges: eine stilvolle Atmosphäre für entspannte und professionelle
            Behandlungen in bester Lage.
          </p>
          <p v-else class="pp__text pp__text--schmal">
            Unsere stilvoll eingerichteten Lounges bieten die perfekte Atmosphäre für entspannte und professionelle
            Behandlungen in bester Lage.
          </p>
          <img class="pp__band" v-bind="B.lounge" loading="lazy">
          <div class="rf__bildpaar">
            <img v-bind="B.sitzecke" loading="lazy">
            <img v-bind="B.spritze" loading="lazy">
          </div>
        </div>
      </section>

      <section class="pp__abschnitt pp__abschnitt--dunkel pp__mitte">
        <div class="pp__breite">
          <h2>Bewirb dich jetzt als Arzt (m/w/d) für ästhetische Medizin</h2>
          <p class="pp__text">
            Ein paar Fragen, deine Kontaktdaten, fertig. Unser Recruiting ruft dich an.
          </p>
          <button type="button" class="pp__knopf pp__knopf--hell rf__knopfZwei" @click="zurFrage">
            <span>Jetzt in 2 Minuten bewerben</span>
            <small>Ohne Anschreiben oder Lebenslauf</small>
          </button>
        </div>
      </section>
    </template>

    <!-- ============ Seite 2: Warum MY ============ -->
    <template v-else-if="schritt === 'warum'">
      <section class="pp__hero rf__info">
        <div class="pp__breite pp__heroRaster">
          <div class="pp__heroText">
            <div class="rf__kopf">
              <button type="button" class="rf__zurueck" @click="zurueck"><IconArrowLeft :size="18" aria-hidden="true" /> Zurück</button>
              <p class="rf__zaehler">Kurz zu uns</p>
            </div>
            <h1 tabindex="-1" data-rf-fokus>Warum du zu MY kommen solltest</h1>
            <p class="pp__lead">
              Ästhetische Medizin ohne Terminzwang: Kunden kommen spontan in die Lounge, du berätst und behandelst –
              in einem Team, das professionell und menschlich arbeitet.
            </p>
            <div class="pp__knoepfe rf__nurGross">
              <button type="button" class="pp__knopf" @click="weiter">Weiter <IconArrowRight :size="20" aria-hidden="true" /></button>
            </div>
          </div>
          <img class="pp__heroBild" v-bind="B.aerzte" fetchpriority="high">
        </div>
      </section>

      <section class="pp__abschnitt pp__abschnitt--hell">
        <div class="pp__breite">
          <p class="pp__eyebrow">Das bekommst du</p>
          <h2>Acht Gründe für MY HEALTH &amp; BEAUTY</h2>
          <ul class="pp__karten" role="list">
            <li v-for="k in VORTEILE_WARUM" :key="k.titel" class="pp__karte">
              <span class="rf__kachelIcon"><component :is="kachelIcon(k.titel)" :size="26" :stroke-width="1.6" aria-hidden="true" /></span>
              <h3>{{ k.titel }}</h3>
              <p>{{ k.text }}</p>
            </li>
          </ul>
        </div>
      </section>

      <section class="pp__abschnitt">
        <div class="pp__breite pp__zwei pp__zwei--bild">
          <div>
            <p class="pp__eyebrow">Über uns</p>
            <h2>Ästhetische Medizin so zugänglich wie ein Friseurbesuch</h2>
            <div class="pp__text">
              <p>
                Unsere Mission ist es, ästhetische und Wellness-Behandlungen für jeden zugänglich zu machen. Mit unserem
                Walk-in-Konzept haben wir bereits mehrere Lounges in deutschen Großstädten eröffnet<template
                  v-if="stadt.neu"
                > – als Nächstes kommt {{ stadt.name }} dazu –</template><template v-else> – darunter
                {{ stadt.name }} –</template> und ermöglichen Menschen hochwertige Behandlungen wie Botox, Hyaluronfiller,
                Mesotherapie und Vitamin-Infusionen ohne Terminvereinbarung.
              </p>
              <p>
                Wir wachsen kontinuierlich und eröffnen neue Standorte in ganz Deutschland. Jetzt suchen wir die
                richtigen Menschen, die mit uns die Zukunft der ästhetischen Medizin gestalten möchten.
              </p>
            </div>
          </div>
          <img class="pp__bild" v-bind="B.gruender" loading="lazy">
        </div>
      </section>

      <section class="pp__abschnitt pp__abschnitt--dunkel">
        <div class="pp__breite rf__zitat">
          <p class="pp__eyebrow">Unsere Vision</p>
          <blockquote>
            „In unseren modernen Lounges verbinden wir medizinische Exzellenz mit menschlicher Wärme und geben unseren
            Mitarbeitenden die Freiheit, ihr Bestes zu geben. Werde Teil eines Teams, das die Zukunft der ästhetischen
            Medizin neu definiert!“
          </blockquote>
          <p class="rf__autor">Michael Auf der Mauer, Gründer</p>
          <button type="button" class="pp__knopf pp__knopf--hell rf__nurGross" @click="weiter">Weiter <IconArrowRight :size="20" aria-hidden="true" /></button>
        </div>
      </section>

      <div class="rf__leiste">
        <button type="button" class="pp__knopf" @click="weiter">Weiter <IconArrowRight :size="20" aria-hidden="true" /></button>
      </div>
    </template>

    <!-- ============ Seite 3: Ein typischer Tag ============ -->
    <template v-else-if="schritt === 'tag'">
      <section class="pp__hero rf__info">
        <div class="pp__breite pp__heroRaster">
          <div class="pp__heroText">
            <div class="rf__kopf">
              <button type="button" class="rf__zurueck" @click="zurueck"><IconArrowLeft :size="18" aria-hidden="true" /> Zurück</button>
              <p class="rf__zaehler">Über die Rolle</p>
            </div>
            <h1 tabindex="-1" data-rf-fokus>Ein typischer Tag als Arzt bei MY</h1>
            <p class="pp__lead">
              Du arbeitest direkt mit unseren Kunden in {{ stadt.name }} und sorgst dafür, dass sie mit einem Lächeln
              unsere Lounge verlassen – ohne Terminzwang, mit professioneller Beratung und hochwertigen Behandlungen.
            </p>
            <div class="pp__knoepfe rf__nurGross">
              <button type="button" class="pp__knopf" @click="weiter">Finde heraus, ob wir zusammenpassen</button>
            </div>
          </div>
          <img class="pp__heroBild" v-bind="B.behandlung" fetchpriority="high">
        </div>
      </section>

      <section class="pp__abschnitt">
        <div class="pp__breite pp__zwei pp__zwei--bild">
          <div>
            <p class="pp__eyebrow">Was du tun wirst</p>
            <h2>Deine Aufgaben in der Lounge</h2>
            <ul class="pp__liste rf__aufgaben" role="list">
              <li v-for="a in AUFGABEN" :key="a.titel">
                <component :is="kachelIcon(a.titel)" class="rf__aufgabeIcon" :size="28" :stroke-width="1.6" aria-hidden="true" />
                <div><strong>{{ a.titel }}</strong><span>{{ a.text }}</span></div>
              </li>
            </ul>
          </div>
          <img class="pp__bild" v-bind="B.infusion" loading="lazy">
        </div>
      </section>

      <section class="pp__abschnitt pp__abschnitt--dunkel">
        <div class="pp__breite pp__zwei">
          <div>
            <p class="pp__eyebrow">Wer du bist</p>
            <h2>Das bringst du mit</h2>
          </div>
          <ul class="pp__haekchen" role="list">
            <li v-for="t in PROFIL" :key="t">{{ t }}</li>
          </ul>
        </div>
      </section>

      <section class="pp__abschnitt pp__abschnitt--puder">
        <div class="pp__breite pp__zwei pp__zwei--bild">
          <div>
            <p class="pp__eyebrow">Dein Team</p>
            <h2>Ein engagiertes Team aus medizinischen Experten</h2>
            <p class="pp__text">
              Unsere Mission ist es, hochwertige ästhetische Behandlungen für jeden zugänglich zu machen – ohne
              Terminzwang, dafür mit maximaler Flexibilität.
            </p>
            <button type="button" class="pp__knopf rf__nurGross" @click="weiter">Finde heraus, ob wir zusammenpassen</button>
          </div>
          <img class="pp__bild" v-bind="B.team" loading="lazy">
        </div>
      </section>

      <div class="rf__leiste">
        <button type="button" class="pp__knopf" @click="weiter">Finde heraus, ob wir zusammenpassen</button>
      </div>
    </template>

    <!-- ============ Fragen ============ -->
    <section v-else-if="frageIndex > 0" class="pp__hero rf__fokus">
      <div class="pp__breite">
        <div class="rf__buehne">
          <div class="rf__kopf">
            <button type="button" class="rf__zurueck" @click="zurueck"><IconArrowLeft :size="18" aria-hidden="true" /> Zurück</button>
            <p class="rf__zaehler" aria-live="polite">Frage {{ frageIndex + 1 }} von {{ FUNNEL_FRAGEN.length }}</p>
          </div>
          <Transition name="rf-wechsel" mode="out-in">
            <CareerFunnelFrage
              :key="frageIndex"
              :frage="FUNNEL_FRAGEN[frageIndex]!"
              :antwort="antworten[FUNNEL_FRAGEN[frageIndex]!.id]"
              tag="h1"
              fokus
              @gewaehlt="beantworte(FUNNEL_FRAGEN[frageIndex]!, $event)"
            />
          </Transition>
        </div>
      </div>
    </section>

    <!-- ============ Kontakt ============ -->
    <section v-else class="pp__hero rf__fokus">
      <div class="pp__breite">
        <div class="rf__buehne rf__buehne--kontakt">
          <div v-if="!erfolg" class="rf__kopf">
            <button type="button" class="rf__zurueck" @click="zurueck"><IconArrowLeft :size="18" aria-hidden="true" /> Zurück</button>
          </div>
          <CareerFunnelKontakt
            rolle="arzt"
            :stadt="stadt"
            :form="form"
            :antworten="antworten"
            :tracking="tracking"
            :erfolg="erfolg"
            ein-namensfeld
            :naechste-schritte="SCHRITTE.slice(1, 3)"
            @gesendet="abgeschlossen"
            @frage-offen="zurOffenenFrage"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { IconArrowLeft, IconArrowRight } from "@tabler/icons-vue";
import { kachelIcon } from "~/lib/recruitingFunnelIcons";
import { ReviewSource } from "~/lib/strapi/dto/enums";
import { FUNNEL_FRAGEN, stadtAusSlug, trackingAusQuery } from "#shared/recruitingFunnel";
import {
  AUFGABEN,
  FUNNEL_BILDER as B,
  FUNNEL_VIDEOS,
  PROFIL,
  SCHRITTE,
  VORTEILE_START,
  VORTEILE_WARUM,
} from "#shared/recruitingFunnelInhalt";

definePageMeta({ layout: "landing" });

const route = useRoute();
const gefunden = stadtAusSlug(String(route.params.stadt ?? ""));
if (!gefunden) {
  throw createError({ statusCode: 404, statusMessage: "Not found", fatal: true });
}
const stadt = gefunden;

useHead({
  title: `Arzt (m/w/d) in ${stadt.name} – Ästhetische Medizin | MY HEALTH & BEAUTY`,
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});

// Kampagne aus dem Anzeigenlink merken, bevor jemand weiterklickt.
const tracking = trackingAusQuery(route.query as Record<string, unknown>);

const {
  schritt,
  frageIndex,
  fortschritt,
  erfolg,
  antworten,
  form,
  weiter,
  zurueck,
  beantworte,
  zurOffenenFrage,
  abgeschlossen,
} = useRecruitingFunnel({
  rolle: "arzt",
  stadt,
  fragen: FUNNEL_FRAGEN,
  infoSeiten: ["warum", "tag"],
});

/* Die Knoepfe weiter unten fuehren zur ersten Frage, nicht nur nach oben. */
const frageKarte = ref<HTMLElement | null>(null);
function zurFrage() {
  const karte = frageKarte.value;
  if (!karte) return;
  const ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  karte.scrollIntoView({ behavior: ruhig ? "auto" : "smooth", block: "center" });
  karte.querySelector<HTMLElement>(".rf__option")?.focus({ preventScroll: true });
}
</script>

<style src="~/assets/css/partner-seite.css"></style>
<style src="~/assets/css/recruiting-funnel.css"></style>
