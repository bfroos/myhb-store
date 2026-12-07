<template>
  <div ref="rootEl" class="locationMap">
    <div v-if="!isReady && !didTimeout" class="locationMap__loading">
      <UiLayoutIconWrapper :size="40" rotate>
        <IconLoader />
      </UiLayoutIconWrapper>
    </div>

    <!-- Store#79: Google Maps überträgt Daten an Google und lädt deshalb erst
         nach Einwilligung (Cookiebot „Präferenzen“). Bis dahin eine lokale,
         gezeichnete Kartenfläche mit Pin statt eines grauen Kastens; sie
         ruft nichts bei Google oder anderen Diensten ab. -->
    <div
      v-else-if="(!isReady && didTimeout) || !hasPreferencesConsent"
      class="locationMap__consent"
    >
      <svg
        class="locationMap__sketch"
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
      >
        <rect width="400" height="300" class="sketch__land" />
        <path d="M-10 230 C 80 200, 140 260, 230 235 S 360 190, 420 215 L 420 320 L -10 320 Z" class="sketch__water" />
        <rect x="262" y="38" width="92" height="64" rx="10" class="sketch__park" />
        <rect x="34" y="150" width="70" height="46" rx="8" class="sketch__park" />
        <g class="sketch__street sketch__street--main">
          <path d="M-10 128 L 410 96" />
          <path d="M168 -10 L 214 310" />
        </g>
        <g class="sketch__street">
          <path d="M-10 54 L 410 30" />
          <path d="M-10 196 L 410 168" />
          <path d="M70 -10 L 104 310" />
          <path d="M300 -10 L 330 310" />
          <path d="M120 60 L 260 140" />
        </g>
      </svg>
      <span class="locationMap__pin" aria-hidden="true">
        <img :src="markerSrc" alt="" width="40" height="40">
      </span>
      <div class="locationMap__consentCard">
        <IconMapPin class="locationMap__consentIcon" size="1.25em" aria-hidden="true" />
        <div>
          <p class="locationMap__consentTitle">
            {{ singleName ?? $t("googleMaps.consentRequired") }}
          </p>
          <p class="locationMap__consentText">
            {{ $t("googleMaps.consentDescription") }}
          </p>
          <UiAtomBaseButton
            type="button"
            variant="link"
            size="sm"
            class="locationMap__consentButton"
            @click="openCookieSettings"
          >
            {{ $t("googleMaps.consentButton") }}
          </UiAtomBaseButton>
        </div>
      </div>
    </div>

    <div v-show="isReady && hasPreferencesConsent" ref="mapEl"></div>
  </div>
</template>
<script setup lang="ts">
import { IconLoader, IconMapPin } from "@tabler/icons-vue";
import type { Marker as ClusterMarker } from "@googlemaps/markerclusterer";
import { loadGoogleMaps } from "~/composables/useGoogleMaps";
import markerIcon from "~/assets/images/my-circle.svg";

export type Location = {
  id: string | number;
  name: string;
  slug: string;
  newOpeningDate?: string;
  coordinates?: { lat?: number | string; long?: number | string };
  city?: { slug: string };
};

type MarkerClustererInstance = InstanceType<
  typeof import("@googlemaps/markerclusterer").MarkerClusterer
>;

const props = defineProps<{
  locations: Location[];
  fitBoundsLocations?: Location[] | null;
  onMarkerClick?: (loc: Location) => void;
}>();

const { hasPreferencesConsent, openCookieSettings, isReady, didTimeout } =
  useCookiebot();

// Platzhalter ohne Einwilligung: eigenes Pin-Bild, bei genau einem Standort
// dessen Name als Titel.
const markerSrc =
  typeof markerIcon === "string"
    ? markerIcon
    : ((markerIcon as { default?: string })?.default ?? "");
const singleName = computed(() =>
  props.locations.length === 1 ? props.locations[0]?.name || null : null,
);

const emit = defineEmits<{
  (e: "markerClick", loc: Location): void;
}>();

const mapEl = ref<HTMLDivElement | null>(null);
const mapRef = shallowRef<google.maps.Map | null>(null);
const markersRef = shallowRef<ClusterMarker[]>([]);
const clustererRef = shallowRef<MarkerClustererInstance | null>(null);
const MarkerClustererClassRef = shallowRef<
  typeof import("@googlemaps/markerclusterer").MarkerClusterer | null
>(null);
const AdvancedMarkerRef = shallowRef<
  typeof google.maps.marker.AdvancedMarkerElement | null
>(null);

