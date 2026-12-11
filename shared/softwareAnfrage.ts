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
 * Demo-Termin (#3708): Das Formular zeigt freie Zeiten
 * (server/api/software/demo-zeiten.get.ts) und schickt den gewaehlten
 * Zeitpunkt als `demo_termin` (UTC-ISO) mit. Die Function bucht ihn nur, wenn
 * er noch frei ist (sonst 409). Ohne freie Zeiten bleibt die Wunschzeit als
 * Freitext.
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
  demo_termin?: unknown;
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
  /** UTC-ISO-Zeitpunkt eines angebotenen Demo-Termins, sonst leer. */
  demo_termin: string;
  nachricht: string;
  herkunft: Record<string, string>;
};

/** Ein freier Demo-Termin, wie ihn die Function liefert (Datum/Uhrzeit in Berlin). */
export type DemoSlot = { start: string; datum: string; uhrzeit: string };

const WOCHENTAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const WOCHENTAGE_LANG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

/** "Di, 15.12." fuer die Tagesknoepfe (Datum ist schon Berliner Datum). */
export function demoTagKurz(datum: string): string {
  const [j, m, t] = datum.split("-").map(Number);
  const wt = new Date(Date.UTC(j!, m! - 1, t!)).getUTCDay();
  return `${WOCHENTAGE[wt]}, ${String(t).padStart(2, "0")}.${String(m).padStart(2, "0")}.`;
}

/** "Dienstag, 15.12.2026, 10:30 Uhr" */
export function demoTerminText(s: DemoSlot): string {
  const [j, m, t] = s.datum.split("-").map(Number);
  const wt = new Date(Date.UTC(j!, m! - 1, t!)).getUTCDay();
  return `${WOCHENTAGE_LANG[wt]}, ${String(t).padStart(2, "0")}.${String(m).padStart(2, "0")}.${j}, ${s.uhrzeit} Uhr`;
}

/** Freie Termine nach Tag gruppiert, Reihenfolge wie geliefert. */
export function demoSlotsNachTag(slots: DemoSlot[]): { datum: string; slots: DemoSlot[] }[] {
  const tage: { datum: string; slots: DemoSlot[] }[] = [];
  for (const s of slots) {
    const tag = tage.find((t) => t.datum === s.datum);
    if (tag) tag.slots.push(s);
    else tage.push({ datum: s.datum, slots: [s] });
  }
  return tage;
}

/** Kalenderdatei (UTC-Zeiten, 30 Minuten) fuer den Knopf "In den Kalender". */
export function demoIcs(s: DemoSlot, dauerMin = 30): string {
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const start = new Date(s.start);
  const ende = new Date(start.getTime() + dauerMin * 60_000);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Praxissoftware//Demo//DE",
    "BEGIN:VEVENT",
    `UID:software-demo-${f(start)}@praxissoftware`,
    `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(start)}`,
    `DTEND:${f(ende)}`,
    "SUMMARY:Software-Demo (online)",
    "DESCRIPTION:Den Link zur Videokonferenz schicken wir dir vor dem Termin.",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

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
      demo_termin:
        wunsch === "Demo-Termin" && !Number.isNaN(Date.parse(kurz(e.demo_termin, 40))) ? kurz(e.demo_termin, 40) : "",
      nachricht: kurz(e.nachricht, SOFTWARE_MAX_NACHRICHT),
      herkunft,
    },
  };
}
