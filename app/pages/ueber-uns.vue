<template>
  <BlockRenderer v-if="blocks && blocks.length > 0" :blocks="blocks" />
  <BlockHautanalyseCta content="ueber-uns" medium="seite" titel="Deine Hautanalyse per Selfie" />
</template>

<script setup lang="ts">
const { fetchPage, seo, blocks } = useAboutUsPage();

const pageLoaded = await fetchPage();

if (pageLoaded) {
  await setPageSeo(seo.value);
}
</script>
