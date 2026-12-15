/**
 * A/B-Test Ärzte-Recruiting: eigene Bewerbungsseite gegen Perspective
 * (myhb-os#1462, Benjamin 09.12.2026: "A/B-Test eigene LPs vs Perspective,
 * um endlich Perspective abzuschalten").
 *
 * Die Meta-Anzeige zeigt auf /karriere/ab/<stadt>. Die Server-Weiche lost
 * jeden neuen Besucher 50/50 auf einen der beiden Arme und leitet weiter:
 *   eigen        -> /karriere/bewerben/<stadt>
 *   perspective  -> recruiting.myhealthandbeauty.com/docs1/
 * Beide Arme bekommen dieselbe Zielgruppe, dieselbe Anzeige und dieselben
 * utm_*-Parameter (Meta-IDs). Zusätzlich hängt `ab=<arm>` an der Adresse.
 *
 * Auswertung im Bewerber-Board (myhb-os, Tabelle bewerber):
 *   eigen        -> herkunft->>'formular' = 'funnel-<stadt>' und herkunft->>'ab' = 'eigen'
 *   perspective  -> herkunft->>'funnel' = 'Perspective Recruiting - Arzt'
 *                   mit utm_content = Anzeigen-ID einer Anzeige, die auf die Weiche zeigt
 *
 * Der Arm wird im Cookie gemerkt, damit ein Besucher, der wiederkommt, dieselbe
 * Seite sieht. Das Cookie ist technisch nötig für den Test, es enthält nur den Arm.
 * `?ab=eigen` bzw. `?ab=perspective` erzwingt einen Arm (zum Prüfen von Hand).
 */
import { stadtAusSlug } from "./recruitingFunnel.ts";

export const AB_ARME = ["eigen", "perspective"] as const;
export type AbArm = (typeof AB_ARME)[number];

/** Anteil, der auf die eigene Seite geht. */
export const AB_ANTEIL_EIGEN = 0.5;

/**
 * Test pausiert (14.12.2026): Die eigene Seite wird vor dem Start noch einmal
 * abgenommen. Solange `true`, geht jeder Besucher zu Perspective, auch wer
 * schon im Arm `eigen` gelost war. `?ab=eigen` funktioniert weiter zum Prüfen.
 */
export const AB_PAUSIERT = true;

export const AB_COOKIE = "myhb_rec_ab";

export const PERSPECTIVE_ARZT_URL = "https://recruiting.myhealthandbeauty.com/docs1/";

const istArm = (v: unknown): v is AbArm =>
  typeof v === "string" && (AB_ARME as readonly string[]).includes(v);

/** Erzwungener Arm (Query) vor gemerktem Arm (Cookie) vor neuem Los. */
export function waehleArm(
  erzwungen: unknown,
  cookie: unknown,
  zufall: number,
  pausiert: boolean = AB_PAUSIERT,
): { arm: AbArm; neu: boolean } {
  if (istArm(erzwungen)) return { arm: erzwungen, neu: erzwungen !== cookie };
  if (pausiert) return { arm: "perspective", neu: cookie !== "perspective" };
  if (istArm(cookie)) return { arm: cookie, neu: false };
  return { arm: zufall < AB_ANTEIL_EIGEN ? "eigen" : "perspective", neu: true };
}

/**
 * Ziel-URL für Stadt und Arm. Die Query (utm_*, fbclid …) geht unverändert mit,
 * `ab` wird auf den Arm gesetzt. Unbekannte Stadt -> null (404).
 */
export function abZiel(
  stadtSlug: string | undefined,
  query: Record<string, unknown>,
  arm: AbArm,
): string | null {
  const stadt = stadtAusSlug(stadtSlug);
  if (!stadt) return null;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (k === "ab") continue;
    const w = Array.isArray(v) ? v[0] : v;
    if (w === undefined || w === null || w === "") continue;
    params.set(k, String(w).slice(0, 500));
  }
  params.set("ab", arm);
  const qs = params.toString();
  return arm === "eigen"
    ? `/karriere/bewerben/${stadt.slug}?${qs}`
    : `${PERSPECTIVE_ARZT_URL}?${qs}`;
}
