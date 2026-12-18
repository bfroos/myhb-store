import { istIndexierbarerGeplanterStandort } from "#shared/geplanteStandorte";
import type {
  LocationDto,
  TreatmentPageDto,
} from "~/lib/strapi/dto/collections";
import type { BreadcrumbItem } from "~/lib/ui/types";
import { mapLocationFixedBlocks } from "~/lib/strapi/mapper/mapLocationPageBlocks";
import type { LocalizationDto } from "~/lib/strapi/dto/types";
import type { LocationOpenStatus } from "~/lib/strapi/dto/enums";
import type { LocationSiblingHintDto } from "~/lib/strapi/dto/locationSiblings";

/**
 * `slugs` nur für Seiten ausserhalb von /standorte/[city]/[location], die einen
 * festen Standort zeigen (z. B. /willkommen/douglas). Sonst gilt die Route.
 */
export function useLocationPage(slugs?: { citySlug: string; locationSlug: string }) {
  const { locale, fallbackLocale, localeProperties, t } = useI18n();
  const { isAdsMode } = useSiteModeFlags();
  const route = useRoute();
  const currentLocale = (locale.value || fallbackLocale.value) as string;
  const dateLocale = computed(
    () => (localeProperties.value?.iso as string | undefined) ?? currentLocale,
  );
  const location = ref<LocationDto | null>(null);
  const { setzeSeitenStandort } = useSeitenStandort();
  const citySlug = slugs?.citySlug ?? (route.params.citySlug as string);
  const locationSlug = slugs?.locationSlug ?? (route.params.locationSlug as string);
  const locationLocalizations = ref<LocalizationDto[]>([]);
  const cityLocalizations = ref<LocalizationDto[]>([]);
  const locationOpenStatus = ref<LocationOpenStatus>();
  const treatmentPages = ref<TreatmentPageDto[]>([]);
  // Standort-Konsolidierung: Geschwister-Standort der Stadt (Köln Arcaden <->
  // MediaPark) fuer den Hinweis unter den Behandlungskacheln.
  const siblingLocations = ref<LocationSiblingHintDto[]>([]);

  const breadcrumbItems = computed<BreadcrumbItem[]>(() => [
    {
      title: t("locations.breadcrumbTitle"),
      to: "/standorte",
    },
    {
      title: location.value?.city?.name ?? "",
      to: `/standorte/${citySlug}`,
    },
    {
      title: location.value?.name ?? "",
    },
  ]);

  async function fetchWithTreatments(): Promise<boolean> {
    const endpoint = isAdsMode.value
      ? `/locations/${citySlug}/${locationSlug}/with-treatments-ads`
      : `/locations/${citySlug}/${locationSlug}/with-treatments`;

    const { data, error } = await useStrapiFetch<any>(
      endpoint,
      {
        query: {
          locale: currentLocale,
        },
        fetchOptions: {
          key: `location-page:${currentLocale}:${citySlug}:${locationSlug}:${isAdsMode.value ? "ads" : "seo"}`,
        },
      },
    );

    if (error.value) {
      throw handleFetchError(error.value, t);
    }

    if (!data.value?.data) {
      throw handleNotFound(t);
    }

    location.value = data.value.data.location;
    // #78: Ab hier kennt die Seite ihren Standort. Jeder Buchungsknopf, der
    // keine eigenen Buchungsdaten traegt, faellt darauf zurueck, statt den
    // Standortwaehler zu oeffnen.
    setzeSeitenStandort(data.value.data.location);
    treatmentPages.value = data.value.data.treatmentPages;
    siblingLocations.value = data.value.data.siblingLocations ?? [];
    locationLocalizations.value = data.value.data.location?.localizations ?? [];
    cityLocalizations.value =
      data.value.data.location?.city?.localizations ?? [];
    locationOpenStatus.value = data.value.data.locationOpenStatus;

    return true;
  }

  const { brandName, brandNameShort } = useBrand();
  const fixedBlocks = computed(() =>
    mapLocationFixedBlocks(
      location.value as LocationDto,
      locationOpenStatus.value as LocationOpenStatus,
      brandName.value,
      treatmentPages.value,
      t,
      dateLocale.value,
      currentLocale,
      isAdsMode.value,
    ),
  );

  const seo = computed(() => {
    const loc = location.value;
    const stadtName = (loc?.city?.name ?? "").trim().toLowerCase();
    const nameEnthaeltStadt =
      !!stadtName && (loc?.name ?? "").toLowerCase().includes(stadtName);
    const locationType = loc?.type
      ? t(`locations.location.locationType.${loc.type}`)
      : "";
    return {
      // TSEO-04: Filialen ohne Eroeffnungsdatum ("coming soon") nicht in den
      // Index, wie in der Sitemap. Mit Datum (openSoon) bleiben sie drin.
      ...(loc &&
      getLocationStatus(loc.newOpeningDate) === "comingSoon" &&
      !istIndexierbarerGeplanterStandort(loc.city?.slug, loc.slug)
        ? { metaRobots: "noindex, follow" }
        : {}),
      // „MY Douglas Flagship München München“: Steckt die Stadt schon im
      // Filialnamen, nicht noch einmal anhängen.
      metaTitle: t("locations.location.seo.title", {
        brandNameShort: brandNameShort.value,
        locationType,
        street: loc?.address?.street ?? "",
        houseNumber: loc?.address?.houseNumber ?? "",
        postalCode: loc?.address?.postalCode ?? "",
        city: nameEnthaeltStadt ? "" : (loc?.city?.name ?? ""),
        locationName: loc?.name ?? "",
      })
        .replace(/\s{2,}/g, " ")
        .replace(/\s+\|/g, " |")
        .trim(),
      metaDescription: t("locations.location.seo.description", {
        brandName: brandName.value,
        city: loc?.city?.name ?? "",
        location: loc?.name ?? "",
        locationName: loc?.name ?? "",
      }),
    };
  });

  return {
    fetchWithTreatments,
    location,
    fixedBlocks,
    breadcrumbItems,
    locationLocalizations,
    cityLocalizations,
    siblingLocations,
    seo,
  };
}
