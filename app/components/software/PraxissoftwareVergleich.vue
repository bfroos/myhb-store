<template>
  <div class="pvg">
    <div class="pvg__eingabe">
      <div v-for="f in FELDER" :key="f.id" class="pvg__feld">
        <span class="pvg__label">{{ f.name }}</span>
        <div class="pvg__stepper">
          <button type="button" :aria-label="`${f.name}: eins weniger`" :disabled="team[f.id] <= f.min" @click="team[f.id] = Math.max(f.min, team[f.id] - 1)">−</button>
          <input v-model.number="team[f.id]" type="number" :min="f.min" max="50" inputmode="numeric" :aria-label="f.name">
          <button type="button" :aria-label="`${f.name}: eins mehr`" :disabled="team[f.id] >= 50" @click="team[f.id] = Math.min(50, team[f.id] + 1)">+</button>
        </div>
      </div>
      <div class="pvg__feld">
        <span class="pvg__label">MYHB-Stufe</span>
        <div class="pvg__schalter" role="group" aria-label="MYHB-Stufe">
          <button v-for="s in STUFEN" :key="s.id" type="button" :class="{ 'pvg__an': stufe === s.id }" :aria-pressed="stufe === s.id" @click="stufe = s.id">{{ s.name }}</button>
        </div>
      </div>
    </div>

    <p class="pvg__plus" aria-live="polite">
      <template v-if="plus">Mit MYHB sparst du im ersten Jahr {{ plusText }}</template>
      <template v-else>Deine Kosten im ersten Jahr, mit Einrichtung</template>
    </p>

    <ul class="pvg__karten" role="list">
      <li v-for="a in angebote" :key="a.id" class="pvg__karte" :class="{ 'pvg__karte--wir': a.id === 'myhb' }">
        <p class="pvg__name">{{ a.name }}</p>
        <p class="pvg__jahr">{{ a.ab ? "ab " : "" }}{{ euro(a.erstesJahr!) }}</p>
        <p class="pvg__unter">im ersten Jahr</p>
        <dl class="pvg__werte">
          <div><dt>Im Monat</dt><dd>{{ a.ab ? "ab " : "" }}{{ euro(a.monat!) }}</dd></div>
          <div><dt>Einrichtung</dt><dd>{{ a.einrichtung ? euro(a.einrichtung) : "keine" }}</dd></div>
          <div><dt>Laufzeit</dt><dd>{{ a.laufzeit }}</dd></div>
          <div><dt>Tarif</dt><dd>{{ a.tarif }}</dd></div>
        </dl>
        <p v-if="a.hinweise.length" class="pvg__hinweis">{{ a.hinweise.join(" ") }}</p>
      </li>
    </ul>
    <section class="pvg__eigen" aria-labelledby="pvg-eigen-titel">
      <h3 id="pvg-eigen-titel" class="pvg__eigen-titel">Was zahlst du heute im Monat?</h3>
      <p class="pvg__klein">Alle Felder sind freiwillig. Trag nur ein, was du heute wirklich zahlst, netto im Monat. Die Beträge bleiben in deinem Browser.</p>
      <div class="pvg__eigen-felder">
        <label v-for="f in EIGENE_FELDER" :key="f.id" class="pvg__eigen-feld">
          <span class="pvg__label">{{ f.name }}</span>
          <span class="pvg__euro">
            <input v-model="eigene.betraege[f.id]" type="text" inputmode="decimal" :aria-label="`${f.name} in Euro im Monat`">
            <span aria-hidden="true">€</span>
          </span>
        </label>
        <div class="pvg__eigen-feld pvg__eigen-feld--abrechnung">
          <span class="pvg__label">Abrechnung</span>
          <div class="pvg__schalter" role="group" aria-label="Abrechnung angeben als">
            <button type="button" :class="{ 'pvg__an': !eigene.abrechnungAlsProzent }" :aria-pressed="!eigene.abrechnungAlsProzent" @click="eigene.abrechnungAlsProzent = false">Betrag</button>
            <button type="button" :class="{ 'pvg__an': eigene.abrechnungAlsProzent }" :aria-pressed="eigene.abrechnungAlsProzent" @click="eigene.abrechnungAlsProzent = true">Prozent vom Umsatz</button>
          </div>
          <span v-if="!eigene.abrechnungAlsProzent" class="pvg__euro">
            <input v-model="eigene.betraege.abrechnung" type="text" inputmode="decimal" aria-label="Abrechnung in Euro im Monat">
            <span aria-hidden="true">€</span>
          </span>
          <div v-else class="pvg__zwei">
            <span class="pvg__euro">
              <input v-model="eigene.abrechnungProzent" type="text" inputmode="decimal" aria-label="Abrechnung in Prozent">
              <span aria-hidden="true">%</span>
            </span>
            <span class="pvg__euro">
              <input v-model="eigene.privatumsatz" type="text" inputmode="decimal" placeholder="Privatumsatz" aria-label="Privatumsatz in Euro im Monat">
              <span aria-hidden="true">€</span>
            </span>
          </div>
          <p class="pvg__hinweis">{{ ABRECHNUNG_HINWEIS }}</p>
        </div>
      </div>
      <dl v-if="!eigenerVergleich.leer" class="pvg__eigen-ergebnis" aria-live="polite">
        <div><dt>Heute im Jahr</dt><dd>{{ euro(eigenerVergleich.heuteJahr) }}</dd></div>
        <div><dt>Mit MYHB im Jahr</dt><dd>{{ euro(eigenerVergleich.myhbJahr) }}</dd></div>
        <div class="pvg__eigen-unterschied">
          <dt>Unterschied</dt>
          <dd>{{ unterschiedText }}</dd>
        </div>
      </dl>
    </section>

    <p class="pvg__klein">Alle Preise netto. Erstes Jahr = 12 Monatspreise plus Einrichtung. Preise der anderen Anbieter laut deren Preisseiten (Quellen unten).</p>
  </div>
