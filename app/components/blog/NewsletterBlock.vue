<template>
  <div class="newsletterBlock">
    <h2>{{ formattedHeadline }}</h2>
    <UiMoleculeNewsletterSubscriptionForm source="blog_newsletter_block" />
  </div>
</template>
<script setup lang="ts">
import type { SharedButtonDto } from "~/lib/strapi/dto/components";
import { startguthabenText } from "#shared/startguthabenText";

const props = defineProps<{
  button: SharedButtonDto;
  headline: string;
}>();

// Rabatt-Titel aus Strapi ("{{ newsletterDiscountPercentage }} Rabatt sichern")
// stellt der Proxy auf 25 € Startguthaben um (shared/startguthabenText.ts).
const formattedHeadline = computed(() => startguthabenText(props.headline));
</script>
<style scoped>
.newsletterBlock {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-400);
  background-color: var(--color-card-bg-strong);
  color: var(--color-white);
  padding: var(--space-card-pad-sm);
  border-radius: var(--border-radius-400);
  margin: 2em 0;
}
.newsletterBlock h2 {
  font-size: var(--font-2xl);
  line-height: var(--line-2xl);
  font-weight: var(--font-bold);
  text-align: center;
  margin: 0 0 var(--space-400);
}

@media screen and (min-width: 1100px) {
  .newsletterBlock {
    margin: 2em calc(var(--space-card-pad) * -1);
  }
}
</style>
