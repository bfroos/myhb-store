<template>
  <UiOrganismBaseBreadcrumb :items="breadcrumbItems" />
  <UiMoleculeMedicalReviewerSignature
    :reviewer="reviewer"
    :date="article?.displayDate"
  />
  <!-- E24 #316: Preiszeile oben, Buchungsbox unter dem Artikel (nur www, Deutsch) -->
  <BlogTreatmentBox v-if="bookingPathKey" :path-key="bookingPathKey" compact />
  <BlogKlinikBox v-else-if="zeigeKlinikBox" :behandlung="klinikBehandlung!" compact />
  <PagesBlogArticleBlock
    :headline="article?.headline"
    :intro="article?.intro"
    :cover="article?.cover"
    :components="article?.components"
    :displayDate="article?.displayDate"
    :footnotes="article?.footnotes"
  >
    <!-- Ratgeber-Layout (myhb-os#418): Behandlung, Kundenvideos, Hautanalyse -->
    <template v-if="bookingPathKey" #behandlung>
      <BlogTreatmentBox :path-key="bookingPathKey" card />
    </template>
    <template v-if="bookingPathKey" #mitte>
      <BlogStoryVideos :path-key="bookingPathKey" />
    </template>
    <template v-if="bilder[0]" #bild1>
      <BlogArticleImage :bild="bilder[0]" />
    </template>
    <template v-if="bilder[1]" #bild2>
      <BlogArticleImage :bild="bilder[1]" />
    </template>
    <template v-if="zeigeHautanalyse" #ende>
      <BlockHautanalyseCta :content="`ratgeber-${slug}`" medium="ratgeber" />
    </template>
  </PagesBlogArticleBlock>
  <!-- Bedingungen zum Aktionspreis (shared/wwwHyaluronAktion.ts, wwwBotoxAktion.ts) -->
  <BlockHyaluronAktion v-if="aktionsArt" :art="aktionsArt" />
  <BlogTreatmentBox v-if="bookingPathKey" :path-key="bookingPathKey" />
  <BlogKlinikBox v-else-if="zeigeKlinikBox" :behandlung="klinikBehandlung!" />
</template>

<script setup lang="ts">
import { blogKlinikBehandlung, blogTreatmentPathKey } from "#shared/blogTreatment";
import { ANFRAGE_MODAL_PREFIX } from "#shared/klinik";
import { hatHautanalyseBlock } from "#shared/hautanalyseCta";
import { blogBilder } from "#shared/blogBilder";
import { enthaeltAktionsBehandlung, zeigtHyaluronHinweis } from "#shared/wwwHyaluronAktion";
import { enthaeltZonenBehandlung, zeigtZonenHinweis } from "#shared/wwwBotoxAktion";
import { hinweisArt } from "#shared/wwwAktionHinweis";

const { fetchPage, seo, article, breadcrumbItems, localizations } = useBlogArticlePage();
const { isAdsMode } = useSiteModeFlags();
const { locale: blogLocale } = useI18n();
const blogRoute = useRoute();
const bookingPathKey = computed(() =>
  !isAdsMode.value && blogLocale.value === "de"
    ? blogTreatmentPathKey(String(blogRoute.params.slug ?? ""))
    : null,
);

const slug = computed(() => String(blogRoute.params.slug ?? ""));
const bilder = computed(() => (!isAdsMode.value && blogLocale.value === "de" ? blogBilder(slug.value) : []));
const zeigeHautanalyse = computed(() => !!bookingPathKey.value && hatHautanalyseBlock(bookingPathKey.value));

// Benjamin 07.12.2026: OP-Artikel (Haartransplantation, Brust-OP, ...) fuehren
// zur Anfrage an die Klinik. Jeder "Termin buchen"-/Haaranalyse-Knopf aus Strapi
// oeffnet dann den Anfrage-Funnel (SharedButton), der 20-%-Block faellt weg.
const klinikBehandlung = computed(() =>
  blogKlinikBehandlung(
    String(blogRoute.params.slug ?? ""),
    (article.value as any)?.category?.slug ?? null,
  ),
);
provideKlinikSeite(() =>
  klinikBehandlung.value === null ? null : `${ANFRAGE_MODAL_PREFIX}${klinikBehandlung.value}`,
);
const zeigeKlinikBox = computed(() => klinikBehandlung.value !== null && blogLocale.value === "de");

const aktionsArt = computed(() => {
  // englische Artikel haben keine Buchungsbox, darum zusaetzlich ueber den Slug
  const pathKeys = [bookingPathKey.value, blogTreatmentPathKey(slug.value)];
  const inhalt = article.value?.components;
  return hinweisArt(
    pathKeys.some((k) => zeigtHyaluronHinweis(k)) || enthaeltAktionsBehandlung(inhalt),
    pathKeys.some((k) => zeigtZonenHinweis(k)) || enthaeltZonenBehandlung(inhalt),
  );
});

const pageLoaded = await fetchPage();

if (pageLoaded) {
  // Reihenfolge zaehlt: setPageSeo liest die von usePageI18nParams gemeldete
  // Sprachabdeckung, um nur existierende hreflang-Alternates auszugeben.
  usePageI18nParams(localizations.value, "slug");
  await setPageSeo(seo.value, article.value?.cover);
}

// Schema.org BlogPosting
const config = useRuntimeConfig();
const globals = useGlobals();
const appConfig = useAppConfig();
const route = useRoute();

// TSEO-12: Autor aus Strapi, falls gepflegt, sonst Dr. Ruppert; Pruefer
// ebenso (resolveMedicalReviewer). Beide Felder gibt es in Strapi noch nicht.
const author = computed(() =>
  resolveMedicalReviewer((article.value as any)?.author),
);
const reviewer = computed(() =>
  resolveMedicalReviewer((article.value as any)?.medicalReviewer),
);

const blogPostingSchema = computed(() => {
  const logoUrl = appConfig.seo?.organization?.logo?.url
    ? `${config.public.publicUrl}${appConfig.seo.organization.logo.url}`.replace(/([^:]\/)\/+/g, "$1")
    : appConfig.seo?.organization?.logo?.fallback;

  const publicUrl = (config.public.publicUrl as string) || "";
  const brandName = globals.value?.brand?.name ?? "";

  return buildBlogPostingSchema(article.value, {
    publicUrl,
    path: route.path,
    brandName,
    logoUrl,
    author:
      buildReviewerPersonSchema(author.value, publicUrl, brandName) ?? undefined,
    reviewedBy: buildReviewerPersonSchema(reviewer.value, publicUrl, brandName),
  });
});

useSchemaOrg(blogPostingSchema);


// Schema.org FAQPage (nur wenn FAQ-Block im Artikel vorhanden)
const faqSchema = computed(() => {
  const components = (article.value?.components ?? []) as any[];

  const items = components.flatMap((block) => {
    // blocks.faq — relationsbasiert (faqs + faqSets)
    if (block?.__component === "blocks.faq") {
      const directFaqs = block.faqs ?? [];
      const faqSetsItems = (block.faqSets ?? []).flatMap(
        (set: any) => set.faqs ?? [],
      );
      return [...directFaqs, ...faqSetsItems].map((faq: any) => ({
        question: faq.question,
        answer: faq.answer,
      }));
    }

    // blocks.faq-accordion — self-contained { q, a }
    if (block?.__component === "blocks.faq-accordion") {
      return (block.items ?? []).map((item: any) => ({
        question: item.q,
        answer: [
          {
            type: "paragraph",
            children: [{ type: "text", text: item.a ?? "" }],
          },
        ],
      }));
    }

    return [];
  });

  return buildFaqPageSchema(items as any);
});

useSchemaOrg(faqSchema);
</script>
