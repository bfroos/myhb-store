/**
 * Links von der Standortseite auf die Ärzteseiten (store#422, E24).
 *
 * Audit 05.11.2026: 44 Sitemap-Seiten bekamen höchstens einen internen Link,
 * vor allem die Ärzteseiten (/aerzte/…). Die Standortseite verlinkt deshalb
 * alle Ärzte, die diesem Standort zugeordnet und öffentlich sind. Auswahl wie
 * bei der go.-Vorlage (pickAdsV2Doctors: aktiv, nicht versteckt, mit Namen,
 * nur dieses Standorts), aber ohne Obergrenze und nur mit eigener Seite (slug).
 */
import { employeeDisplayName, pickAdsV2Doctors, type EmployeeLike } from "./adsTemplateV2.ts";

export interface StandortArztLink {
  name: string;
  slug: string;
  /** Foto-URL (kleines Format, wenn vorhanden), sonst null: Karte zeigt die Initiale. */
  photo: string | null;
  /** Initiale für Karten ohne Foto: Nachname, sonst Vorname („Arzt Masoud“ → „M“). */
  initial: string;
}

type Mitarbeiter = EmployeeLike & { slug?: string | null };

export function standortAerzteLinks(
  mitarbeiter: Mitarbeiter[] | null | undefined,
  standortSlug: string | null | undefined,
): StandortArztLink[] {
  if (!standortSlug) return [];
  const gesehen = new Set<string>();
  return pickAdsV2Doctors(mitarbeiter ?? [], standortSlug, Number.POSITIVE_INFINITY)
    .map((e) => ({
      name: employeeDisplayName(e),
      slug: String(e.slug ?? "").trim(),
      photo: fotoUrl(e.photo),
      initial: initiale(e),
    }))
    .filter((d) => d.name && d.slug && !gesehen.has(d.slug) && gesehen.add(d.slug))
    .sort((a, b) => a.name.localeCompare(b.name, "de"));
}

type Medium = { url?: string | null; formats?: Record<string, { url?: string | null } | null> | null };

/** Store#79: Karten statt nackter Links brauchen ein kleines Foto. */
export function fotoUrl(photo: unknown): string | null {
  const m = photo as Medium | null | undefined;
  if (!m || typeof m !== "object") return null;
  const f = m.formats ?? {};
  const url = f.small?.url || f.medium?.url || m.url;
  return url ? String(url) : null;
}

function initiale(e: Mitarbeiter): string {
  const quelle = String(e.lastName ?? "").trim() || String(e.firstName ?? "").trim();
  return quelle.charAt(0).toLocaleUpperCase("de");
}
