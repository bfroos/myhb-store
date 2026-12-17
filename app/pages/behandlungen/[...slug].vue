<template>
  <UiOrganismBaseBreadcrumb v-if="!isAdsMode" :items="breadcrumbItems" />
  <!-- E24 SEO-Pilot Lippen (shared/seoPilotLippen.ts): eigener Hub -->
  <PagesTreatmentSeoHubPage
    v-if="seoPilotHub && fixedBlocks.hero"
    :hero="fixedBlocks.hero"
    :treatment-page="treatmentPage"
    :content="hubContent"
  />
  <template v-else>
  <BlockTreatmentHero
    v-if="fixedBlocks.hero"
    v-bind="heroWithSeoH1"
    show-floating-cta
  />
  <BlockHyaluronAktion v-if="aktionsArt" :art="aktionsArt" />
  <BlockRenderer v-if="promoBlocks.length" :blocks="promoBlocks" />
  <BlockTreatmentAnswer
    v-if="answer"
    :headline="answerHeadline(treatmentPage?.pathKey, treatmentPage?.name)"
    :text="answer"
  />
  <PagesTreatmentOrderedBlocks
    :fixed-blocks="fixedBlocks"
    :order="COMMON_TREATMENT_BLOCK_ORDER"
  >
    <template #reviewer="{ inline }">
      <UiMoleculeMedicalReviewerSignature
        v-if="!isAdsMode"
        :reviewer="reviewer"
        :date="treatmentUpdatedAt"
        :inline="inline"
      />
    </template>
  </PagesTreatmentOrderedBlocks>
  <!-- myhb-os#1445: Hautanalyse nur bei Themen, die sie misst (shared/hautanalyseCta.ts) -->
  <BlockHautanalyseCta v-if="hautanalyseSlug" :content="hautanalyseSlug" />
  </template>
  <BlockPurchaseFaq
    v-if="purchase.length"
    :headline="`Fragen vor der Buchung`"
    :faqs="purchase"
  />
  <PagesTreatmentRelatedArticles
    v-if="!isAdsMode && relatedArticles.length"
    :articles="relatedArticles"
  />
  <BlockLocationTeasers
    v-if="hasTreatmentLocations && !seoPilotHub"
    :headline="treatmentLocationTeasersHeadline"
    :locations="treatmentLocations"
    :treatment-path-key="treatmentPage?.pathKey"
    :treatment-name="isAdsMode ? undefined : treatmentPage?.name"
    :show-filters="false"
  />
  <!-- Pilot-Hub: Standortliste steht schon in der Standorttabelle -->
  <BlockRenderer v-if="restBlocks.length && !seoPilotHub" :blocks="restBlocks" />
  <!-- go.: Sternchen-Erklaerung + regulaerer Preis (nicht mehr im Hero) -->
  <BlockAdsPriceFootnote
    v-if="isAdsMode && fixedBlocks.hero"
    :treatment="fixedBlocks.hero.treatment"
    :treatment-path-key="fixedBlocks.hero.treatmentPathKey"
  />
</template>
<script setup lang="ts">
import type { TreatmentType } from "~/lib/strapi/dto/enums";
import { COMMON_TREATMENT_BLOCK_ORDER } from "~/lib/blocks/treatmentBlockOrder";
import { buildVideoObjectSchema } from "~/utils/schemaVideo";
import { SEO_HUB_LIPPEN, isSeoPilotHub } from "#shared/seoPilotLippen";
import { answerHeadline, treatmentAnswer } from "#shared/treatmentAnswer";
import { purchaseFaqs } from "#shared/purchaseFaq";
import { seoTitleFor } from "#shared/seoTitles";
import { aktionspreisDeep, hyaluronAktion, zeigtHyaluronHinweis } from "#shared/wwwHyaluronAktion";
import { zeigtZonenHinweis } from "#shared/wwwBotoxAktion";
import { hinweisArt } from "#shared/wwwAktionHinweis";
import { anfrageZiel, isKlinikBehandlung } from "#shared/klinik";
import { hatHautanalyseBlock, seitenSlug } from "#shared/hautanalyseCta";

