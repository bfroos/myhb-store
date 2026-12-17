<template>
  <UiLayoutSectionBlock v-if="hasReviews">
    <UiLayoutCardSurface>
      <div
        class="reviews"
        :class="[reviewsCountClass, { 'reviews--ads': isAdsMode }]"
      >
        <header
          class="reviews__header reviews__header--static"
          :class="themeClass(1)"
        >
          <h2 v-if="displayHeadline" :id="mobileHeadingId">{{ displayHeadline }}</h2>
          <!-- #307: Echtheitshinweis (§ 5b Abs. 3 UWG) -->
          <UiMoleculeReviewAuthenticityNote with-label class="reviews__auth-note" />
          <div class="reviews__static-cta">
            <SharedButton :button="ctaButton" />
          </div>
        </header>
        <div class="reviews__body reviews__body--scroll">
          <UiOrganismHorizontalScroll class="reviews__scroll" von-allein>
            <article
              v-for="(review, index) in reviews"
              :key="review.id ?? index"
              :class="themeClass(index)"
            >
              <UiMoleculeReviewItem
                :author="review.author"
                :text="review.text"
                :rating="review.rating"
                :city="review.location?.address?.city"
                :location="review.location?.name"
                :address="review.location?.address"
                :source="review.source"
                :source-url="review.sourceUrl"
              />
            </article>
          </UiOrganismHorizontalScroll>
        </div>
        <div class="reviews__body reviews__body--grid">
          <header
            class="reviews__header reviews__header--floating"
            :class="themeClass(1)"
          >
            <!-- Nur EINE H2 im HTML (go. #186, www D-01 08.10.2026: vorher
                 stand die Ueberschrift auf www zweimal als H2 im Quelltext).
                 Die Desktop-Ueberschrift ist reine Optik; Screenreader und
                 Crawler lesen die (auf Desktop unsichtbare) H2 oben. -->
            <p class="reviews__title" aria-hidden="true">
              {{ displayHeadline }}
            </p>
            <UiMoleculeReviewAuthenticityNote with-label class="reviews__auth-note" />
            <div>
              <SharedButton :button="ctaButton" />
            </div>
          </header>
          <article
            v-for="(review, index) in reviews"
            :key="review.id ?? index"
            :class="themeClass(index)"
          >
            <UiMoleculeReviewItem
              :author="review.author"
              :text="review.text"
              :rating="review.rating"
              :city="review.location?.address?.city"
              :location="review.location?.name"
              :address="review.location?.address"
              :source="review.source"
              :source-url="review.sourceUrl"
            />
          </article>
        </div>
      </div>
    </UiLayoutCardSurface>
  </UiLayoutSectionBlock>
</template>

<script setup lang="ts">
import {
  ColorTheme,
  SharedButtonMethod,
  SharedButtonAction,
} from "~/lib/strapi/dto/enums";
import type { ReviewDto } from "~/lib/strapi/dto/collections";
import type { BlockReviewsDto } from "~/lib/strapi/dto/components";

const props = defineProps<BlockReviewsDto>();
const { t } = useI18n();
const { isAdsMode } = useSiteModeFlags();
const mobileHeadingId = useId();

const reviews = computed(() => (props.reviews ?? []) as ReviewDto[]);

const hasReviews = computed(() => reviews.value.length > 0);

const displayHeadline = computed(
  () => props.headline || t("blocks.reviews.headline"),
);

const reviewsCountClass = computed(
  () => `reviews--count-${reviews.value.length}`,
);

const ctaButton = computed(() => ({
  label: t("cta.bookAppointment"),
  method: SharedButtonMethod.ACTION,
  action: SharedButtonAction.APPOINTMENT_BOOKING,
}));

function themeClass(index: number) {
  const theme =
    index % 2 === 0
      ? props.evenItemsTheme ?? ColorTheme.NEUTRAL
      : props.oddItemsTheme ?? ColorTheme.SOFT;
  return {
    "theme-light": theme === ColorTheme.LIGHT,
    "theme-soft": theme === ColorTheme.SOFT,
    "theme-neutral": theme === ColorTheme.NEUTRAL,
    "theme-strong": theme === ColorTheme.STRONG,
  };
}
</script>

<style scoped>
.reviews {
  display: flex;
  flex-direction: column;
  gap: var(--space-card-figure-pad);
  padding: var(--space-card-figure-pad);
}

.reviews__header {
  padding: calc(var(--space-card-pad) - var(--space-card-figure-pad));
  background-color: var(--card-color-bg);
  color: var(--color-text);
  border-radius: var(--border-radius-card-figure)
    var(--border-radius-card-figure) var(--border-radius-100)
    var(--border-radius-100);
}

.reviews__header--static h2 {
  margin: 0 0 var(--space-600);
}

.reviews__header--floating {
  display: none;
}

/* Store#79: Abstand zwischen Echtheitshinweis und „Termin buchen“ */
.reviews__auth-note {
  margin-bottom: var(--space-600);
}

.reviews__scroll {
  --horizontalScroll-padding-x: var(--space-400);
  --horizontalScroll-padding-y: var(--space-card-pad-xs);
}

.reviews__body :deep(.horizontalScroll__container) {
  scroll-padding-inline: var(--space-400);
}

.reviews__body :deep(.horizontalScroll__container > *) {
  flex: 0 0 300px;
}

.reviews__body--grid {
  display: none;
}

.reviews__body--grid > *:nth-child(-n + 3) {
  flex: 1 1 33%;
}

.reviews__body--grid > *:first-child {
  border-radius: var(--border-radius-card-figure) var(--border-radius-100)
    var(--border-radius-100) var(--border-radius-100);
}

.reviews__body--grid > *:nth-child(n + 4) {
  flex: 1 0 260px;
}

.reviews__body article {
  display: flex;
  padding: calc(var(--space-card-pad-sm) - var(--space-card-figure-pad));
  background-color: var(--card-color-bg);
  border-radius: var(--border-radius-400);
  color: var(--color-text);
}

@media (min-width: 1200px) {
  .reviews {
    display: block;
  }

  .reviews__body--scroll {
    display: none;
  }

  .reviews__body--grid {
    display: flex;
    flex-wrap: wrap;
    overflow-x: hidden;
    border-radius: var(--border-radius-card-figure);
  }

  .reviews__body--grid {
    display: flex;
    gap: var(--space-card-figure-pad);
    border-radius: var(--border-radius-100) var(--border-radius-100)
      var(--border-radius-card-figure) var(--border-radius-card-figure);
  }

  .reviews__header--floating {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
  }

  /* Store#79: Hinweis und Knopf unten zusammen, aber mit Luft dazwischen
     (vorher klebte „Woher die Bewertungen kommen“ am Knopf). */
  .reviews__header--floating .reviews__auth-note {
    margin-top: auto;
  }

  /* H2 bleibt im Accessibility-Tree, nur unsichtbar (vorher nur go.). */
  .reviews__header--static {
    display: block;
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }

  .reviews__static-cta {
    display: none;
  }
}

/* Gleiche Optik wie die globale h2 (main.css). */
.reviews__title {
  margin: 0;
  hyphens: auto;
  overflow-wrap: break-word;
  font-size: var(--font-4xl);
  line-height: var(--line-4xl);
  font-weight: var(--font-bold);
  text-wrap: balance;
}
</style>
