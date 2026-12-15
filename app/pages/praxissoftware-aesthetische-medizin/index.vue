<template>
  <PraxissoftwareSeite :seite="seite" />
</template>

<script setup lang="ts">
/** Hauptseite Praxissoftware (E34, myhb-app/myhb-os#2471). Inhalt: shared/praxissoftware.ts */
import PraxissoftwareSeite from "~/components/software/PraxissoftwareSeite.vue";
import { findeSwSeite } from "#shared/praxissoftware";

const seite = findeSwSeite("")!;
</script>
