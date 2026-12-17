<template>
  <UiLayoutSectionBlock v-if="hasContent">
    <div class="stories">
      <UiOrganismTilesCard :card-settings="cardSettings" von-allein>
        <template #header>
          <h2 v-if="headline" class="stories__heading">{{ headline }}</h2>
        </template>
        <UiMoleculeVideoTile
          v-for="story in validStories"
          :key="story.id"
          :ref="(el) => setVideoRef(story.id, el)"
          :title="story.title"
          :subtitle="story.subtitle"
          :video="getVideoUrl(story)"
          :poster="getPosterUrl(story)"
          :is-active="activeVideoId === story.id"
          @play="handleVideoPlay(story.id)"
        />
      </UiOrganismTilesCard>
      <p v-if="!isAdsMode" class="stories__alle">
        <NuxtLink :to="VIDEOS_PATH">Alle Videos ansehen</NuxtLink>
      </p>
    </div>
  </UiLayoutSectionBlock>
</template>

<script setup lang="ts">
import type { BlockStoriesDto } from "~/lib/strapi/dto/components";
import type { StoryDto } from "~/lib/strapi/dto/collections";
import { VIDEOS_PATH } from "#shared/storyVideos";

const props = defineProps<BlockStoriesDto>();
// Link auf die Videoseiten (E24), die gibt es nur auf www.
const { isAdsMode } = useSiteModeFlags();

const activeVideoId = ref<string | number | null>(null);
const videoRefs = ref<Map<string | number, { pause: () => void }>>(new Map());

const hasContent = computed(() => (props.stories?.length ?? 0) > 0);

const validStories = computed(() =>
  (props.stories ?? []).filter((s) => s.video?.url),
);

function getVideoUrl(story: StoryDto): string {
  return story.video?.url ?? "";
}

function getPosterUrl(story: StoryDto): string | undefined {
  return story.poster?.url;
}

function setVideoRef(storyId: string | number, el: unknown): void {
  const instance = el as { pause?: () => void } | null;
  if (instance?.pause) {
    videoRefs.value.set(storyId, { pause: instance.pause });
  } else {
    videoRefs.value.delete(storyId);
  }
}

function handleVideoPlay(videoId: string | number): void {
  activeVideoId.value = videoId;

  nextTick(() => {
    videoRefs.value.forEach((video, id) => {
      if (id !== videoId && video?.pause) {
        video.pause();
      }
    });
  });
}
</script>

<style scoped>
.stories__heading {
  margin: 0;
}
.stories__alle {
  margin: 16px 0 0;
  text-align: center;
}
.stories__alle a {
  color: inherit;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
