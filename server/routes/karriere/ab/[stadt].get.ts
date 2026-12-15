// A/B-Weiche Ärzte-Recruiting (myhb-os#1462): eigene Seite gegen Perspective.
// Erklärung und Auswertung: shared/recruitingAb.ts. Nicht im ISR-Cache
// (nuxt.config routeRules "/karriere/ab/**"), sonst bekämen alle denselben Arm.
import { AB_COOKIE, abZiel, waehleArm } from "#shared/recruitingAb";

export default defineEventHandler((event) => {
  const query = getQuery(event) as Record<string, unknown>;
  const { arm, neu } = waehleArm(query.ab, getCookie(event, AB_COOKIE), Math.random());
  const ziel = abZiel(getRouterParam(event, "stadt"), query, arm);
  if (!ziel) throw createError({ statusCode: 404, statusMessage: "Unbekannte Stadt" });
  if (neu) {
    setCookie(event, AB_COOKIE, arm, {
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
      sameSite: "lax",
      secure: true,
      httpOnly: true,
    });
  }
  setResponseHeader(event, "cache-control", "private, no-store");
  setResponseHeader(event, "x-robots-tag", "noindex, nofollow");
  return sendRedirect(event, ziel, 302);
});
