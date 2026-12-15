<template>
  <div class="rf__frage">
    <component
      :is="tag"
      :id="titelId"
      class="rf__frageTitel"
      :tabindex="fokus ? -1 : undefined"
      :data-rf-fokus="fokus ? '' : undefined"
    >
      {{ frage.frage }}
    </component>
    <p v-if="frage.hinweis" class="rf__klein">{{ frage.hinweis }}</p>

    <div
      class="rf__optionen"
      :class="{ 'rf__optionen--kacheln': kacheln }"
      :role="frage.mehrfach ? 'group' : 'radiogroup'"
      :aria-labelledby="titelId"
    >
      <button
        v-for="o in frage.optionen"
        :key="o"
        type="button"
        class="rf__option"
        :class="{
          'rf__option--aktiv': istAktiv(o),
          'rf__option--kachel': kacheln,
          'rf__option--foto': kacheln && antwortBild(o),
          'rf__option--mehrfach': frage.mehrfach,
        }"
        :role="frage.mehrfach ? 'checkbox' : 'radio'"
        :aria-checked="istAktiv(o)"
        @click="klick(o)"
      >
        <img
          v-if="kacheln && antwortBild(o)"
          class="rf__optionBild"
          :src="antwortBild(o)!"
          alt=""
          width="500"
          height="333"
        >
        <component
          :is="funnelIcon(o)"
          v-else-if="funnelIcon(o)"
          class="rf__optionIcon"
          aria-hidden="true"
          :stroke-width="1.5"
        />
        <span>{{ o }}</span>
      </button>
    </div>

    <div v-if="frage.mehrfach" class="rf__weiter">
      <button type="button" class="pp__knopf" :disabled="!auswahl.length" @click="fertig">
        Weiter
      </button>
      <p class="rf__klein" aria-live="polite">
        {{ auswahl.length ? `${auswahl.length} ausgewählt` : "Wähle mindestens eine Antwort." }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Eine Frage des Recruiting-Funnels. Einfachauswahl: ein Tipp genuegt, die
 * gewaehlte Antwort bleibt kurz markiert, dann geht es weiter. Mehrfachauswahl:
 * ankreuzen und "Weiter".
 */
import { MEHRFACH_TRENNER, type FunnelFrage } from "#shared/recruitingFunnel";
import { antwortBild } from "#shared/recruitingFunnelInhalt";
import { funnelIcon } from "~/lib/recruitingFunnelIcons";

const props = withDefaults(
  defineProps<{
    frage: FunnelFrage;
    /** Bisherige Antwort, falls jemand zurueckkommt. */
    antwort?: string;
    /** h1 auf den Frage-Bildschirmen, h2 im Hero der Startseite. */
    tag?: "h1" | "h2";
    /** Nach dem Schrittwechsel bekommt die Frage den Fokus. */
    fokus?: boolean;
  }>(),
  { antwort: "", tag: "h2", fokus: false },
);

const emit = defineEmits<{ gewaehlt: [antwort: string] }>();

const titelId = useId();

// Die neue Frage erscheint erst, wenn die alte ausgeblendet ist (Transition
// out-in). Der Fokus wird deshalb hier gesetzt, sobald sie wirklich da ist.
onMounted(() => {
  if (!props.fokus) return;
  document.getElementById(titelId)?.focus({ preventScroll: true });
});

/* Zeit, in der die gewaehlte Antwort sichtbar markiert bleibt. */
const MARKIER_MS = 220;

const auswahl = ref<string[]>(
  props.frage.mehrfach && props.antwort
    ? props.antwort.split(MEHRFACH_TRENNER)
    : props.antwort
      ? [props.antwort]
      : [],
);
let gesperrt = false;

// Kacheln fuer 2 oder 4 kurze Antworten; laengere Listen bleiben Zeilen.
const kacheln = computed(
  () => !props.frage.mehrfach && [2, 4].includes(props.frage.optionen.length),
);

const istAktiv = (o: string) => auswahl.value.includes(o);

function klick(o: string) {
  if (gesperrt) return;
  if (props.frage.mehrfach) {
    auswahl.value = istAktiv(o)
      ? auswahl.value.filter((x) => x !== o)
      : [...auswahl.value, o];
    return;
  }
  auswahl.value = [o];
  gesperrt = true; // kein Doppeltipp, waehrend die Auswahl markiert ist
  window.setTimeout(() => emit("gewaehlt", o), MARKIER_MS);
}

function fertig() {
  if (!auswahl.value.length) return;
  // In der Reihenfolge der Frage, nicht der Klicks: so sind Antworten vergleichbar.
  emit(
    "gewaehlt",
    props.frage.optionen.filter((o) => istAktiv(o)).join(MEHRFACH_TRENNER),
  );
}
</script>
