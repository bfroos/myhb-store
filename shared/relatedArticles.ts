/**
 * Store#79: Reihenfolge im Block „Aus unserem Ratgeber“ (Behandlungsseiten).
 *
 * Vorher kamen einfach die drei neuesten Artikel der Kategorie: auf jeder
 * Botox-Seite stand zuerst „Gummy Smile“, auch auf Zornesfalte. Jetzt:
 *   1. Artikel zu genau dieser Behandlung (Zuordnung über den Slug, blogTreatment.ts),
 *   2. allgemeine Artikel der Kategorie (ohne eigene Unterbehandlung),
 *   3. Artikel zu anderen Unterbehandlungen.
 * Innerhalb einer Stufe bleibt die Reihenfolge aus Strapi (neueste zuerst).
 */
import { blogTreatmentPathKey } from "./blogTreatment.ts";

export function sortRelatedArticles<T extends { slug?: string | null }>(
  articles: T[] | null | undefined,
  pathKey: string | null | undefined,
  categorySlug?: string | null,
): T[] {
  const key = String(pathKey ?? "").trim();
  const top = key.split("/")[0] ?? "";
  const rang = (a: T): number => {
    const ziel = blogTreatmentPathKey(a.slug, categorySlug);
    if (key.includes("/") && ziel === key) return 0;
    if (!ziel || ziel === top || !ziel.includes("/")) return 1;
    return 2;
  };
  return (articles ?? [])
    .map((a, i) => ({ a, i, r: rang(a) }))
    .sort((x, y) => x.r - y.r || x.i - y.i)
    .map((x) => x.a);
}
