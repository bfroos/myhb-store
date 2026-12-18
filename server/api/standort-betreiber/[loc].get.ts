// E32 store#409: Betreiber eines Standorts aus der App (Partner-Praxis: Praxisinhaber, Impressum).
// Öffentliche Funktion standort_betreiber_oeffentlich (anon); liefert für MYHB-Standorte null.
// 5 Minuten im Speicher und am CDN. Fehler der App ergeben null: die Seite sieht dann aus wie bisher.
import { alsStandortBetreiber, STANDORT_SLUG, type StandortBetreiber } from "#shared/standortBetreiber";

const SUPABASE_URL = "https://forgsirmbzkxbblepscr.supabase.co";
// Öffentlicher anon-Key der App (wie in naechster-termin.get.ts).
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZvcmdzaXJtYnpreGJibGVwc2NyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1Mjc0MTQsImV4cCI6MjA3NjEwMzQxNH0.NuNxl2r3Y2_l777CojJ5TaYgOsEi2pPc2d0TigIZv_I";

const cache = new Map<string, { at: number; data: StandortBetreiber | null }>();

export default defineEventHandler(async (event) => {
  const loc = getRouterParam(event, "loc") ?? "";
  if (!STANDORT_SLUG.test(loc)) throw createError({ statusCode: 400, statusMessage: "Bad location" });
  setHeader(event, "Cache-Control", "public, max-age=300, s-maxage=300");
  const hit = cache.get(loc);
  if (hit && Date.now() - hit.at < 5 * 60_000) return { betreiber: hit.data };
  const config = useRuntimeConfig(event);
  const key = (config.appSupabaseAnonKey as string | undefined) || SUPABASE_ANON_KEY;
  let betreiber: StandortBetreiber | null = null;
  try {
    const roh = await $fetch<unknown>(`${SUPABASE_URL}/rest/v1/rpc/standort_betreiber_oeffentlich`, {
      method: "POST",
      body: { p_slug: loc },
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      timeout: 2500,
    });
    betreiber = alsStandortBetreiber(roh);
    if (betreiber && betreiber.standort_slug !== loc) betreiber = null;
  } catch {
    betreiber = null;
  }
  cache.set(loc, { at: Date.now(), data: betreiber });
  return { betreiber };
});
