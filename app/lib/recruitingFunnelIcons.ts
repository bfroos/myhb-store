/**
 * Icons fuer die Antwort-Kacheln der Recruiting-Funnels, zugeordnet ueber den
 * Antworttext. Die Texte selbst bleiben in shared/recruitingFunnel.ts: sie
 * werden gespeichert und serverseitig geprueft. Eine Antwort ohne Eintrag
 * hier bekommt einfach kein Icon.
 */
import type { Component } from "vue";
import {
  IconAward,
  IconBuildingStore,
  IconBulb,
  IconCalendarEvent,
  IconClipboardCheck,
  IconClockHour4,
  IconCoins,
  IconConfetti,
  IconDeviceHeartMonitor,
  IconDroplet,
  IconHeartHandshake,
  IconLeaf,
  IconMailOpened,
  IconMapPin,
  IconMicroscope,
  IconMoodSmile,
  IconRosetteDiscountCheck,
  IconRoute,
  IconScale,
  IconSchool,
  IconSearch,
  IconSofa,
  IconSparkles,
  IconStar,
  IconStars,
  IconStethoscope,
  IconTarget,
  IconTrendingUp,
  IconUserCheck,
  IconUsers,
  IconUsersGroup,
  IconVaccine,
} from "@tabler/icons-vue";

const ICONS: Record<string, Component> = {
  "Ich bin aktiv auf der Suche": IconSearch,
  "Ich bin offen für neue Angebote": IconMailOpened,
  "Patientenkontakt & Sinnhaftigkeit": IconHeartHandshake,
  "Kundenkontakt & Sinnhaftigkeit": IconHeartHandshake,
  "Flexibilität & Work-Life-Balance": IconScale,
  "Flexibilität & faire Vergütung": IconScale,
  "Innovation & moderne Behandlungen": IconBulb,
  "Innovation & modernes Arbeitsumfeld": IconBulb,
  "Professionelles Wachstum": IconTrendingUp,
  "Eigenverantwortung": IconTarget,
  "Ja, ich bin flexibel": IconRoute,
  "Ja, ich bin mobil und kann flexibel eingesetzt werden": IconRoute,
  "Nein, ich bin an meinen aktuellen Standort gebunden": IconMapPin,
  "Neu im Bereich – keine Erfahrung": IconLeaf,
  "1-3 Jahre Erfahrung": IconStar,
  "3-5 Jahre Erfahrung": IconStars,
  "Erfahrener Profi (5+ Jahre)": IconAward,
  "Berufliche Weiterentwicklung in der ästhetischen Medizin": IconTrendingUp,
  "Fachliche Spezialisierung in neuen Behandlungsmethoden": IconMicroscope,
  "Innovative Behandlungskonzepte entwickeln": IconBulb,
  "Menschen zu mehr Wohlbefinden und Selbstvertrauen verhelfen": IconMoodSmile,
  "Teamführung und Praxismanagement": IconUsersGroup,
  "Eigene Praxis oder Lounge eröffnen": IconBuildingStore,
};

export const funnelIcon = (antwort: string): Component | null =>
  ICONS[antwort] ?? null;

/** Icons fuer Vorteile und Aufgaben (Texte in shared/recruitingFunnelInhalt.ts). */
const KACHEL_ICONS: Record<string, Component> = {
  "Höchste Qualitätsstandards": IconRosetteDiscountCheck,
  "Arbeite in unseren modernen Lounges": IconSofa,
  "Modernste Ausstattung": IconDeviceHeartMonitor,
  "Kontinuierliche Weiterbildung": IconSchool,
  "Attraktives Vergütungspaket": IconCoins,
  "Eigenverantwortliches Arbeiten": IconUserCheck,
  "Professionelles Team": IconUsers,
  "Abwechslungsreiche Tage": IconCalendarEvent,
  "Team-Events": IconConfetti,
  "Echte Wirkung? Jeden Tag!": IconSparkles,
  "Flexible Arbeitszeiten": IconClockHour4,
  "Modernste Medizintechnik": IconDeviceHeartMonitor,
  "Fortbildung & Entwicklung": IconSchool,
  "Attraktive Vergütung": IconCoins,
  "Professionelle Autonomie": IconStethoscope,
  "Herzliches Team": IconHeartHandshake,
  "Behandeln und beraten": IconVaccine,
  "Infusionen und Haartherapie": IconDroplet,
  "Wohlfühlen ermöglichen": IconMoodSmile,
  "Sorgfältig dokumentieren": IconClipboardCheck,
  "Eigenverantwortlich arbeiten": IconUserCheck,
  "Neue Standorte aufbauen": IconBuildingStore,
};

export const kachelIcon = (titel: string): Component =>
  KACHEL_ICONS[titel] ?? IconSparkles;
