<template>
  <div class="pvg">
    <div class="pvg__eingabe">
      <h2 class="pvg__titel">Wie ist deine Praxis aufgestellt?</h2>
      <div v-for="f in FELDER" :key="f.id" class="pvg__zeile">
        <span class="pvg__label">{{ f.name }}</span>
        <div class="pvg__stepper">
          <button type="button" :aria-label="`${f.name}: eins weniger`" :disabled="team[f.id] <= f.min" @click="team[f.id] = Math.max(f.min, team[f.id] - 1)">−</button>
          <input v-model.number="team[f.id]" type="number" :min="f.min" max="50" inputmode="numeric" :aria-label="f.name">
          <button type="button" :aria-label="`${f.name}: eins mehr`" :disabled="team[f.id] >= 50" @click="team[f.id] = Math.min(50, team[f.id] + 1)">+</button>
        </div>
      </div>
      <div class="pvg__schalter" role="group" aria-label="MYHB-Stufe">
        <button v-for="s in STUFEN" :key="s.id" type="button" :class="{ 'pvg__an': stufe === s.id }" :aria-pressed="stufe === s.id" @click="stufe = s.id">{{ s.name }}</button>
      </div>
      <p class="pvg__klein">{{ STUFEN.find((s) => s.id === stufe)!.kurz }}</p>
    </div>

    <div class="pvg__ergebnis" aria-live="polite">
      <p v-if="plus" class="pvg__plus">Mit MYHB sparst du im ersten Jahr {{ plusText }}</p>
      <p v-else class="pvg__plus pvg__plus--leise">So viel kostet deine Praxis im ersten Jahr</p>

      <ol class="pvg__liste">
        <li v-for="a in angebote" :key="a.id" class="pvg__karte" :class="{ 'pvg__karte--wir': a.id === 'myhb' }">
          <div class="pvg__kopf">
            <strong>{{ a.name }}</strong>
            <span class="pvg__jahr">{{ a.erstesJahr == null ? "Preis auf Anfrage" : (a.ab ? "ab " : "") + euro(a.erstesJahr) }}</span>
          </div>
          <div class="pvg__balken" aria-hidden="true"><span :style="{ width: breite(a) }" /></div>
          <p class="pvg__details">
            <template v-if="a.monat != null">{{ a.ab ? "ab " : "" }}{{ euro(a.monat) }} im Monat · Einrichtung {{ a.einrichtung ? euro(a.einrichtung) : "keine" }} · {{ a.laufzeit }}</template>
            <template v-else>{{ a.laufzeit }}</template>
          </p>
          <p class="pvg__tarif">{{ a.tarif }}. {{ a.hinweise.join(" ") }}</p>
        </li>
      </ol>
      <p class="pvg__klein">Erstes Jahr = 12 Monatspreise plus Einrichtung, netto. Preise der anderen Anbieter laut deren Preisseiten, Stand {{ VERGLEICH_STAND }}.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Vergleichsrechner (E34): Aufstellung eingeben, Kosten je Anbieter sehen.
 * Rechnet mit vergleiche() aus shared/praxissoftwareVergleich.ts; dort stehen
 * die belegten Wettbewerberpreise. Regeln: docs/praxissoftware-auftritt.md.
 */
import { SW_PREISE, euro, type Stufe } from "#shared/praxissoftware";
import { VERGLEICH_STAND, ersparnis, vergleiche, type Aufstellung } from "#shared/praxissoftwareVergleich";

const FELDER: { id: keyof Aufstellung; name: string; min: number }[] = [
  { id: "aerzte", name: "Ärzte", min: 1 },
  { id: "helfer", name: "Arzthelfer", min: 0 },
  { id: "buero", name: "Bürokräfte", min: 0 },
];
const STUFEN = (["pro", "basis"] as Stufe[]).map((id) => ({ id, name: `MYHB ${SW_PREISE.stufen[id].name}`, kurz: SW_PREISE.stufen[id].kurz }));

