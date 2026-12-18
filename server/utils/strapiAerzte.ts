// store#422 (E24): alle Ärzte aus Strapi (Name, Slug, Foto, Standorte), 5 Minuten im
// Speicher. Genutzt von /api/standort-aerzte/:loc und /api/arzt-kollegen/:slug.
import { sanitizeReviewsDeep } from "#shared/reviewPrivacy";

const cache = new Map<string, { at: number; data: any[] }>();

export async function alleAerzte(event: any, locale: string): Promise<any[]> {
  const hit = cache.get(locale);
  if (hit && Date.now() - hit.at < 5 * 60_000) return hit.data;
  const config = useRuntimeConfig(event);
  const base = String(config.public.strapiUrl || "").replace(/\/+$/, "");
  const params = new URLSearchParams({
    locale,
    "filters[employeeType][$eq]": "doctor",
    "pagination[pageSize]": "200",
    "fields[0]": "academicTitle",
    "fields[1]": "firstName",
    "fields[2]": "lastName",
    "fields[3]": "employeeType",
    "fields[4]": "isActive",
    "fields[5]": "hideFromPublic",
    "fields[6]": "slug",
    "populate[locations][fields][0]": "slug",
    // Store#79: Karten mit Foto statt nackter Links
    "populate[photo][fields][0]": "url",
    "populate[photo][fields][1]": "formats",
  });
  const res: any = await $fetch(`${base}/api/employees?${params}`);
  const data = sanitizeReviewsDeep(res?.data ?? []);
  cache.set(locale, { at: Date.now(), data });
  return data;
}