</template>

<script setup lang="ts">
/**
 * Vergleichsrechner (E34): Aufstellung eingeben, Kosten je Anbieter sehen.
 * Rechnet mit vergleiche() aus shared/praxissoftwareVergleich.ts; dort stehen
 * die belegten Wettbewerberpreise. Regeln: docs/praxissoftware-auftritt.md.
 * Aufbau: Eingabe als eine Leiste oben, darunter je Anbieter eine Karte.
 */
import { SW_PREISE, euro, type Stufe } from "#shared/praxissoftware";
import { ersparnis, vergleiche, type Aufstellung } from "#shared/praxissoftwareVergleich";
import { ABRECHNUNG_HINWEIS, KOSTEN_FELDER, vergleichEigeneKosten, type EigeneKosten } from "#shared/praxissoftwareEigeneKosten";

const FELDER: { id: keyof Aufstellung; name: string; min: number }[] = [
  { id: "aerzte", name: "Ärzte", min: 1 },
  { id: "helfer", name: "Arzthelfer", min: 0 },
  { id: "buero", name: "Bürokräfte", min: 0 },
];
const STUFEN = (["pro", "basis"] as Stufe[]).map((id) => ({ id, name: SW_PREISE.stufen[id].name }));

const team = reactive<Aufstellung>({ aerzte: 1, helfer: 2, buero: 1 });
const stufe = ref<Stufe>("pro");

const angebote = computed(() => vergleiche(team, stufe.value));
const plus = computed(() => ersparnis(angebote.value));
const plusText = computed(() => {
  const p = plus.value!;
  const ab = angebote.value.find((a) => a.name === p.gegen)?.ab;
  return `${ab ? "mindestens " : ""}${euro(p.betrag)} gegenüber ${p.gegen}.`;
});

// myhb-os#4058: eigene heutige Kosten. Felder starten leer, nichts wird geschätzt.
const EIGENE_FELDER = KOSTEN_FELDER.filter((f) => f.id !== "abrechnung");
const eigene = reactive<EigeneKosten & { betraege: Record<string, string> }>({
  betraege: { software: "", buchung: "", formulare: "", abrechnung: "", sonstiges: "" },
  abrechnungAlsProzent: false,
  abrechnungProzent: "",
  privatumsatz: "",
});
const eigenerVergleich = computed(() =>
  vergleichEigeneKosten(eigene, angebote.value.find((a) => a.id === "myhb")!.erstesJahr ?? 0));
const unterschiedText = computed(() => {
  const u = eigenerVergleich.value.unterschied;
  if (u > 0) return `${euro(u)} weniger mit MYHB`;
  if (u < 0) return `${euro(-u)} mehr mit MYHB`;
  return "gleich viel";
});

