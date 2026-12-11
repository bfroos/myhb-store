/**
 * Anfrage "Software fuer deine Praxis" → App (E34, myhb-app/myhb-os#2471).
 *
 * Gleicher Weg wie das Partnerprogramm (server/api/partner/anfrage.post.ts):
 * die Edge Function `partner-anfrage` speichert in `partner_anfragen`, hier mit
 * `weg = "software"`, und schickt Benjamin eine Mail. Geschuetzt mit
 * `x-lead-secret`, deshalb geht das Formular hierher und nicht direkt an
 * Supabase. Mit `demo_termin` bucht die Function direkt einen Demo-Termin
 * (#3708) und antwortet mit dem gebuchten Zeitpunkt oder 409.
 *
 * Keine Personendaten in Logs, nur Fehlercodes.
 */
import { partnerAnfrageUrl } from "#shared/partnerProgramm";
import { pruefeSoftwareEingabe, type SoftwareEingabe } from "#shared/softwareAnfrage";

/** Grobe Drossel je Instanz: hoechstens 5 Anfragen je IP in 10 Minuten. */
const FENSTER_MS = 10 * 60 * 1000;
const MAX_JE_FENSTER = 5;
const zuletzt = new Map<string, number[]>();

function gedrosselt(ip: string, jetzt = Date.now()): boolean {
  const liste = (zuletzt.get(ip) ?? []).filter((t) => jetzt - t < FENSTER_MS);
  liste.push(jetzt);
  zuletzt.set(ip, liste);
  if (zuletzt.size > 5000) zuletzt.clear();
  return liste.length > MAX_JE_FENSTER;
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const url = partnerAnfrageUrl((config as any).leadAnfrageUrl as string | undefined);
  const secret = String((config as any).leadAnfrageSecret ?? "")
    .trim()
    .replace(/^["']|["']$/g, "")
    .trim();
  if (!url || !secret) {
    console.error("[software-anfrage] Konfiguration fehlt (NUXT_LEAD_ANFRAGE_URL/SECRET)");
    throw createError({ statusCode: 503, statusMessage: "Anfrage gerade nicht möglich. Bitte versuch es später noch einmal." });
  }

  const ip = getRequestIP(event, { xForwardedFor: true }) ?? "unbekannt";
  if (gedrosselt(ip)) {
    throw createError({ statusCode: 429, statusMessage: "Zu viele Anfragen. Bitte versuch es später noch einmal." });
  }

  const eingabe = (await readBody<SoftwareEingabe>(event).catch(() => null)) ?? {};
  const pruefung = pruefeSoftwareEingabe(eingabe);
  if (!pruefung.ok) throw createError({ statusCode: 400, statusMessage: pruefung.fehler });
  // Bot: freundlich bestaetigen, damit er es nicht erneut versucht.
  if (pruefung.bot) return { status: "ok" as const };

  try {
    const antwort = await $fetch.raw(url, {
      method: "POST",
      headers: { "x-lead-secret": secret, "Content-Type": "application/json" },
      body: pruefung.anfrage,
      timeout: 10_000,
    });
    const daten = antwort._data as any;
    return { status: "ok" as const, id: daten?.id ?? null, demo_termin: (daten?.demo_termin as string | null) ?? null };
  } catch (error: any) {
    // Demo-Termin inzwischen vergeben (#3708): das Formular laedt die Zeiten neu.
    if (error?.statusCode === 409) {
      throw createError({ statusCode: 409, statusMessage: "Dieser Termin wurde gerade vergeben. Bitte wähl eine andere Zeit." });
    }
    console.error("[software-anfrage] Weiterleitung fehlgeschlagen", error?.statusCode ?? error?.name ?? "unbekannt");
    throw createError({
      statusCode: 502,
      statusMessage: "Deine Anfrage konnte gerade nicht gesendet werden. Bitte versuch es gleich noch einmal.",
    });
  }
});
