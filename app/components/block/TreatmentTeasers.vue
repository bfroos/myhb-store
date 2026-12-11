<template>
  <UiLayoutSectionBlock v-if="hasItems">
    <div ref="teasersRoot" class="teasers">
      <UiOrganismTilesCard :card-settings="cardSettings">
        <template #header>
          <h2 v-if="headline" class="teasers__heading">{{ headline }}</h2>
          <div v-if="showTopCategoryFilter" class="teasers__filterArea">
            <UiMoleculeHorizontalFilterChips
              v-model="selectedTopCategoryKey"
              :items="topCategories"
              :all-label="t('blocks.treatmentTeasers.filter.all')"
            />
          </div>
        </template>
        <UiMoleculeTreatmentTile
          v-for="page in filteredTreatmentItems"
          :key="page.id"
          v-bind="getTileProps(page)"
        />
      </UiOrganismTilesCard>
      <!-- go.: Die Kacheln zeigen Neukundenpreise mit Sternchen. -->
      <p
        v-if="showsNewCustomerPrice && !hideNewCustomerFootnote"
        class="teasers__footnote"
      >
        {{ newCustomerFootnote(globals?.ecommerce?.newsletterDiscountPercentage ?? undefined) }}
      </p>
    </div>
  </UiLayoutSectionBlock>
</template>

<script setup lang="ts">
import type { BlockTreatmentTeasersDto } from "~/lib/strapi/dto/components";
import type {
  TreatmentAdsPageDto,
  TreatmentPageDto,
} from "~/lib/strapi/dto/collections";
import type { MoleculeTreatmentTile } from "~/lib/ui/types";
import {
  buildNewCustomerOffer,
  newCustomerFootnote,
} from "#shared/newCustomerOffer";
import { resolveTreatmentTilePath } from "#shared/locationTreatmentLinks";
import type { CityTreatmentLocations } from "~/lib/strapi/dto/locationSiblings";

const props = defineProps<
  BlockTreatmentTeasersDto & {
    /** Standort-Konsolidierung: Behandlungen eines Geschwister-Standorts. */
    cityTreatmentLocations?: CityTreatmentLocations;
  }
>();
const { t, locale } = useI18n();
const { isAdsMode } = useSiteModeFlags();
const globals = useGlobals();
const { showsNewCustomerPrice: newCustomerPriceMode } = useDisplayPrice();
const showsNewCustomerPrice = computed(
  () => newCustomerPriceMode.value && !!props.showPrices,
);
const selectedTopCategoryKey = ref<string | null>(null);
const teasersRoot = ref<HTMLElement | null>(null);

// Ads- und SEO-Baum sind getrennt: Im SEO-Modus loest nur ein
// treatment-page-pathKey auf, im Ads-Modus nur ein treatment-ads-page-pathKey
// (das CMS schaltet ueber den x-site-mode-Header um). Vorher gewann
// treatmentAdsPages sobald die Relation gefuellt war - auch im SEO-Modus -,
// und die Tiles verlinkten pathKeys, die es dort nicht gibt: beide Zweige von
// getTilePath() liefern dann 404 (u.a. .../botox-rabatt, GSC: 1.742 "Nicht
// gefunden"). Ist die Relation des aktiven Baums leer, bleibt der Block leer -
// besser als ein kaputter interner Link.
const treatmentItems = computed<Array<TreatmentPageDto | TreatmentAdsPageDto>>(
  () => {
    const items =
      (isAdsMode.value ? props.treatmentAdsPages : props.treatmentPages) ?? [];
    // go. (#184): keine Karte, die den Standort verlaesst.
    if (!props.hideUnavailableAtLocation || !props.locationTreatmentPathKeys) {
      return items;
    }
    return items.filter((page) =>
      props.locationTreatmentPathKeys!.includes(page.pathKey ?? ""),
    );
  },
);

const hasItems = computed(() => treatmentItems.value.length > 0);

type TreatmentItem = TreatmentPageDto | TreatmentAdsPageDto;

type TopCategory = {
  key: string;
  label: string;
};

