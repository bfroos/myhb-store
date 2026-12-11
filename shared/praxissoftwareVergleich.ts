/**
 * Vergleichsrechner der Praxissoftware (E34): Was kostet meine Praxis bei MYHB,
 * NuvaFace Practice, AesthOS und Pabau?
 *
 * Eingabe ist die Aufstellung der Praxis (Ärzte, Arzthelfer, Bürokräfte).
 * Wettbewerberpreise nur von deren Preisseiten (Abruf 11.12.2026, Quellen in
 * QUELLEN_VERGLEICH). Was ein Anbieter nicht nennt, wird nicht geschätzt:
 * dann steht "ab" am Betrag oder der Betrag fehlt. Auftritt und Regeln:
 * docs/praxissoftware-auftritt.md.
 */
import { monatspreis, type Abo, type Stufe } from "./praxissoftware.ts";

export type Aufstellung = { aerzte: number; helfer: number; buero: number };

export type Angebot = {
  id: "myhb" | "nuvaface" | "aesthos" | "pabau";
  name: string;
  /** Tarif, der zur Aufstellung passt */
  tarif: string;
  /** Monatspreis netto in Cent, null = nicht genannt */
  monat: number | null;
  einrichtung: number | null;
  /** 12 Monate plus Einrichtung, null = nicht berechenbar */
  erstesJahr: number | null;
  /** true: der Anbieter nennt nicht alle Teile, echter Preis liegt höher */
  ab: boolean;
  laufzeit: string;
  hinweise: string[];
};

export const QUELLEN_VERGLEICH = [
  { titel: "NuvaFace Practice: Preise", url: "https://nuvaface.com/preise/" },
  { titel: "AesthOS: Preise", url: "https://aesthos.de/preise" },
  { titel: "Pabau: Preise", url: "https://pabau.com/de/preise/" },
];
export const VERGLEICH_STAND = "11. Dezember 2026";

/** Werte von den Preisseiten, in Cent netto. */
export const WETTBEWERB = {
  nuvaface: {
    basis: { monat: 29900, aerzte: 1, helfer: 2 },
    premium: { monat: 39900, aerzte: 2, helfer: 3 },
    weitererArzt: 7900,
    einrichtung: 49900 + 99900, // Setup 499 € plus Datenimport 999 €
  },
  aesthos: { monat: 49900, aerzte: 3, weitererArzt: 11900, einrichtung: 290000 },
};

const ganz = (n: number, min = 0) => Math.max(min, Math.floor(Number(n) || 0));

function myhb(a: Aufstellung, stufe: Stufe, abo: Abo): Angebot {
  const nutzer = Math.max(1, a.aerzte + a.helfer + a.buero);
  const p = monatspreis(stufe, nutzer, [], abo);
  return {
    id: "myhb",
    name: "MYHB",
    tarif: `${stufe === "pro" ? "Pro" : "Basis"}, ${nutzer} Nutzer`,
    monat: p.summe,
    einrichtung: 0,
    erstesJahr: 12 * p.summe,
    ab: false,
    laufzeit: abo === "jahr" ? "Jahresabo" : "monatlich kündbar",
    hinweise: [
      "Keine Einrichtungsgebühr, Datenimport ohne Aufpreis.",
      ...(p.mindestGreift ? ["Mindestbetrag je Praxis greift."] : []),
    ],
  };
}

function nuvaface(a: Aufstellung): Angebot {
  const w = WETTBEWERB.nuvaface;
  const helfer = a.helfer + a.buero;
  const basisReicht = a.aerzte <= w.basis.aerzte && helfer <= w.basis.helfer;
  const tarif = basisReicht ? w.basis : w.premium;
  const monat = tarif.monat + Math.max(0, a.aerzte - tarif.aerzte) * w.weitererArzt;
  const ab = helfer > tarif.helfer;
  return {
    id: "nuvaface",
    name: "NuvaFace Practice",
    tarif: `${basisReicht ? "Basis" : "Premium"}${a.aerzte > tarif.aerzte ? ` plus ${a.aerzte - tarif.aerzte} weitere Ärzte` : ""}`,
    monat,
    einrichtung: w.einrichtung,
    erstesJahr: 12 * monat + w.einrichtung,
    ab,
    laufzeit: "12 Monate",
    hinweise: [
      "Einrichtung 499 € plus 999 € Datenimport.",
      ...(ab ? [`Enthalten sind ${tarif.helfer} Sprechstundenhilfen; den Preis für weitere nennt die Preisseite nicht.`] : []),
      ...(a.buero > 0 ? ["Bürokräfte rechnen wir wie Sprechstundenhilfen."] : []),
    ],
  };
}

function aesthos(a: Aufstellung): Angebot {
  const w = WETTBEWERB.aesthos;
  const monat = w.monat + Math.max(0, a.aerzte - w.aerzte) * w.weitererArzt;
  return {
    id: "aesthos",
    name: "AesthOS",
    tarif: `Cloud mit ${Math.max(a.aerzte, w.aerzte)} Ärzten`,
    monat,
    einrichtung: w.einrichtung,
    erstesJahr: 12 * monat + w.einrichtung,
    ab: false,
    laufzeit: "monatlich kündbar",
    hinweise: ["Einrichtung einmalig 2.900 €.", "Mit eigenem Server: 349 € mit 3 Ärzten, dazu dein Server."],
  };
}

function pabau(): Angebot {
  return {
    id: "pabau",
    name: "Pabau",
    tarif: "Stufe nach Nutzerzahl",
    monat: null,
    einrichtung: null,
    erstesJahr: null,
    ab: false,
    laufzeit: "monatlich oder jährlich",
    hinweise: ["Die Preisseite nennt keine Beträge, nur auf Anfrage."],
  };
}

/** Alle Angebote für eine Aufstellung, MYHB zuerst. */
export function vergleiche(eingabe: Aufstellung, stufe: Stufe = "pro", abo: Abo = "jahr"): Angebot[] {
  const a = { aerzte: ganz(eingabe.aerzte, 1), helfer: ganz(eingabe.helfer), buero: ganz(eingabe.buero) };
  return [myhb(a, stufe, abo), nuvaface(a), aesthos(a), pabau()];
}

/**
 * Ersparnis im ersten Jahr gegenüber dem günstigsten anderen Anbieter mit Preis.
 * null, wenn MYHB nicht am günstigsten ist (dann steht keine Ersparnis da).
 */
export function ersparnis(angebote: Angebot[]): { betrag: number; gegen: string } | null {
  const wir = angebote.find((x) => x.id === "myhb")!;
  const andere = angebote.filter((x) => x.id !== "myhb" && x.erstesJahr != null);
  if (!andere.length || wir.erstesJahr == null) return null;
  const naechster = andere.reduce((m, x) => (x.erstesJahr! < m.erstesJahr! ? x : m));
  const betrag = naechster.erstesJahr! - wir.erstesJahr;
  return betrag > 0 ? { betrag, gegen: naechster.name } : null;
}
