<template>
  <section class="block promo-strip">
    <PromoSticker
      class="promo-strip__stamp"
      :src="displayStickerSrc"
      size="sm"
      :rotate="-12"
      aria-label="25 € Startguthaben für Neukunden"
    />
    <div class="promo-strip__body">
      <strong class="promo-strip__title">{{ headline }}</strong>
      <span v-if="text" class="promo-strip__text">{{ text }}</span>
    </div>
    <button v-if="cta" type="button" class="button button--primary button--md" @click="$emit('cta')">
      {{ cta.label }}
    </button>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import PromoSticker from "../ui/atom/PromoSticker.vue";
import type { StrapiMedia } from "~/lib/strapi/dto/types";
import { mediaUrl } from "~/utils/landingBlockMedia";

interface CtaProp { label: string; to?: string }

const props = withDefaults(defineProps<{
  headline?: string;
  text?: string;
  stickerSrc?: string;
  stickerMedia?: StrapiMedia;
  cta?: CtaProp;
}>(), {
  headline: "25 € Startguthaben",
  text: "Für Neukunden, bei der Registrierung in der App",
  stickerSrc: "/img/promo/promo-sticker-25.svg",
  cta: () => ({ label: "Einlösen" }),
});

defineEmits<{ cta: [] }>();

const displayStickerSrc = computed(() => mediaUrl(props.stickerMedia) ?? props.stickerSrc);
</script>

<style scoped>
.block {
  position: relative;
  background: var(--card-color-bg);
  color: var(--color-text);
  border-radius: var(--border-radius-card);
  box-shadow: var(--shadow-1);
}
.promo-strip {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: var(--space-400);
  padding: var(--space-500) var(--space-card-pad);
}
.promo-strip__stamp { flex-shrink: 0; }
.promo-strip__body {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.promo-strip__title {
  font-size: var(--font-md);
  font-weight: var(--font-bold);
  letter-spacing: -0.01em;
}
.promo-strip__text {
  font-size: var(--font-sm);
  color: var(--color-text-light);
}
.button {
  height: var(--control-height-md);
  padding: 0 calc(var(--control-height-md) / 2);
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  font: inherit;
  font-size: var(--font-sm);
  font-weight: var(--font-bold);
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.15s linear;
}
.button--primary { background: var(--button-primary-color-bg, #000); color: var(--button-primary-color-text, #fff); }
.button--primary:hover { background: var(--button-primary-color-bg-hover, #292a2c); }
.button:active { transform: scale(0.97); }
</style>