const config = useRuntimeConfig();
const { isAdsMode } = useSiteModeFlags();
const hubContent = computed(() => {
  const aktion = hyaluronAktion();
  return aktion ? aktionspreisDeep(SEO_HUB_LIPPEN, aktion.preisCent) : SEO_HUB_LIPPEN;
});
const { t } = useI18n();
const {
  fetchTreatment,
  fixedBlocks,
  breadcrumbItems,
  seo,
  localizations,
  blocks,
  treatmentPage,
} = useTreatmentPage();
const aktionsArt = computed(() => {
  const key = treatmentPage.value?.pathKey;
  const id = (treatmentPage.value as any)?.treatment?.documentId;
  return hinweisArt(zeigtHyaluronHinweis(key, id), zeigtZonenHinweis(key, id));
});
const { locations: treatmentLocations, fetchLocations } = useLocationFinder();
const { articles: relatedArticles, fetchRelated: fetchRelatedArticles } =
  useRelatedArticles();

const treatmentType = computed<TreatmentType | undefined>(() => {
  // Blatt-Seiten (z.B. /behandlungen/botox/stirnfalte) haben ein eigenes
  // treatment mit type.
  const own = treatmentPage.value?.treatment?.type;
  if (own) return own;
  // Kategorieseiten (z.B. /behandlungen/botox) haben KEIN eigenes treatment
  // (treatment == null). Den Behandlungstyp aus der ersten verknüpften
  // Unterbehandlung ableiten, damit der Standorte-Block die buchbaren
  // Standorte korrekt nach Typ filtern kann (minimally-invasive vs. operational
  // etc.). Setzt voraus, dass die by-path-Antwort "type" bei
  // relatedTreatments.treatmentPages[].treatment mitliefert (siehe myhb-cms).
  const relatedPages = (treatmentPage.value as any)?.relatedTreatments
    ?.treatmentPages as
    | Array<{ treatment?: { type?: TreatmentType } }>
    | undefined;
  return relatedPages?.find((p) => p?.treatment?.type)?.treatment?.type;
});

// Klinik-Regel (E28 #1636): OP-Seiten fuehren in den Anfrage-Funnel.
provideKlinikSeite(() =>
  isKlinikBehandlung({ type: treatmentType.value, pathKey: treatmentPage.value?.pathKey })
    ? anfrageZiel(treatmentPage.value?.pathKey)
    : null,
);

// Aktionsbloecke (blocks.promo-hero) stehen direkt unter dem Hero, damit eine
// laufende Aktion sofort sichtbar ist; alle anderen Bloecke bleiben unten.
const promoBlocks = computed(() =>
  (blocks.value ?? []).filter((b) => b.__component === "blocks.promo-hero"),
);
const restBlocks = computed(() =>
  (blocks.value ?? []).filter((b) => b.__component !== "blocks.promo-hero"),
);

const hasTreatmentLocations = computed(
  () => (treatmentLocations.value?.length ?? 0) > 0,
);

const treatmentLocationTeasersHeadline = computed(() =>
  t("treatments.treatment.locationTeasers.headline", {
    treatment: treatmentPage.value?.name ?? "",
  }),
);

const treatmentPageLoaded = await fetchTreatment();
// E24 #314: Kurzantwort (nur www, Deutsch)
const { locale: answerLocale } = useI18n();
const answer = computed(() => {
  if (isAdsMode.value || answerLocale.value !== "de") return null;
  const t = (treatmentPage.value as any)?.treatment;
  return treatmentAnswer({
    pathKey: treatmentPage.value?.pathKey,
    name: treatmentPage.value?.name,
    priceInEuroCent: t?.priceInEuroCent,
    isStartingPrice: t?.isStartingPrice,
  });
});
// myhb-os#1445: Block zur kostenlosen Hautanalyse (nur www, Deutsch).
const hautanalyseSlug = computed(() => {
  if (isAdsMode.value || answerLocale.value !== "de") return null;
  const pathKey = treatmentPage.value?.pathKey;
  return hatHautanalyseBlock(pathKey) ? seitenSlug(pathKey) : null;
});
// www: E24 SEO-Pilot, Hub "Lippen aufspritzen" (nur Deutsch).
const { locale: seoLocale } = useI18n();
const seoPilotHub = computed(
  () => !isAdsMode.value && seoLocale.value === "de" && isSeoPilotHub(treatmentPage.value?.pathKey),
);
// E24 #315: Title/H1 auf den Suchbegriff, Preis aus Strapi (nur www, Deutsch).
const seoTitle = computed(() =>
  !isAdsMode.value && seoLocale.value === "de"
    ? seoTitleFor(treatmentPage.value?.pathKey, (treatmentPage.value as any)?.treatment)
    : null,
);
const heroWithSeoH1 = computed(() =>
  seoTitle.value?.h1
    ? { ...fixedBlocks.value.hero, headlinePrefix: undefined, headline: seoTitle.value.h1, headlineSuffix: undefined }
    : fixedBlocks.value.hero,
);