const { trackEvent } = useGoogleAnalytics();
let eigeneGemeldet = false;
watch(() => eigenerVergleich.value.felder, (felder) => {
  if (eigeneGemeldet || felder === 0) return;
  eigeneGemeldet = true;
  // Nur dass gerechnet wurde, nie die Beträge.
  trackEvent("software_vergleich_eigene_kosten", { event_category: "engagement" });
});
let gemeldet = false;
watch([team, stufe], () => {
  if (gemeldet) return;
  gemeldet = true;
  trackEvent("software_vergleich", { event_category: "engagement" });
}, { deep: true });
</script>

<style scoped>
.pvg { display: grid; gap: 20px; }
.pvg__eingabe { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 16px 24px; background: #fff; border: 1px solid var(--pp-linie, #e8dcd4); border-radius: 20px; padding: 20px 24px; }
.pvg__feld { display: grid; gap: 8px; align-content: start; }
.pvg__label { font-weight: 700; font-size: 15px; }
.pvg__stepper { display: flex; align-items: center; gap: 8px; }
.pvg__stepper button { flex: none; width: 40px; height: 40px; border-radius: 999px; border: 2px solid #111; background: #fff; font-size: 20px; line-height: 1; cursor: pointer; }
.pvg__stepper button:disabled { opacity: .3; cursor: default; }
.pvg__stepper input { width: 56px; height: 40px; text-align: center; font-size: 19px; font-weight: 700; border: 1px solid var(--pp-linie, #e8dcd4); border-radius: 10px; }
.pvg__schalter { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; background: var(--pp-hell, #faf7f4); border-radius: 999px; padding: 4px; }
.pvg__schalter button { border: 0; background: transparent; border-radius: 999px; padding: 9px 12px; font-weight: 600; cursor: pointer; }
.pvg__schalter .pvg__an { background: #111; color: #fff; }
.pvg__plus { margin: 4px 0 0; font-size: clamp(22px, 3vw, 30px); font-weight: 700; line-height: 1.2; }
.pvg__karten { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; }
@media (min-width: 820px) { .pvg__karten { grid-template-columns: repeat(3, 1fr); } }
.pvg__karte { background: #fff; border: 1px solid var(--pp-linie, #e8dcd4); border-radius: 18px; padding: 20px; display: grid; gap: 4px; align-content: start; }
.pvg__karte--wir { border: 2px solid #111; }
.pvg__name { margin: 0; font-weight: 700; font-size: 18px; }
.pvg__jahr { margin: 6px 0 0; font-size: clamp(28px, 3.4vw, 36px); font-weight: 800; line-height: 1.1; }
.pvg__unter { margin: 0 0 10px; color: var(--pp-leise, #666); font-size: 14px; }
.pvg__werte { margin: 0; display: grid; gap: 6px; border-top: 1px solid var(--pp-linie, #e8dcd4); padding-top: 12px; }
.pvg__werte div { display: flex; justify-content: space-between; gap: 12px; font-size: 15px; }
.pvg__werte dt { color: var(--pp-leise, #666); }
.pvg__werte dd { margin: 0; font-weight: 600; text-align: right; }
.pvg__hinweis { margin: 8px 0 0; color: var(--pp-leise, #666); font-size: 13px; line-height: 1.45; }
.pvg__klein { margin: 0; color: var(--pp-leise, #666); font-size: 14px; line-height: 1.45; }
.pvg__eigen { display: grid; gap: 12px; background: #fff; border: 1px solid var(--pp-linie, #e8dcd4); border-radius: 20px; padding: 20px 24px; }
.pvg__eigen-titel { margin: 0; font-size: 20px; font-weight: 700; }
.pvg__eigen-felder { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px 24px; }
.pvg__eigen-feld { display: grid; gap: 8px; align-content: start; }
.pvg__eigen-feld--abrechnung { grid-column: 1 / -1; max-width: 520px; }
.pvg__euro { display: flex; align-items: center; gap: 6px; }
.pvg__euro input { width: 100%; max-width: 160px; height: 40px; padding: 0 10px; font-size: 17px; border: 1px solid var(--pp-linie, #e8dcd4); border-radius: 10px; }
.pvg__zwei { display: flex; flex-wrap: wrap; gap: 10px; }
.pvg__eigen-ergebnis { margin: 4px 0 0; display: grid; gap: 6px; border-top: 1px solid var(--pp-linie, #e8dcd4); padding-top: 12px; }
.pvg__eigen-ergebnis div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; font-size: 16px; }
.pvg__eigen-ergebnis dt { color: var(--pp-leise, #666); }
.pvg__eigen-ergebnis dd { margin: 0; font-weight: 700; text-align: right; }
.pvg__eigen-unterschied { font-size: 18px; }
</style>
