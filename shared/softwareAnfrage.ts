/**
 * Anfrage "Software fuer deine Praxis" (E34, myhb-app/myhb-os#2471).
 *
 * Formular: app/components/software/SoftwareAnfrage.vue (wird von der
 * Landingpage eingebettet), Server-Route: server/api/software/anfrage.post.ts.
 * Gespeichert wird ueber dieselbe Edge Function wie das Partnerprogramm
 * (`partner-anfrage`), mit `weg = "software"`. Die Anfrage erscheint in der App
 * unter /admin-dashboard/partner-anfragen, Benjamin bekommt eine Mail.
 * Keine automatische Mail an den Interessenten.
 *
 * Preise je Nutzer (Basis 49 EUR, Pro 89 EUR) stehen bewusst nicht hier: die
 * Landingpage entscheidet, was sie zeigt.
 */

export const SOFTWARE_INTERESSEN = ["Basis", "Pro", "KI-Telefon", "WhatsApp"];
export const SOFTWARE_WUNSCH = ["Demo-Termin", "Rückruf"];
export const SOFTWARE_NUTZER = ["1", "2–3", "4–5", "6–10", "mehr als 10"];
export const SOFTWARE_MAX_NACHRICHT = 2000;

/** Herkunftsfelder, die mitgehen (alles andere faellt weg). */
const HERKUNFT_FELDER = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "referrer", "seite"];

export type SoftwareEingabe = {
  name?: unknown;
  praxis?: unknown;
  email?: unknown;
  telefon?: unknown;
  stadt?: unknown;
  nutzer?: unknown;
  interesse?: unknown;
  wunsch?: unknown;
  wunschzeit?: unknown;
  nachricht?: unknown;
  datenschutz?: unknown;
  /** Honeypot */
  website?: unknown;
  herkunft?: unknown;
};

/** So geht es an die Edge Function partner-anfrage. */
export type SoftwareAnfrage = {
  weg: "software";
  vorname: string;
  nachname: string;
  email: string;
  telefon: string;
  stadt: string;
  praxis: string;
  nutzer: string;
  interesse: string[];
  wunsch: string;
  wunschzeit: string;
  nachricht: string;
  herkunft: Record<string, string>;
};

const kurz = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * Ein Namensfeld im Formular, die Tabelle hat Vor- und Nachname (beide Pflicht).
 * Letztes Wort = Nachname; bei nur einem Wort wird der Nachname "–".
 */
export function teileName(name: string): { vorname: string; nachname: string } {
  const teile = name.trim().split(/\s+/).filter(Boolean);
  if (teile.length < 2) return { vorname: teile[0] ?? "", nachname: "–" };
  return { vorname: teile.slice(0, -1).join(" "), nachname: teile[teile.length - 1]! };
}

export function pruefeSoftwareEingabe(
  e: SoftwareEingabe,
): { ok: true; bot: boolean; anfrage: SoftwareAnfrage } | { ok: false; fehler: string } {
  const bot = kurz(e.website) !== "";
  const name = kurz(e.name, 150);
  const praxis = kurz(e.praxis, 150);
  const email = kurz(e.email, 254);
  const telefon = kurz(e.telefon, 40);
  const stadt = kurz(e.stadt, 120);
  if (!name) return { ok: false, fehler: "Bitte gib deinen Namen an." };
  if (!praxis) return { ok: false, fehler: "Bitte nenn uns den Namen deiner Praxis." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, fehler: "Bitte prüf deine E-Mail-Adresse." };
  if (telefon.replace(/\D/g, "").length < 6) return { ok: false, fehler: "Bitte gib eine Telefonnummer an." };
  if (!stadt) return { ok: false, fehler: "Bitte nenn uns die Stadt deiner Praxis." };
  if (e.datenschutz !== true && e.datenschutz !== "true") {
    return { ok: false, fehler: "Bitte stimm der Verarbeitung deiner Angaben zu." };
  }
  const interesse = (Array.isArray(e.interesse) ? e.interesse : [])
    .map((p) => kurz(p))
    .filter((p, i, alle) => SOFTWARE_INTERESSEN.includes(p) && alle.indexOf(p) === i);
  const wunsch = SOFTWARE_WUNSCH.includes(kurz(e.wunsch)) ? kurz(e.wunsch) : "";
  const nutzer = SOFTWARE_NUTZER.includes(kurz(e.nutzer)) ? kurz(e.nutzer) : "";
  const herkunftRoh = (e.herkunft && typeof e.herkunft === "object" ? e.herkunft : {}) as Record<string, unknown>;
  const herkunft: Record<string, string> = {};
  for (const k of HERKUNFT_FELDER) {
    const v = kurz(herkunftRoh[k], 300);
    if (v) herkunft[k] = v;
  }
  return {
    ok: true,
    bot,
    anfrage: {
      weg: "software",
      ...teileName(name),
      email,
      telefon,
      stadt,
      praxis,
      nutzer,
      interesse,
      wunsch,
      wunschzeit: wunsch === "Demo-Termin" ? kurz(e.wunschzeit, 200) : "",
      nachricht: kurz(e.nachricht, SOFTWARE_MAX_NACHRICHT),
      herkunft,
    },
  };
}
