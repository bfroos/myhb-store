<template>
  <BlockRenderer v-if="blocks && blocks.length > 0" :blocks="blocks" />
  <BlockHautanalyseCta content="aerzte" medium="seite" titel="Deine Hautanalyse per Selfie" />
</template>

<script setup lang="ts">
const { fetchPage, seo, blocks } = useDoctorsPage();

const pageLoaded = await fetchPage();

if (pageLoaded) {
  await setPageSeo(seo.value);
}
</script>
