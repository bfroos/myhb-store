/**
 * Freie Demo-Termine fuer das Formular "Software fuer deine Praxis"
 * (E34, myhb-app/myhb-os#3708).
 *
 * Fragt die Edge Function `partner-anfrage` mit `{ aktion: "demo_zeiten" }`
 * (geschuetzt mit `x-lead-secret`, deshalb hier und nicht im Browser). Die
 * Function rechnet Wochenplan minus Sperren minus gebuchte Termine.
 *
 * Klappt das nicht, kommt eine leere Liste: das Formular faellt dann auf die
 * Wunschzeit als Freitext zurueck.
 */
import { partnerAnfrageUrl } from "#shared/partnerProgramm";
import type { DemoSlot } from "#shared/softwareAnfrage";

export default defineEventHandler(async (event) => {
  setHeader(event, "Cache-Control", "no-store");
  const config = useRuntimeConfig();
  const url = partnerAnfrageUrl((config as any).leadAnfrageUrl as string | undefined);
  const secret = String((config as any).leadAnfrageSecret ?? "")
    .trim()
    .replace(/^["']|["']$/g, "")
    .trim();
  if (!url || !secret) return { slots: [] as DemoSlot[] };
  try {
    const antwort = await $fetch<{ slots?: DemoSlot[] }>(url, {
      method: "POST",
      headers: { "x-lead-secret": secret, "Content-Type": "application/json" },
      body: { aktion: "demo_zeiten" },
      timeout: 8_000,
    });
    const slots = Array.isArray(antwort?.slots) ? antwort.slots : [];
    return { slots: slots.filter((s) => s && typeof s.start === "string" && s.datum && s.uhrzeit) };
  } catch (error: any) {
    console.error("[software-demo-zeiten] Abruf fehlgeschlagen", error?.statusCode ?? error?.name ?? "unbekannt");
    return { slots: [] as DemoSlot[] };
  }
});
