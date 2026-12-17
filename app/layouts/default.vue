<template>
  <div class="app">
    <BaseAppHeader />
    <!-- Bewegung nur auf www, siehe assets/css/seiten-motion.css -->
    <main :class="{ 'seite-bewegt': !isAdsMode }">
      <slot />
    </main>
    <BaseAppFooter />
    <Toast />
    <DynamicDialog />
  </div>
</template>

<script setup lang="ts">
const { isAdsMode } = useSiteModeFlags();
</script>

<style src="~/assets/css/seiten-motion.css"></style>
<style scoped>
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
.app > :nth-child(2) {
  flex: 1;
}
</style>
