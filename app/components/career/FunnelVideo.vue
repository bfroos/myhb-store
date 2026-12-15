<template>
  <div class="rf__video">
    <iframe
      v-if="aktiv"
      :src="`https://player.vimeo.com/video/${id}?dnt=1&autoplay=1&title=0&byline=0&portrait=0`"
      :title="titel"
      allow="autoplay; fullscreen; picture-in-picture"
      allowfullscreen
      loading="lazy"
    />
    <template v-else>
      <img :src="poster" alt="" loading="lazy">
      <button type="button" class="rf__play" :aria-label="`Video abspielen: ${titel}`" @click="aktiv = true">
        <span class="rf__playIcon" aria-hidden="true"><IconPlayerPlayFilled :size="26" /></span>
      </button>
      <p class="rf__videoHinweis">Beim Abspielen lädt das Video von Vimeo.</p>
    </template>
  </div>
</template>

<script setup lang="ts">
/*
 * Vimeo erst nach Klick laden (Zwei-Klick-Loesung), mit dnt=1: vorher geht
 * keine Anfrage an Vimeo, danach setzt Vimeo keine Tracking-Cookies.
 */
import { IconPlayerPlayFilled } from "@tabler/icons-vue";

defineProps<{ id: string; titel: string; poster: string }>();
const aktiv = ref(false);
</script>
