<template>
  <UiOrganismBaseBreadcrumb :items="breadcrumbItems" />
  <BlockPageHeader v-if="fixedBlocks.hero" v-bind="fixedBlocks.hero" />
  <BlockTextContent
    v-if="fixedBlocks.textContent"
    v-bind="fixedBlocks.textContent"
  />
  <BlockDoctorVideos
    :name="doctorName"
    :videos="videos"
    :poster="fixedBlocks.hero?.media"
  />
  <BlockEmployeeQualifications
    v-if="fixedBlocks.qualifications"
    v-bind="fixedBlocks.qualifications"
  />
  <BlockTreatmentTeasers
    v-if="fixedBlocks.treatmentSpecialties"
    v-bind="fixedBlocks.treatmentSpecialties"
  />
  <BlockLocationTeasers
    v-if="fixedBlocks.locations"
    v-bind="fixedBlocks.locations"
  />
  <BlockLocationDoctors v-if="!isAdsMode" :doctor-slug="String($route.params.slug)" />
  <BlockHautanalyseCta :content="`arzt-${$route.params.slug}`" medium="seite" titel="Deine Hautanalyse per Selfie" />
  <BlockReviewsBlock v-if="reviewsBlock" v-bind="reviewsBlock" />
</template>
<script setup lang="ts">
import { mapDoctorReviewsBlock } from "~/lib/strapi/mapper/mapDoctorPageBlocks";
import { arztVideos } from "#shared/arztVideos";

const globals = useGlobals();
const { isAdsMode } = useSiteModeFlags();

const { fetchPage, page, fixedBlocks, seo, breadcrumbItems, localizations } =
  useDoctorPage(globals.value?.brand?.name ?? "");

const pageLoaded = await fetchPage();

const reviewsBlock = computed(() => mapDoctorReviewsBlock(page.value));

if (pageLoaded) {
  // Reihenfolge zaehlt: setPageSeo liest die von usePageI18nParams gemeldete
  // Sprachabdeckung, um nur existierende hreflang-Alternates auszugeben.
  usePageI18nParams(localizations.value, "slug");
  await setPageSeo(seo.value, fixedBlocks.value?.hero?.media ?? null);
}

// #308: Schema.org IndividualPhysician (Name wie auf der Seite, ohne Nachnamen)
const config = useRuntimeConfig();
const route = useRoute();
const doctorName = computed(() => fixedBlocks.value?.hero?.headline ?? "");
const videos = computed(() => arztVideos(route.params.slug, doctorName.value));
const { brandName } = useBrand();
const physicianSchema = computed(() =>
  buildPhysicianSchema({
    publicUrl: (config.public.publicUrl as string) || "",
    path: route.path,
    name: fixedBlocks.value?.hero?.headline ?? "",
    jobTitle: fixedBlocks.value?.hero?.intro ?? null,
    imageUrl: (page.value as any)?.photo?.url ?? null,
    locations: (page.value as any)?.locations ?? [],
    specialties: ((page.value as any)?.treatmentSpecialties ?? []).map((t: any) => t?.name).filter(Boolean),
    brandName: brandName.value,
  }),
);
useSchemaOrg(physicianSchema);
</script>
