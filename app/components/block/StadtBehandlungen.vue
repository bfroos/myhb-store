<template>
  <!-- Startseite: direkte Links auf Botox und Lippen in Köln, Berlin, Düsseldorf
       (Benjamin 17.12.2026), siehe shared/startseiteLinks.ts -->
  <UiLayoutSectionBlock>
    <UiLayoutCardSurface>
      <nav class="stadtBehandlungen" aria-labelledby="stadt-behandlungen-titel">
        <h2 id="stadt-behandlungen-titel" class="stadtBehandlungen__titel">
          Botox und Lippen aufspritzen in deiner Stadt
        </h2>
        <ul class="stadtBehandlungen__liste">
          <li v-for="link in links" :key="link.href">
            <NuxtLink :to="link.href" class="stadtBehandlungen__link">
              <span>{{ link.label }}</span>
              <IconArrowRight size="1.25em" stroke="2" aria-hidden="true" />
            </NuxtLink>
          </li>
        </ul>
      </nav>
    </UiLayoutCardSurface>
  </UiLayoutSectionBlock>
</template>

<script setup lang="ts">
import { IconArrowRight } from "@tabler/icons-vue";
import type { FooterCity } from "#shared/cityLinks";

const props = defineProps<{ staedte: FooterCity[] }>();

// Erst Botox in allen Staedten, dann Lippen: so stehen die Reihen untereinander.
const links = computed(() => [0, 1].flatMap((i) => props.staedte.flatMap((s) => s.links[i] ?? [])));
</script>

<style scoped>
.stadtBehandlungen {
  padding: var(--space-card-pad);
}

.stadtBehandlungen__titel {
  margin-bottom: var(--space-500);
}

.stadtBehandlungen__liste {
  display: grid;
  gap: var(--space-300);
}

@media (min-width: 768px) {
  .stadtBehandlungen__liste {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.stadtBehandlungen__link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-300);
  min-height: 44px;
  padding: var(--space-400);
  font-weight: var(--font-bold);
  color: var(--color-text);
  text-decoration: none;
  background: var(--card-color-bg-sub);
  border-radius: var(--border-radius-card-sm);
}

.stadtBehandlungen__link:hover,
.stadtBehandlungen__link:focus-visible {
  text-decoration: underline;
}
</style>
