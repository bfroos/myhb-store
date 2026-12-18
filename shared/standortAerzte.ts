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

/**
 * store#422 (E24, Nachtschicht 19.12.2026): Die Ärzteseite verlinkt die Kollegen,
 * die an mindestens einem Standort dieses Arztes arbeiten. Crawl 19.12.: Die
 * Übersicht /aerzte ist in Strapi von Hand gepflegt und zeigt 7 Ärzte mit eigener
 * Seite nicht (z. B. Derya, Tonia, Csilla); deren Seiten bekamen nur 1–2 Links.
 * Gleiche Auswahl wie standortAerzteLinks, ohne den Arzt selbst.
 */
export function kollegenLinks(
  mitarbeiter: Mitarbeiter[] | null | undefined,
  arztSlug: string | null | undefined,
): StandortArztLink[] {
  const slug = String(arztSlug ?? "").trim();
  if (!slug) return [];
  const liste = mitarbeiter ?? [];
  const arzt = liste.find((e) => String(e.slug ?? "").trim() === slug);
  if (!arzt) return [];
  const orte = (arzt.locations ?? []).map((l) => l?.slug).filter((s): s is string => !!s);
  const gesehen = new Set<string>([slug]);
  const out: StandortArztLink[] = [];
  for (const ort of orte) {
    for (const d of standortAerzteLinks(liste, ort)) {
      if (gesehen.has(d.slug)) continue;
      gesehen.add(d.slug);
      out.push(d);
    }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name, "de"));
}
