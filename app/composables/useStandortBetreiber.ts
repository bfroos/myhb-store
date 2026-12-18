import type { StandortBetreiber } from "#shared/standortBetreiber";

/** E32 store#409: Partner-Praxis eines Standorts (null bei MYHB-Standorten). */
export function useStandortBetreiber(slug: MaybeRefOrGetter<string | null | undefined>) {
  const s = computed(() => String(toValue(slug) ?? ""));
  const { data } = useFetch<{ betreiber: StandortBetreiber | null }>(() => `/api/standort-betreiber/${s.value}`, {
    key: computed(() => `standort-betreiber-${s.value}`),
    immediate: true,
    default: () => ({ betreiber: null }),
    watch: [s],
  });
  return computed(() => (s.value ? (data.value?.betreiber ?? null) : null));
}
