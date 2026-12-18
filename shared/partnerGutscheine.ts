/**
 * Partner-Gutscheine (Benjamin 18.12.2026): Ein Partner gibt an seiner Kasse eine Karte
 * „25 € Guthaben“ aus. Der QR-Code führt auf /willkommen/<partner>. Die Seite erklärt kurz,
 * wer wir sind und wo, und schickt zur Registrierung in die App. Den Code trägt der Link
 * (`?gutschein=`), gutgeschrieben wird nach der Anmeldung in der App (myhb-os
 * src/lib/startcode.ts, Datenbank: werbeangebote, Kanal „gutschein“). Nur Neukunden, einmal je Person.
 *
 * Erst Douglas München. Weitere Partner (andere Shops im Center) kommen hier als neuer Eintrag
 * dazu; im Admin von myhb-os braucht jeder Partner einen eigenen Code, damit die Herkunft stimmt.
 */
export const APP_START_URL = "https://app.myhealthandbeauty.com/";

export type PartnerGutschein = {
  slug: string;
  /** Name des Partners, wie er auf der Seite steht. */
  partner: string;
  /** Code in myhb-os (werbeangebote.schluessel, Kanal „gutschein“). */
  code: string;
  betragEuro: number;
  standort: { citySlug: string; locationSlug: string };
  /** Wo genau, ein kurzer Satz. */
  wo: string;
  /** Kleingedrucktes wie auf der Karte. */
  bedingungen: string;
};

export const PARTNER_GUTSCHEINE: readonly PartnerGutschein[] = [
  {
    slug: "douglas",
    partner: "Douglas",
    code: "douglas25",
    betragEuro: 25,
    standort: { citySlug: "muenchen", locationSlug: "douglas-flagship" },
    wo: "im Douglas Store München, 2. Etage",
    bedingungen:
      "Gilt für eine Behandlung im Douglas Store München, 2. Etage. Nur für Neukundinnen und " +
      "Neukunden, einmal je Person. Kann nicht gegen Bargeld eingetauscht werden.",
  },
];

export function partnerGutscheinFuer(slug: unknown): PartnerGutschein | null {
  return PARTNER_GUTSCHEINE.find((p) => p.slug === String(slug ?? "").toLowerCase()) ?? null;
}

/** Link zur Registrierung in der App, mit Code und Herkunft. */
export function registrierungsUrl(p: PartnerGutschein, ort: "hero" | "schritte" | "ende"): string {
  const url = new URL(APP_START_URL);
  url.searchParams.set("mode", "signup");
  url.searchParams.set("gutschein", p.code);
  url.searchParams.set("utm_source", p.slug);
  url.searchParams.set("utm_medium", "gutscheinkarte");
  url.searchParams.set("utm_campaign", `partner-${p.slug}-${p.standort.citySlug}`);
  url.searchParams.set("utm_content", ort);
  return url.toString();
}

/**
 * Hängt `gutschein=<code>` an einen Buchungslink der App. Ein Code, der schon im
 * Link steht, bleibt; ohne Code oder bei kaputter URL kommt der Link unverändert zurück.
 */
export function mitGutschein(url: string, code: string | null | undefined): string {
  if (!code) return url;
  try {
    const u = new URL(url);
    if (!u.searchParams.has("gutschein")) u.searchParams.set("gutschein", code);
    return u.toString();
  } catch {
    return url;
  }
}