if (treatmentPageLoaded) {
  if (treatmentType.value) {
    await fetchLocations({
      treatmentType: treatmentType.value,
      pathKey: treatmentPage.value?.pathKey,
    });
  }
  usePageI18nParams(localizations.value, "pathKey");
  await setPageSeo(
    seoPilotHub.value
      ? { ...(seo.value ?? {}), metaTitle: hubContent.value.metaTitle, metaDescription: hubContent.value.metaDescription }
      : seoTitle.value
        ? ({ ...(seo.value ?? {}), metaTitle: seoTitle.value.title } as any)
        : seo.value,
  );
  await fetchRelatedArticles(
    treatmentPage.value?.pathKey?.split("/")[0],
    3,
    treatmentPage.value?.pathKey ?? undefined,
  );
}

// Schema.org MedicalProcedure
const route = useRoute();
const { brandName } = useBrand();
const appConfig = useAppConfig();

// TSEO-12: Pruefer aus Strapi (Feld medicalReviewer), sonst Dr. Ruppert.
const reviewer = computed(() =>
  resolveMedicalReviewer((treatmentPage.value as any)?.medicalReviewer),
);
const treatmentUpdatedAt = computed(
  () => (treatmentPage.value as any)?.updatedAt ?? null,
);

// Pilot-Hub gibt MedicalProcedure und FAQPage selbst aus (HubPage.vue).
const medicalProcedureSchema = computed(() =>
  seoPilotHub.value ? null : buildGeneralMedicalProcedureSchema(treatmentPage.value, {
    publicUrl: (config.public.publicUrl as string) || "",
    path: route.path,
    brandName: brandName.value,
    ratingValue: appConfig.seo?.aggregateRating?.ratingValue,
    reviewCount: appConfig.seo?.aggregateRating?.reviewCount,
    omitOffer: isAdsMode.value,
  }),
);

// Schema.org BreadcrumbList: kommt aus BaseBreadcrumb (TSEO-12)

// Schema.org FAQPage (nur wenn FAQ-Block vorhanden)
// #317: Kauf-Fragen im selben FAQPage-Schema (nur eins je Seite erlaubt)
const toRich = (f: { question: string; answer: string }) => ({
  question: f.question,
  answer: [{ type: "paragraph", children: [{ type: "text", text: f.answer }] }],
});
const strapiFaqs = computed<any[]>(() => {
  const faq = fixedBlocks.value?.faq as any;
  if (!faq) return [];
  return [...(faq.faqs ?? []), ...(faq.faqSets ?? []).flatMap((set: any) => set.faqs ?? [])];
});
// E24 #317: Fragen mit Kaufabsicht (nur www, Deutsch)
const { locale: faqLocale } = useI18n();
const purchase = computed(() => {
  if (isAdsMode.value || faqLocale.value !== "de") return [];
  const t = (treatmentPage.value as any)?.treatment;
  return purchaseFaqs({
    pathKey: treatmentPage.value?.pathKey,
    priceInEuroCent: t?.priceInEuroCent,
    isStartingPrice: t?.isStartingPrice,
    existingQuestions: strapiFaqs.value.map((f: any) => String(f?.question ?? "")),
  });
});
const faqSchema = computed(() => {
  if (seoPilotHub.value) return null;
  const all = [...strapiFaqs.value, ...purchase.value.map(toRich)];
  return all.length ? buildFaqPageSchema(all as any) : null;
});

// Schema.org VideoObject
const videoSchema = computed(() => {
  if (seoPilotHub.value) return null;
  const about = fixedBlocks.value?.about as any;
  return buildVideoObjectSchema({
    media: about?.mediaItems?.[0],
    poster: about?.poster,
    name: about?.headline || treatmentPage.value?.name || "",
    description: about?.intro || about?.headline || "",
  });
});

// Schema.org MedicalWebPage (medizinisch geprueft von / lastReviewed)
const medicalWebPageSchema = computed(() =>
  buildMedicalWebPageSchema({
    publicUrl: (config.public.publicUrl as string) || "",
    path: route.path,
    reviewer: reviewer.value,
    lastReviewed: treatmentUpdatedAt.value,
    brandName: brandName.value,
  }),
);

useSchemaOrg(medicalProcedureSchema);
useSchemaOrg(faqSchema);
useSchemaOrg(videoSchema);
useSchemaOrg(medicalWebPageSchema);
</script>
