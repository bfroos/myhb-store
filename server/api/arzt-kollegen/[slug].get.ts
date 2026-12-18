// store#422 (E24): Kollegen eines Arztes für die Ärzteseite („Weitere Ärzte an
// diesem Standort“). Auswahl in shared/standortAerzte.ts (kollegenLinks).
import { kollegenLinks } from "#shared/standortAerzte";

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, "slug") ?? "";
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) {
    throw createError({ statusCode: 400, statusMessage: "Bad doctor" });
  }
  let doctors: ReturnType<typeof kollegenLinks> = [];
  try {
    doctors = kollegenLinks(await alleAerzte(event, "de"), slug);
  } catch {
    doctors = [];
  }
  setHeader(event, "Cache-Control", "public, max-age=300, s-maxage=300");
  return { doctors };
});