const topCategories = computed<TopCategory[]>(() => {
  const collator = new Intl.Collator(locale.value);
  const categories = new Map<string, string>();

  treatmentItems.value.forEach((page) => {
    const key = getTopCategoryKey(page);
    if (!key) {
      return;
    }

    if (!categories.has(key)) {
      categories.set(key, getTopCategoryLabel(page, key));
    }
  });

  const list = Array.from(categories.entries()).map(([key, label]) => ({
    key,
    label,
  }));
  return props.keepCategoryOrder
    ? list
    : list.sort((a, b) => collator.compare(a.label, b.label));
});

const showTopCategoryFilter = computed(
  () => !!props.showTopCategoryFilters && topCategories.value.length > 0,
);

const filteredTreatmentItems = computed<
  Array<TreatmentPageDto | TreatmentAdsPageDto>
>(() => {
  if (!selectedTopCategoryKey.value) {
    return treatmentItems.value;
  }

  return treatmentItems.value.filter((page) => {
    return getTopCategoryKey(page) === selectedTopCategoryKey.value;
  });
});

watch(topCategories, () => {
  if (
    selectedTopCategoryKey.value &&
    !topCategories.value.some(
      (category) => category.key === selectedTopCategoryKey.value,
    )
  ) {
    selectedTopCategoryKey.value = null;
  }
});

watch(selectedTopCategoryKey, async () => {
  await nextTick();
  resetTreatmentListScroll();
});

function resetTreatmentListScroll() {
  const scrollContainer = teasersRoot.value?.querySelector<HTMLElement>(
    ".tilesCard__body .horizontalScroll__container",
  );

  if (!scrollContainer) return;

  scrollContainer.scrollTo({
    left: 0,
    behavior: "auto",
  });
}

function getTopCategoryKey(page: TreatmentItem): string {
  return page.topCategory?.slug ?? page.ancestorSlugs?.[0] ?? page.slug ?? "";
}

function getTopCategoryLabel(page: TreatmentItem, fallbackKey: string): string {
  return page.topCategory?.name ?? page.name ?? fallbackKey;
}

// Link to the location only if that location offers the treatment; otherwise
// to the sibling location in the same city that does (Köln: Arcaden <->
// MediaPark), and only then to /behandlungen (shared/locationTreatmentLinks).
function getTilePath(page: TreatmentPageDto | TreatmentAdsPageDto): string {
  return resolveTreatmentTilePath({
    pathKey: page.pathKey,
    locationPathKey: props.locationPathKey,
    locationTreatmentPathKeys: props.locationTreatmentPathKeys,
    cityTreatmentLocations: props.cityTreatmentLocations,
  });
}

function getTileProps(
  page: TreatmentPageDto | TreatmentAdsPageDto,
): MoleculeTreatmentTile {
  return {
    title: page.teaser?.title ?? page.name ?? "",
    shortDescription: props.showShortDescriptions
      ? page.teaser?.shortDescription
      : undefined,
    description: props.showDescriptions ? page.teaser?.description : undefined,
    image: page.teaser?.image ?? page.hero?.cover,
    path: getTilePath(page),
    priceInEuroCent: props.showPrices
      ? page.treatment?.priceInEuroCent ?? 0
      : undefined,
    isStartingPrice: props.showPrices
      ? page.treatment?.isStartingPrice
      : undefined,
    priceLabel: zonePriceLabel(page),
  };
}

// go.: Muskelrelaxans ab 149,99 € (1 Zone) wird wie auf der Behandlungsseite
// (#187) mit "ab 79,99 € pro Zone*" beworben, nicht mit 119,99 €.
function zonePriceLabel(page: TreatmentItem): string | undefined {
  if (!props.showPrices || !showsNewCustomerPrice.value) return undefined;
  const offer = buildNewCustomerOffer({
    pathKey: page.pathKey,
    priceCent: page.treatment?.priceInEuroCent,
    isStartingPrice: page.treatment?.isStartingPrice,
    discountPct: globals.value?.ecommerce?.newsletterDiscountPercentage,
  });
  return offer?.kind === "zone" ? offer.heroLine : undefined;
}
</script>

<style scoped>
.teasers__heading {
  margin: 0;
}

.teasers__footnote {
  margin: var(--space-300) 0 0;
  font-size: var(--font-xs, 0.75rem);
  color: var(--color-text-light);
  text-align: center;
}

.teasers__filterArea {
  margin: var(--space-400) 0;
}
</style>
