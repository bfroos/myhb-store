<template>
  <div class="swr" aria-labelledby="swr-titel">
    <h2 id="swr-titel" class="swr__titel">Wie viele Nutzer hat deine Praxis?</h2>
    <p class="swr__hinweis">Nutzer sind alle Personen mit eigenem Zugang: Ärzte, Kundenberater, Verwaltung. Kunden zählen nicht.</p>

    <div class="swr__zeile">
      <button type="button" class="swr__plusminus" aria-label="Einen Nutzer weniger" :disabled="nutzer <= 1" @click="nutzer = Math.max(1, nutzer - 1)">−</button>
      <label class="swr__zahl">
        <span class="swr__sr">Anzahl Nutzer</span>
        <input v-model.number="nutzer" type="number" min="1" max="200" inputmode="numeric">
      </label>
      <button type="button" class="swr__plusminus" aria-label="Einen Nutzer mehr" :disabled="nutzer >= 200" @click="nutzer = Math.min(200, nutzer + 1)">+</button>
      <span class="swr__einheit">Nutzer</span>
    </div>

    <fieldset class="swr__gruppe">
      <legend>Vertrag</legend>
      <div class="swr__abo">
        <label v-for="a in ABOS" :key="a.id" class="swr__wahl swr__wahl--klein" :class="{ 'swr__wahl--an': abo === a.id }">
          <input v-model="abo" type="radio" name="swr-abo" :value="a.id">
          <span><strong>{{ a.name }}</strong></span>
        </label>
      </div>
    </fieldset>

    <fieldset class="swr__gruppe">
      <legend>Stufe</legend>
      <label v-for="s in STUFEN" :key="s.id" class="swr__wahl" :class="{ 'swr__wahl--an': stufe === s.id }">
        <input v-model="stufe" type="radio" name="swr-stufe" :value="s.id">
        <span><strong>{{ s.name }}</strong> · {{ euro(nutzerpreis(s.id, abo)) }} je Nutzer<em v-if="s.id === 'pro'" class="swr__empfohlen">Empfohlen</em></span>
        <small>{{ s.kurz }}</small>
      </label>
    </fieldset>

    <fieldset class="swr__gruppe">
      <legend>Zusatzmodule je Praxis</legend>
      <label v-for="m in MODULE" :key="m.id" class="swr__haken">
        <input v-model="module" type="checkbox" :value="m.id">
        <span>{{ m.name }} · {{ m.preis }}{{ m.einrichtung ? `, einmalig ${m.einrichtung} Einrichtung` : "" }}{{ m.verbrauch ? " plus Verbrauch" : "" }}</span>
      </label>
      <p class="swr__klein">KI-Telefon gibt es als Zusatz, nur zusammen mit der Software. Den Preis nennen wir dir im Angebot.</p>
    </fieldset>

    <div class="swr__ergebnis" aria-live="polite">
      <span>Deine Praxis im Monat</span>
      <strong>{{ euro(ergebnis.summe) }}</strong>
      <small>
        netto, zzgl. 19 % USt.
        <template v-if="ergebnis.mindestGreift"> Der Mindestbetrag von {{ PREIS.mindest }} je Praxis greift.</template>
        <template v-if="module.some((k) => SW_PREISE.module[k].verbrauch)"> Plus Verbrauch für Minuten und Nachrichten.</template>
        {{ abo === "jahr" ? "Im Jahresabo." : "Monatlich kündbar." }}
        <template v-if="ergebnis.einrichtung"> Einmalig {{ euro(ergebnis.einrichtung) }} Einrichtung für die Praxis-Website.</template>
        <template v-else> Keine Einrichtungsgebühr.</template>
      </small>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Preisrechner der Praxissoftware (E34). Rechnet mit monatspreis() aus
 * shared/praxissoftware.ts, Werte nur aus praxissoftwarePreise.json.
 * Nur fertige Module mit Betrag zum Ankreuzen (KI-Chat ist noch geplant,
 * KI-Telefon ohne oeffentlichen Grundbetrag). Die Praxis-Website hat eine
 * eigene einmalige Einrichtungsgebuehr (myhb-app/myhb-os#3730).
 */
import { PREIS, SW_PREISE, euro, monatspreis, nutzerpreis, type Abo, type Modul, type Stufe } from "#shared/praxissoftware";

const ABOS: { id: Abo; name: string }[] = [
  { id: "jahr", name: "Jahresabo" },
  { id: "monat", name: "Monatlich kündbar" },
];

const STUFEN = (["basis", "pro"] as Stufe[]).map((id) => ({
  id,
  name: SW_PREISE.stufen[id].name,
  kurz: SW_PREISE.stufen[id].kurz,
}));
const MODULE = (Object.keys(SW_PREISE.module) as Modul[])
  .filter((id) => SW_PREISE.module[id].status === "live" && SW_PREISE.module[id].praxis_monat_cent != null)
  .map((id) => {
    const m = SW_PREISE.module[id] as { name: string; praxis_monat_cent: number; verbrauch: boolean; einrichtung_cent?: number };
    return { id, name: m.name, preis: euro(m.praxis_monat_cent), verbrauch: m.verbrauch, einrichtung: m.einrichtung_cent ? euro(m.einrichtung_cent) : null };
  });

const nutzer = ref(3);
const stufe = ref<Stufe>("pro");
const abo = ref<Abo>("jahr");
const module = ref<Modul[]>([]);
const ergebnis = computed(() => monatspreis(stufe.value, Number(nutzer.value) || 1, module.value, abo.value));

const { trackEvent } = useGoogleAnalytics();
let gemeldet = false;
watch([nutzer, stufe, module, abo], () => {
  if (gemeldet) return;
  gemeldet = true;
  trackEvent("software_rechner", { event_category: "engagement" });
}, { deep: true });
</script>

<style scoped>
.swr { display: grid; gap: 18px; background: #fff; border: 1px solid var(--pp-linie, #e8dcd4); border-radius: 20px; padding: clamp(20px, 4vw, 32px); max-width: 640px; }
.swr__titel { margin: 0; font-size: clamp(22px, 3vw, 28px); }
.swr__hinweis { margin: 0; color: var(--pp-leise, #666); font-size: 15px; line-height: 1.5; }
.swr__zeile { display: flex; align-items: center; gap: 10px; }
.swr__plusminus { width: 48px; height: 48px; border-radius: 999px; border: 2px solid #111; background: #fff; font-size: 24px; line-height: 1; cursor: pointer; }
.swr__plusminus:disabled { opacity: .35; cursor: default; }
.swr__zahl input { width: 88px; height: 48px; text-align: center; font-size: 22px; font-weight: 700; border: 1px solid var(--pp-linie, #e8dcd4); border-radius: 12px; }
.swr__einheit { font-weight: 600; }
.swr__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.swr__gruppe { border: 0; margin: 0; padding: 0; display: grid; gap: 8px; }
.swr__gruppe legend { font-weight: 700; font-size: 14px; margin-bottom: 4px; padding: 0; }
.swr__wahl { display: grid; grid-template-columns: auto 1fr; gap: 2px 10px; align-items: center; padding: 12px 14px; border: 1px solid var(--pp-linie, #e8dcd4); border-radius: 14px; cursor: pointer; }
.swr__wahl--an { border-color: #111; background: var(--pp-hell, #faf7f4); }
.swr__wahl small { grid-column: 2; color: var(--pp-leise, #666); line-height: 1.4; }
.swr__wahl input, .swr__haken input { accent-color: #111; width: 20px; height: 20px; flex: none; margin: 0; }
.swr__abo { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.swr__wahl--klein { padding: 10px 12px; }
.swr__klein { margin: 2px 0 0; color: var(--pp-leise, #666); font-size: 14px; line-height: 1.4; }
.swr__haken { display: flex; gap: 12px; align-items: flex-start; cursor: pointer; line-height: 1.4; }
.swr__haken input { margin-top: 1px; }
.swr__empfohlen { margin-left: 8px; font-style: normal; font-size: 12px; font-weight: 700; background: #111; color: #fff; border-radius: 999px; padding: 2px 8px; vertical-align: 2px; }
.swr__ergebnis { display: grid; gap: 4px; background: #111; color: #fff; border-radius: 16px; padding: 18px 20px; }
.swr__ergebnis strong { font-size: clamp(32px, 5vw, 44px); line-height: 1.1; }
.swr__ergebnis small { color: #ddd; line-height: 1.5; }
</style>
