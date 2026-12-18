<template><div /></template>

<script setup lang="ts">
// Kurze Adresse für den QR-Code auf der Douglas-Gutscheinkarte (18.12.2026).
// Der QR-Code trägt nur /douglas, damit er grob und gut lesbar bleibt; die Herkunft
// (utm_*) setzt erst diese Weiterleitung, außer der Aufruf bringt eigene mit.
const route = useRoute();
const query = Object.keys(route.query).some((k) => k.startsWith("utm_"))
  ? route.query
  : {
      ...route.query,
      utm_source: "douglas",
      utm_medium: "gutscheinkarte",
      utm_campaign: "partner-douglas-muenchen",
      utm_content: "qr",
    };
await navigateTo({ path: "/willkommen/douglas", query }, { redirectCode: 302 });
</script>