const config = useRuntimeConfig();
const mapId = config.public.googleMapsMapId as string | undefined;
const localePath = useLocalePath();
const router = useRouter();

function openLocation(loc: Location) {
  if (loc.city?.slug && loc.slug) {
    void router.push(
      localePath({
        name: "standorte-citySlug-locationSlug",
        params: { citySlug: loc.city.slug, locationSlug: loc.slug },
      }),
    );
  }
  props.onMarkerClick?.(loc);
  emit("markerClick", loc);
}

function toNum(v: unknown): number | null {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}

function createMarkerContent(): HTMLElement {
  const img = document.createElement("img");
  img.src =
    typeof markerIcon === "string"
      ? markerIcon
      : (markerIcon as { default?: string })?.default ?? "";
  img.alt = "";
  img.width = 32;
  img.height = 32;
  img.style.display = "block";
  img.style.cursor = "pointer";
  return img;
}

function createClusterContent(count: number): HTMLElement {
  const el = document.createElement("div");
  el.textContent = String(count);
  el.style.cssText = [
    "display:inline-flex",
    "align-items:center",
    "justify-content:center",
    "min-width:36px",
    "min-height:36px",
    "width:36px",
    "height:36px",
    "border-radius:50%",
    "background:#333",
    "background-color:#333",
    "color:#fff",
    "font-size:14px",
    "font-weight:700",
    "font-family:inherit",
    "line-height:1",
    "box-shadow:0 2px 6px rgba(0,0,0,0.35)",
    "cursor:pointer",
  ].join(";");
  return el;
}

function cleanup() {
  markersRef.value.forEach((m) => {
    if ("map" in m && m.map != null) {
      (m as google.maps.marker.AdvancedMarkerElement).map = null;
    }
  });
  markersRef.value = [];
  if (clustererRef.value) {
    clustererRef.value.clearMarkers();
    clustererRef.value = null;
  }
}

function teardownMap() {
  cleanup();
  mapRef.value = null;
  MarkerClustererClassRef.value = null;
  AdvancedMarkerRef.value = null;
  if (mapEl.value) {
    mapEl.value.innerHTML = "";
  }
}

function renderMarkers() {
  const map = mapRef.value;
  const AdvancedMarkerElement = AdvancedMarkerRef.value;
  const MarkerClustererClass = MarkerClustererClassRef.value;
  if (!map || !AdvancedMarkerElement || !MarkerClustererClass) return;

  cleanup();

  const bounds = new google.maps.LatLngBounds();
  const markers: ClusterMarker[] = [];

  for (const loc of props.locations ?? []) {
    const lat = toNum(loc.coordinates?.lat);
    const lng = toNum(loc.coordinates?.long);
    if (lat == null || lng == null) continue;

    const position = { lat, lng };
    const marker = new AdvancedMarkerElement({
      position,
      map,
      title: loc.name,
      content: createMarkerContent(),
    });
    marker.addListener("gmp-click", () => openLocation(loc));
    markers.push(marker);
    bounds.extend(position);
  }

  markersRef.value = markers;
  clustererRef.value = new MarkerClustererClass({
    map,
    markers,
    renderer: {
      render: (cluster) =>
        new AdvancedMarkerElement({
          position: cluster.position,
          content: createClusterContent(cluster.count),
        }),
    },
  });

  if (markers.length > 0) {
    if (markers.length === 1) {
      const first = (props.locations ?? []).find(
        (l) =>
          toNum(l.coordinates?.lat) != null &&
          toNum(l.coordinates?.long) != null,
      );
      if (first) {
        const lat = toNum(first.coordinates!.lat)!;
        const lng = toNum(first.coordinates!.long)!;
        map.setCenter({ lat, lng });
        map.setZoom(17);
      }
    } else {
      const boundsToFit =
        props.fitBoundsLocations?.length &&
        props.fitBoundsLocations.some(
          (l) =>
            toNum(l.coordinates?.lat) != null &&
            toNum(l.coordinates?.long) != null,
        )
          ? props.fitBoundsLocations
          : null;

      if (boundsToFit && boundsToFit.length > 0) {
        const fitBounds = new google.maps.LatLngBounds();
        for (const loc of boundsToFit) {
          const lat = toNum(loc.coordinates?.lat);
          const lng = toNum(loc.coordinates?.long);
          if (lat != null && lng != null) fitBounds.extend({ lat, lng });
        }
        if (!fitBounds.isEmpty()) {
          map.fitBounds(fitBounds, {
            top: 48,
            right: 48,
            bottom: 48,
            left: 48,
          });
        } else {
          map.fitBounds(bounds);
        }
      } else {
        map.fitBounds(bounds);
      }
    }
  }
}

