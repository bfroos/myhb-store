<template>
  <UiLayoutSectionBlock v-if="videos.length">
    <UiLayoutCardSurface>
      <section class="doctorVideos">
        <h2 class="doctorVideos__heading">
          {{ single ? videos[0]!.titel : `${name} im Video` }}
        </h2>
        <ul class="doctorVideos__list">
          <li v-for="(video, i) in videos" :key="video.link" class="doctorVideos__item">
            <h3 v-if="!single" class="doctorVideos__title">{{ video.titel }}</h3>
            <UiAtomYouTubeEmbed
              :video-url="video.link"
              aspect-ratio="9-16"
              :poster="i === 0 ? poster : undefined"
              :title="video.titel"
            />
          </li>
        </ul>
      </section>
    </UiLayoutCardSurface>
  </UiLayoutSectionBlock>
</template>

<script setup lang="ts">
import type { StrapiMedia } from "~/lib/strapi/dto/types";
import type { ArztVideo } from "#shared/arztVideos";

const props = defineProps<{
  name: string;
  videos: ArztVideo[];
  /** Arztfoto als Vorschaubild des ersten Videos. */
  poster?: StrapiMedia;
}>();

const single = computed(() => props.videos.length === 1);
</script>

<style scoped>
.doctorVideos {
  width: 100%;
  padding: var(--space-card-pad);
}

.doctorVideos__heading {
  margin: 0 0 var(--space-600);
  font-size: var(--font-4xl);
  line-height: var(--line-4xl);
}

.doctorVideos__list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-600);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Überschrift oben, Video unten: so stehen die Videos einer Reihe auf einer Höhe. */
.doctorVideos__item {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--space-300);
  width: 100%;
  max-width: 320px;
}

.doctorVideos__title {
  margin: 0;
  font-size: var(--font-lg);
  line-height: var(--line-lg);
}

@media (max-width: 700px) {
  .doctorVideos {
    padding: var(--space-400);
  }
}
</style>
