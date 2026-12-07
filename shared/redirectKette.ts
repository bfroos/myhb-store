/**
 * E24 #445 (07.12.2026): Weiterleitungen in einem Sprung bis zum Endziel.
 *
 * Gemessen an 2.305 alten .app-Adressen: 81 brauchten 3-4 Spruenge, weil die
 * Regeln nacheinander griffen (redirects.json -> nicht geplante Filiale ->
 * redirects.json bzw. alte /btx/-Pfade), 15 endeten auf 404, weil es fuer
 * /btx/<x> an der Ziel-Filiale keinen Eintrag gab. Die Middleware loest die
 * Kette jetzt intern auf und antwortet mit einem einzigen 301.
 *
 * Reine Funktionen ohne Nuxt-Abhaengigkeit (Unit-Tests mit node --test).
 */

/** Ein Schritt: liefert das naechste Ziel (Pfad+Query oder absolute URL) oder null. */
export type KettenSchritt = (pathname: string, search: string) => Promise<string | null> | string | null;

const MAX_SCHRITTE = 5;

function teile(ziel: string): { pathname: string; search: string } {
  const i = ziel.indexOf("?");
  return i >= 0 ? { pathname: ziel.slice(0, i) || "/", search: ziel.slice(i) } : { pathname: ziel, search: "" };
}

const istAbsolut = (z: string) => /^https?:\/\//i.test(z);

/**
 * Folgt von `ziel` aus den Schritten, bis keiner mehr greift. Absolute URLs
 * (andere Hosts) und Schleifen beenden die Kette; dann gilt das letzte Ziel.
 */
export async function endziel(ziel: string, schritte: KettenSchritt[]): Promise<string> {
  const gesehen = new Set<string>([teile(ziel).pathname.toLowerCase()]);
  let aktuell = ziel;
  for (let i = 0; i < MAX_SCHRITTE && !istAbsolut(aktuell); i += 1) {
    const { pathname, search } = teile(aktuell);
    let naechstes: string | null = null;
    for (const schritt of schritte) {
      naechstes = await schritt(pathname, search);
      if (naechstes) break;
    }
    if (!naechstes) break;
    const key = teile(naechstes).pathname.toLowerCase();
    if (gesehen.has(key)) break;
    gesehen.add(key);
    aktuell = naechstes;
  }
  return aktuell;
}

/**
 * Alte Botox-Pfade an einer Filiale: /standorte/<stadt>/<filiale>/btx[/<x>]
 * -> /botox[/<x>], dabei "-btx" im Slug -> "-botox" (baby-btx -> baby-botox).
 * Nur fuer www: go. darf kein "botox" im Pfad haben.
 */
export function btxStandortPfad(pathname: string, search = ""): string | null {
  const m = /^(\/(?:en|tr|ar|fr|nl))?(\/standorte\/[^/]+\/[^/]+)\/btx(\/[^/]+)?\/?$/i.exec(pathname);
  if (!m) return null;
  const [, sprache = "", basis, rest = ""] = m;
  const slug = rest.replace(/-btx$/i, "-botox");
  return `${sprache}${basis}/botox${slug}${search}`;
}
