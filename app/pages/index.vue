<template>
  <!-- Anordnung der Arztbloecke, siehe assets/css/startseite.css (Bewegung: seiten-motion.css) -->
  <div :class="{ 'start-bewegt': !isAdsMode }">
    <BlockRenderer v-if="blocks && blocks.length > 0" :blocks="sichtbareBloecke" schwebende-leiste>
      <!-- myhb-os#1445: sichtbarer Link zur kostenlosen Hautanalyse direkt unter dem ersten Block -->
      <template v-if="zeigeHautanalyse" #nach-erstem-block>
        <BlockHautanalyseTeaser />
      </template>
    </BlockRenderer>
    <BlockStadtBehandlungen v-if="stadtLinks.length" :staedte="stadtLinks" />
    <BlockLocationTeasers
      v-if="homepageLocations.length > 0"
      :headline="$t('locations.discoverLocations')"
      :locations="homepageLocations"
      :show-filters="true"
      ein-link
    />
  </div>
</template>

<script setup lang="ts">
import { startseiteBloecke, startseiteStadtLinks } from "#shared/startseiteLinks";

const { fetchHomepage, seo, blocks } = useHomepage();
const { fetchWithLocations, locations } = useLocationsPage();
const homepageLocations = computed(() => locations.value.open ?? []);

const homepageLoaded = await fetchHomepage();
await fetchWithLocations();

if (homepageLoaded) {
  await setPageSeo(seo.value);
}

// Schema.org WebSite + Organization (Homepage only)
const config = useRuntimeConfig();
const appConfig = useAppConfig();
const globals = useGlobals();
const { isAdsMode } = useSiteModeFlags();
const { locale } = useI18n();
const zeigeHautanalyse = computed(() => !isAdsMode.value && locale.value === "de");
// Links auf Lippen, Botox und Hyaluron buendeln, Arztbloecke nebeneinander
const sichtbareBloecke = computed(() =>
  !isAdsMode.value && locale.value === "de" ? startseiteBloecke(blocks.value as any[]) : blocks.value,
);

const stadtLinks = computed(() =>
  !isAdsMode.value && locale.value === "de" ? startseiteStadtLinks(homepageLocations.value as any[]) : [],
);

const logoUrl = appConfig.seo?.organization?.logo?.url
  ? `${config.public.publicUrl}${appConfig.seo.organization.logo.url}`
  : appConfig.seo?.organization?.logo?.fallback;

const websiteSchema = computed(() =>
  buildWebSiteSchema({
    publicUrl: (config.public.publicUrl as string) || "",
    path: "/",
    logoUrl,
  }),
);


useSchemaOrg(websiteSchema);

// #308: FAQPage aus dem FAQ-Block der Startseite (sichtbare Fragen)
const homeFaqSchema = computed(() => {
  const faq = (blocks.value ?? []).find((b: any) => b?.__component === "blocks.faq") as any;
  if (!faq || isAdsMode.value) return null;
  const items = [...(faq.faqs ?? []), ...(faq.faqSets ?? []).flatMap((set: any) => set?.faqs ?? [])];
  return items.length ? buildFaqPageSchema(items) : null;
});
useSchemaOrg(homeFaqSchema);
</script>

<style src="~/assets/css/startseite.css"></style>
