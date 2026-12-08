/**
 * Icons fuer die Antwort-Kacheln der Recruiting-Funnels, zugeordnet ueber den
 * Antworttext. Die Texte selbst bleiben in shared/recruitingFunnel.ts: sie
 * werden gespeichert und serverseitig geprueft. Eine Antwort ohne Eintrag
 * hier bekommt einfach kein Icon.
 */
import type { Component } from "vue";
import {
  IconAward,
  IconBulb,
  IconHeartHandshake,
  IconLeaf,
  IconMailOpened,
  IconMapPin,
  IconRoute,
  IconScale,
  IconSearch,
  IconStar,
  IconStars,
  IconTarget,
  IconTrendingUp,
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
};

export const funnelIcon = (antwort: string): Component | null =>
  ICONS[antwort] ?? null;
