import { resolveRedirect } from "../utils/redirects";
import { resolvePatternRedirect } from "../utils/adsRedirects";
import { hautanalysePrototypZiel } from "#shared/hautanalyseCta";
import { geplanterStandortZiel } from "#shared/geplanteStandorte";
import { altePfadeZiel } from "#shared/altePfade";
import { btxStandortPfad, endziel, type KettenSchritt } from "#shared/redirectKette";

export default defineEventHandler(async (event) => {
  const method = event.method || "GET";
  if (method !== "GET" && method !== "HEAD") return;

  const { pathname, search } = getRequestURL(event);
  const config = useRuntimeConfig();
  const istAds = config.public.siteMode === "ads";

  // E24 #445: Ketten intern bis zum Endziel aufloesen, nach aussen ein 301.
  const musterSchritt: KettenSchritt = async (p, s) =>
    (await resolvePatternRedirect(event, p, s))?.target ?? null;
  const jsonSchritt: KettenSchritt = async (p, s) => {
    const r = await resolveRedirect(p, s);
    return r && r.code !== 410 ? r.target : null;
  };
  // go.: keine Datei-Weiterleitungen und kein "botox" im Pfad.
  const schritte: KettenSchritt[] = istAds
    ? [geplanterStandortZiel, musterSchritt]
    : [geplanterStandortZiel, musterSchritt, jsonSchritt, btxStandortPfad, altePfadeZiel];

  // myhb-os#643: alter Hautanalyse-Prototyp -> Analyse in der App.
  const hautanalyse = hautanalysePrototypZiel(pathname, search);
  if (hautanalyse) return sendRedirect(event, hautanalyse, 301);

  // E24, 21.11.2026: nicht geplante Coming-soon-Filialen -> naechste offene Filiale.
  const geplant = geplanterStandortZiel(pathname, search);
  if (geplant) return sendRedirect(event, await endziel(geplant, schritte), 301);

  // Muster-Weiterleitungen (beide: Aachen-Lippenseite; go.: Blog, Botox-Pfade).
  const pattern = await resolvePatternRedirect(event, pathname, search);
  if (pattern) return sendRedirect(event, await endziel(pattern.target, schritte), pattern.code);

  if (istAds) return;

  const result = await resolveRedirect(pathname, search);
  if (!result) {
    // E24 #445: alte /btx/-Pfade einer Filiale ohne eigenen Eintrag -> /botox/.
    // Danach weitere alte Muster (shared/altePfade.ts).
    const alt = btxStandortPfad(pathname, search) ?? altePfadeZiel(pathname, search);
    if (alt) return sendRedirect(event, await endziel(alt, schritte), 301);
    return;
  }
  // TSEO-11: entfernte Seiten mit 410 statt 404, damit Google sie schneller
  // aus dem Index nimmt.
  if (result.code === 410) {
    throw createError({ statusCode: 410, statusMessage: "Gone" });
  }
  return sendRedirect(event, await endziel(result.target, schritte), result.code);
});
