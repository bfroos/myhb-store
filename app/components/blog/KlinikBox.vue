<template>
  <!-- OP-Artikel -> Anfrage an die Klinik (shared/blogTreatment.ts, blogKlinikBehandlung) -->
  <UiLayoutSectionBlock :spacing="compact ? 'sibling' : undefined">
    <p v-if="compact" class="bkb-line" data-track-placement="blog_op_line">
      <strong>{{ titel }} bei MY HEALTH &amp; BEAUTY:</strong>
      in unserer Klinik in Köln, Analyse und Beratung kostenlos –
      <a href="#op-anfrage" @click.prevent="oeffnen">jetzt anfragen</a>
    </p>
    <section v-else id="op-anfrage" class="bkb" data-track-placement="blog_op_box">
      <h2 class="bkb__title">{{ titel }} in unserer Klinik in Köln</h2>
      <p>
        Beantworte ein paar kurze Fragen. Unser Klinik-Team meldet sich bei dir,
        bespricht deine Situation und nennt dir einen Preis für deinen Eingriff.
        Die Analyse ist kostenlos und unverbindlich.
      </p>
      <p class="bkb__links">
        <NuxtLink :to="seite">{{ titel }}: Ablauf, Kosten und Klinik</NuxtLink>
      </p>
      <UiAtomBaseButton as="button" variant="primary" size="lg" @click="oeffnen">
        {{ KLINIK_CTA_LABEL }}
      </UiAtomBaseButton>
    </section>
  </UiLayoutSectionBlock>
</template>

<script setup lang="ts">
import { KLINIK_CTA_LABEL } from "#shared/klinik";
import { klinikSeiteFuerBehandlung } from "#shared/blogTreatment";

const props = defineProps<{ behandlung: string; compact?: boolean }>();

const titel = computed(() => props.behandlung || "Schönheits-OP");
const seite = computed(() => klinikSeiteFuerBehandlung(props.behandlung));
const { openOpAnfrage } = useOpAnfrageDialog();
const oeffnen = () => openOpAnfrage(props.behandlung || null);
</script>

<style scoped>
.bkb,
.bkb-line {
  background: var(--color-card-bg-light, #fff);
  border-radius: var(--border-radius-card, 24px);
  padding: var(--space-card-pad);
  line-height: 1.6;
}
.bkb-line {
  margin: 0;
  padding: var(--space-500) var(--space-card-pad-xs);
}
.bkb > * + * {
  margin-top: var(--space-500);
}
.bkb p {
  margin-bottom: 0;
}
.bkb a,
.bkb-line a {
  text-decoration: underline;
  text-underline-offset: 2px;
}
.bkb__title {
  margin: 0;
  font-size: clamp(1.375rem, 1.1rem + 1vw, 1.875rem);
  font-weight: var(--font-bold);
  line-height: 1.2;
}
</style>
