<template>
  <!-- Eigene OP-Einstiegsseite (Lid, Brust-OP) in Michaels Look wie /lp/haartransplantation -->
  <div class="lp-michael">
    <UiLayoutSectionBlock>
    <LeadFunnelBlock
      variant="hero"
      funnel-oben
      anchor="anfrage"
      :behandlung="lp.behandlung"
      :headline="lp.funnelHeadline"
      :eyebrow="lp.eyebrow"
      :hero-headline="lp.heroHeadline"
      :hero-text="lp.heroText"
      :checks="lp.checks"
      :trust-items="lp.trustItems"
      :steps="lp.steps"
      contact-headline="Wie erreichen wir dich?"
      submit-label="Kostenlose Anfrage senden"
      thank-you-headline="Danke, deine Anfrage ist da."
      thank-you-text="Wir melden uns in Kürze bei dir, so wie du es dir gewünscht hast."
    />
    </UiLayoutSectionBlock>
    <UiLayoutSectionBlock>
      <FaqAccordionBlock :headline="lp.faqHeadline" :items="lp.faq" />
    </UiLayoutSectionBlock>
    <UiLayoutSectionBlock>
    <section class="block final theme-light block--elevated opLp__schluss">
      <h2 class="opLp__schluss-titel">{{ lp.schlussHeadline }}</h2>
      <p class="opLp__schluss-text">{{ lp.schlussText }}</p>
      <UiAtomBaseButton size="lg" variant="primary" @click="zumFunnel">Kostenlose Anfrage starten</UiAtomBaseButton>
    </section>
    </UiLayoutSectionBlock>
  </div>
</template>

<script setup lang="ts">
import LeadFunnelBlock from "~/components/block/LeadFunnelBlock.vue";
import FaqAccordionBlock from "~/components/block/FaqAccordionBlock.vue";
import { OP_LANDINGPAGES } from "#shared/opLandingpages";

/**
 * Seiten /lp/lidstraffung und /lp/brust-op (shared/opLandingpages.ts).
 * Ersetzen die Perspective-Funnels "Termin - Lid" und "Termin - Brust Op".
 */
const props = defineProps<{ slug: keyof typeof OP_LANDINGPAGES }>();
const lp = OP_LANDINGPAGES[props.slug]!;

// Klinik-Regel (E28 #1636): keine 20-%-Bloecke, Buchungsknoepfe springen zum Funnel.
provideKlinikSeite("#anfrage");

function zumFunnel() {
  document.getElementById("anfrage")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Wie alle Landingpages: fuer Kampagnen, nicht fuer Google (Benjamin, 23.10.2026).
await setPageSeo({
  metaTitle: lp.metaTitle,
  metaDescription: lp.metaDescription,
  metaRobots: "noindex, follow",
} as any);
</script>

<style scoped>
.opLp__schluss { display: flex; flex-direction: column; align-items: center; text-align: center; gap: var(--space-400, 16px); }
.opLp__schluss-titel { margin: 0; font-size: var(--font-3xl); line-height: var(--line-3xl); font-weight: var(--font-bold); }
.opLp__schluss-text { margin: 0; color: var(--color-gray-700); }
</style>
