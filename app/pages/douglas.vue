<template><div /></template>

<script setup lang="ts">
// Kurze Adresse für den QR-Code auf der Douglas-Gutscheinkarte (18.12.2026).
// Leitet mit allen Parametern auf die eigentliche Seite weiter.
const route = useRoute();
await navigateTo({ path: "/willkommen/douglas", query: route.query }, { redirectCode: 302 });
</script>