const team = reactive<Aufstellung>({ aerzte: 1, helfer: 2, buero: 1 });
const stufe = ref<Stufe>("pro");

const angebote = computed(() =>
  [...vergleiche(team, stufe.value)].sort((a, b) => (a.erstesJahr ?? Infinity) - (b.erstesJahr ?? Infinity)),
);
const plus = computed(() => ersparnis(angebote.value));
const plusText = computed(() => {
  const p = plus.value!;
  const nuvaAb = angebote.value.find((a) => a.name === p.gegen)?.ab;
  return `${nuvaAb ? "mindestens " : ""}${euro(p.betrag)} gegenüber ${p.gegen}.`;
});
const hoechster = computed(() => Math.max(...angebote.value.map((a) => a.erstesJahr ?? 0), 1));
const breite = (a: { erstesJahr: number | null }) => (a.erstesJahr == null ? "0%" : `${Math.max(4, (a.erstesJahr / hoechster.value) * 100)}%`);

const { trackEvent } = useGoogleAnalytics();
let gemeldet = false;
watch([team, stufe], () => {
  if (gemeldet) return;
  gemeldet = true;
  trackEvent("software_vergleich", { event_category: "engagement" });
}, { deep: true });
</script>

<style scoped>
.pvg { display: grid; gap: 24px; align-items: start; }
@media (min-width: 900px) { .pvg { grid-template-columns: minmax(280px, 380px) 1fr; gap: 40px; } }
.pvg__eingabe { display: grid; gap: 14px; background: #fff; border: 1px solid var(--pp-linie, #e8dcd4); border-radius: 20px; padding: clamp(20px, 3vw, 28px); }
.pvg__titel { margin: 0 0 4px; font-size: clamp(20px, 2.6vw, 24px); }
.pvg__zeile { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.pvg__label { font-weight: 600; font-size: 17px; }
.pvg__stepper { display: flex; align-items: center; gap: 6px; }
.pvg__stepper button { width: 40px; height: 40px; border-radius: 999px; border: 2px solid #111; background: #fff; font-size: 20px; line-height: 1; cursor: pointer; }
.pvg__stepper button:disabled { opacity: .3; cursor: default; }
.pvg__stepper input { width: 56px; height: 40px; text-align: center; font-size: 19px; font-weight: 700; border: 1px solid var(--pp-linie, #e8dcd4); border-radius: 10px; }
.pvg__schalter { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: var(--pp-hell, #faf7f4); border-radius: 999px; padding: 4px; margin-top: 6px; }
.pvg__schalter button { border: 0; background: transparent; border-radius: 999px; padding: 10px; font-weight: 600; cursor: pointer; }
.pvg__schalter .pvg__an { background: #111; color: #fff; }
.pvg__klein { margin: 0; color: var(--pp-leise, #666); font-size: 14px; line-height: 1.45; }
.pvg__ergebnis { display: grid; gap: 14px; }
.pvg__plus { margin: 0; font-size: clamp(22px, 3vw, 30px); font-weight: 700; line-height: 1.2; }
.pvg__plus--leise { font-size: clamp(18px, 2.4vw, 22px); }
.pvg__liste { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.pvg__karte { background: #fff; border: 1px solid var(--pp-linie, #e8dcd4); border-radius: 16px; padding: 14px 18px; display: grid; gap: 6px; }
.pvg__karte--wir { border: 2px solid #111; }
.pvg__kopf { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.pvg__kopf strong { font-size: 18px; }
.pvg__jahr { font-size: 20px; font-weight: 700; white-space: nowrap; }
.pvg__balken { height: 8px; background: var(--pp-hell, #f3ede8); border-radius: 999px; overflow: hidden; }
.pvg__balken span { display: block; height: 100%; background: #b9a99c; border-radius: 999px; transition: width .3s; }
.pvg__karte--wir .pvg__balken span { background: #111; }
.pvg__details { margin: 0; font-size: 15px; }
.pvg__tarif { margin: 0; color: var(--pp-leise, #666); font-size: 14px; line-height: 1.45; }
</style>