async function initMap() {
  if (mapRef.value) return;

  const { MarkerClusterer } = await import("@googlemaps/markerclusterer");
  MarkerClustererClassRef.value = MarkerClusterer;

  await loadGoogleMaps();
  const markerLib = (await google.maps.importLibrary(
    "marker",
  )) as google.maps.MarkerLibrary;
  AdvancedMarkerRef.value = markerLib.AdvancedMarkerElement;

  mapRef.value = new google.maps.Map(mapEl.value!, {
    center: { lat: 51.1657, lng: 10.4515 },
    zoom: 5,
    mapId,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
    zoomControl: true,
    rotateControl: false,
    scaleControl: false,
  });

  renderMarkers();
}

// TSEO-13: Google Maps (~30 Dateien plus Kacheln) erst laden, wenn die Karte
// in die Naehe des Bildschirms kommt. Vorher lud sie auf jeder Standortseite
// ~2 s nach dem Aufbau, auch ohne dass jemand zur Karte scrollte.
const rootEl = ref<HTMLElement | null>(null);
const isNearViewport = ref(false);

async function initWhenAllowed() {
  if (!isNearViewport.value || !isReady.value || !hasPreferencesConsent.value) {
    return;
  }
  await initMap();
}

onMounted(async () => {
  if (!import.meta.client || !mapEl.value) return;

  if (!mapId) {
    console.warn("Google Maps: mapId fehlt");
  }

  if (typeof IntersectionObserver === "undefined" || !rootEl.value) {
    isNearViewport.value = true;
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          isNearViewport.value = true;
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(rootEl.value);
  }

  await initWhenAllowed();
});

watch(isNearViewport, () => initWhenAllowed());

watch(
  () => [props.locations, props.fitBoundsLocations],
  () => renderMarkers(),
  { deep: true },
);

watch(hasPreferencesConsent, async (hasConsent) => {
  if (hasConsent) {
    await initWhenAllowed();
  } else {
    teardownMap();
  }
});

watch(isReady, async (ready) => {
  if (!ready) return;
  // If consent was already granted before Cookiebot finished loading, init now.
  await initWhenAllowed();
});
</script>
<style scoped>
.locationMap,
.locationMap > div {
  width: 100%;
  height: 100%;
  min-height: 0;
}

.locationMap__loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-400);
  padding: var(--space-600);
  text-align: center;
  color: var(--color-text-muted);
  background-color: var(--color-gray-900);
}

.locationMap__loading :deep(svg) {
  color: var(--color-text-muted);
}

/* Store#79: gezeichnete Karte statt grauem Kasten (lokal, ohne Google) */
.locationMap__consent {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  min-height: 320px;
  padding: var(--space-500);
  overflow: hidden;
  background: #ebe8e2;
}

.locationMap__sketch {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.sketch__land {
  fill: #ebe8e2;
}
.sketch__water {
  fill: #c9dbe6;
}
.sketch__park {
  fill: #d4e3c8;
}
.sketch__street path {
  fill: none;
  stroke: #fff;
  stroke-width: 7;
  stroke-linecap: round;
}
.sketch__street--main path {
  stroke: #f7f4ee;
  stroke-width: 14;
}

.locationMap__pin {
  position: absolute;
  top: 30%;
  left: 50%;
  transform: translate(-50%, -50%);
  filter: drop-shadow(0 4px 8px rgb(0 0 0 / 0.25));
}
.locationMap__pin img {
  display: block;
}

.locationMap__consentCard {
  position: relative;
  display: flex;
  gap: var(--space-300);
  width: 100%;
  max-width: 420px;
  padding: var(--space-400) var(--space-500);
  border-radius: var(--border-radius-card-sm);
  background: rgb(255 255 255 / 0.94);
  color: var(--color-black);
  text-align: left;
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.12);
}
.locationMap__consentIcon {
  flex: 0 0 auto;
  margin-top: 2px;
}
.locationMap__consentTitle {
  margin: 0;
  font-weight: var(--font-bold);
  font-size: var(--font-md);
  line-height: var(--line-md);
}
.locationMap__consentText {
  margin: var(--space-100) 0 var(--space-200);
  font-size: var(--font-sm);
  line-height: var(--line-sm);
  color: var(--color-gray-700);
}
.locationMap__consentButton {
  color: var(--color-black);
  padding-left: 0;
  padding-right: 0;
}
</style>
