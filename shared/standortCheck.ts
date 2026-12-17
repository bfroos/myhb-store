/**
 * Standort-Check für die Praxissoftware (E34, myhb-app/myhb-os#2441).
 * Einfaches Modell mit vier Faktoren und offenen Gewichten. Verglichen werden nur
 * die 30 größten Städte, weil es nur dort Google-Suchen UND Praxiszahlen gibt
 * (shared/studie2026.json). Für alle anderen Orte: keine Aussage, nur amtliche Werte.
 *
 * Kleine Unterschiede dürfen den Score nicht tragen: Er wird auf 5 Punkte gerundet,
 * dazu gibt es eine Spanne und drei Gruppen aus einer Simulation (spannen()).
 * Methode: docs/standort-check.md. Neue Zahlen: node scripts/standort-check/daten.mjs
 * Keine Laufzeit-Imports: Node lädt die Datei in den Skripten direkt.
 */
export type FaktorId = "jePraxis" | "je100k" | "einkommen" | "alter2564";

export const FAKTOREN: { id: FaktorId; name: string; gewicht: number; einheit: string; stellen: number; warum: string; hoch: string; tief: string }[] = [
  { id: "jePraxis", name: "Suchen je Praxis", gewicht: 40, einheit: "Suchen im Monat je Praxis", stellen: 0,
    warum: "Wie viele Google-Suchen nach Faltenbehandlung und Lippen auf eine gezählte Praxis kommen. Je mehr, desto größer die Lücke.",
    hoch: "Auf jede Praxis kommen viele Suchen", tief: "Auf jede Praxis kommen wenige Suchen" },
  { id: "je100k", name: "Interesse", gewicht: 25, einheit: "Suchen im Monat je 100.000 Einwohner", stellen: 0,
    warum: "Wie oft gemessen an der Einwohnerzahl gesucht wird.",
    hoch: "Das Interesse ist hoch", tief: "Das Interesse ist gering" },
  { id: "einkommen", name: "Einkommen", gewicht: 20, einheit: "€ verfügbares Einkommen je Einwohner und Jahr", stellen: 0,
    warum: "Was den Menschen nach Steuern und Abgaben bleibt. Ästhetische Behandlungen zahlen sie selbst.",
    hoch: "Die Menschen haben mehr Geld zur Verfügung", tief: "Die Menschen haben weniger Geld zur Verfügung" },
  { id: "alter2564", name: "Altersgruppe 25 bis 64", gewicht: 15, einheit: "% der Einwohner sind 25 bis 64 Jahre alt", stellen: 1,
    warum: "In diesem Alter sind die meisten Kunden ästhetischer Praxen.",
    hoch: "Viele Einwohner sind im passenden Alter", tief: "Weniger Einwohner sind im passenden Alter" },
];

export type Ort = {
  slug: string; name: string; zusatz: string; ew: number; alter: number; arbeitslos: number; alter2564: number;
  einkommen: number; einkommenGebiet: string;
};
export type StudieTeil = {
  glowIndex: { stadt: string; suchen: number; einwohner: number }[];
  praxisdichte: { stadt: string; praxen: number }[];
};
export type Zeile = { stadt: string; suchen: number; einwohner: number; praxen: number; ort: Ort } & Record<FaktorId, number>;
export type Gruppe = "vorn" | "mitte" | "hinten";
export type Spanne = { stadt: string; von: number; bis: number; gruppe: Gruppe };
export type Ergebnis = Zeile & { punkte: number; gerundet: number; teil: Record<FaktorId, number> };
type Gewichte = Record<FaktorId, number>;

const IDS = FAKTOREN.map((f) => f.id);
export const GEWICHTE = Object.fromEntries(FAKTOREN.map((f) => [f.id, f.gewicht])) as Gewichte;

export function zeilen(studie: StudieTeil, orte: Ort[]): Zeile[] {
  return studie.glowIndex.map((g) => {
    const praxen = studie.praxisdichte.find((p) => p.stadt === g.stadt)?.praxen;
    // Namensgleiche kleine Orte ausschließen: die größte Gemeinde gewinnt.
    const ort = orte.filter((o) => o.name === g.stadt).sort((a, b) => b.ew - a.ew)[0];
    if (!praxen || !ort) throw new Error(`Standort-Check: Daten fehlen für ${g.stadt}`);
    return {
      stadt: g.stadt, suchen: g.suchen, einwohner: g.einwohner, praxen, ort,
      jePraxis: g.suchen / praxen, je100k: (g.suchen / g.einwohner) * 1e5, einkommen: ort.einkommen, alter2564: ort.alter2564,
    };
  });
}

export function quantil(werte: number[], p: number): number {
  const v = [...werte].sort((a, b) => a - b);
  const i = p * (v.length - 1);
  const a = Math.floor(i);
  return v[a]! + (v[Math.min(a + 1, v.length - 1)]! - v[a]!) * (i - a);
}
/** 0 = wie die schwächsten 10 % der Städte, 100 = wie die stärksten 10 %. Ausreißer zählen so nicht mehr. */
function skala(werte: number[]): number[] {
  const lo = quantil(werte, 0.1);
  const hi = quantil(werte, 0.9);
  return werte.map((x) => Math.max(0, Math.min(100, ((x - lo) / (hi - lo)) * 100)));
}

export function bewerte(z: Zeile[], gewichte: Gewichte = GEWICHTE): Ergebnis[] {
  const teile = Object.fromEntries(IDS.map((id) => [id, skala(z.map((s) => s[id]))])) as Record<FaktorId, number[]>;
  const summe = IDS.reduce((a, id) => a + gewichte[id], 0);
  return z.map((s, i) => {
    const teil = Object.fromEntries(IDS.map((id) => [id, teile[id][i]!])) as Record<FaktorId, number>;
    const punkte = IDS.reduce((a, id) => a + gewichte[id] * teil[id], 0) / summe;
    return { ...s, teil, punkte, gerundet: auf5(punkte) };
  });
}
export const auf5 = (x: number) => Math.round(x / 5) * 5;

/** Fester Zufall, damit jedes Mal dieselben Spannen herauskommen. */
function zufall(saat: number) {
  let a = saat;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Rechnet den Check 2.000-mal mit leicht anderen Annahmen: Die Praxisliste deckt je
 * Stadt zufällig 55 bis 85 % ab, die Suchen liegen bis 15 % daneben, jedes Gewicht
 * bis 50 %. Spanne = mittlere 80 % der Ergebnisse. Vorn (hinten) ist eine Stadt nur,
 * wenn sie in mindestens 80 % der Durchläufe unter den ersten (letzten) zehn liegt.
 */
export function spannen(z: Zeile[], durchlaeufe = 2000, saat = 2026): Spanne[] {
  const r = zufall(saat);
  const zw = (a: number, b: number) => a + r() * (b - a);
  const punkte: number[][] = z.map(() => []);
  const vorn = z.map(() => 0);
  const hinten = z.map(() => 0);
  for (let n = 0; n < durchlaeufe; n++) {
    const probe = z.map((s) => {
      const suchen = s.suchen * zw(0.85, 1.15);
      const praxen = s.praxen / (zw(0.55, 0.85) / 0.7);
      return { ...s, jePraxis: suchen / praxen, je100k: (suchen / s.einwohner) * 1e5 };
    });
    const gew = Object.fromEntries(IDS.map((id) => [id, GEWICHTE[id] * zw(0.5, 1.5)])) as Gewichte;
    const e = bewerte(probe, gew).map((x) => x.punkte);
    e.forEach((p, i) => punkte[i]!.push(p));
    const folge = e.map((_, i) => i).sort((a, b) => e[b]! - e[a]!);
    folge.slice(0, 10).forEach((i) => vorn[i]!++);
    folge.slice(-10).forEach((i) => hinten[i]!++);
  }
  return z.map((s, i) => ({
    stadt: s.stadt, von: auf5(quantil(punkte[i]!, 0.1)), bis: auf5(quantil(punkte[i]!, 0.9)),
    gruppe: vorn[i]! / durchlaeufe >= 0.8 ? "vorn" : hinten[i]! / durchlaeufe >= 0.8 ? "hinten" : "mitte",
  }));
}

export const GRUPPEN: Record<Gruppe, { titel: string; satz: string }> = {
  vorn: { titel: "Vorn im Städtevergleich", satz: "Die Stadt bleibt auch dann unter den ersten zehn, wenn wir mit anderen Annahmen rechnen." },
  mitte: { titel: "Im Mittelfeld", satz: "Hier entscheidet die Lage in der Stadt mehr als die Stadt selbst." },
  hinten: { titel: "Hinten im Städtevergleich", satz: "Die Zahlen sprechen eher für andere Städte. Ein guter Standort kann trotzdem funktionieren." },
};

/** Stärken und Schwächen: nur das obere und untere Viertel der Skala, damit kleine Abstände nicht zählen. */
export function staerkenSchwaechen(e: Ergebnis) {
  return {
    staerken: FAKTOREN.filter((f) => e.teil[f.id] >= 75),
    schwaechen: FAKTOREN.filter((f) => e.teil[f.id] <= 25),
  };
}

export const zahl = (x: number, stellen = 0) =>
  x.toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });

const einfach = (s: string) =>
  s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, " ").trim();
/** "Dusseldorf" findet Düsseldorf ebenso wie "Duesseldorf". */
const ohnePunkte = (s: string) => einfach(s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
export function sucheOrte(orte: Ort[], eingabe: string, max = 8): Ort[] {
  const q = [einfach(eingabe), ohnePunkte(eingabe)];
  if (q[0]!.length < 2) return [];
  const rang = (o: Ort) => Math.min(...[einfach(o.name), ohnePunkte(o.name)].map((n, i) =>
    n === q[i] ? 0 : n.startsWith(q[i]!) ? 1 : n.includes(` ${q[i]}`) ? 2 : 9));
  return orte.filter((o) => rang(o) < 9).sort((a, b) => rang(a) - rang(b) || b.ew - a.ew).slice(0, max);
}

export const QUELLEN = [
  { name: "Google-Suchen: Google Keyword-Planer, vier Suchbegriffe, Monatsdurchschnitt Dezember 2025 bis November 2026", url: "https://www.myhealthandbeauty.com/studie/schoenheitsatlas" },
  { name: "Praxen: eigene Zählung, Dezember 2026, ohne Heilpraktiker, Kosmetikstudios und die Praxen von MY HEALTH & BEAUTY", url: "https://www.myhealthandbeauty.com/studie/schoenheitsatlas" },
  { name: "Verfügbares Einkommen je Einwohner 2024: Arbeitskreis „Volkswirtschaftliche Gesamtrechnungen der Länder“, Reihe 2 Band 3, November 2026", url: "https://www.statistikportal.de/de/vgrdl/ergebnisse-kreisebene/einkommen-kreise" },
  { name: "Einwohner, Alter und Arbeitslose 2024: Statistische Ämter der Länder und Bundesagentur für Arbeit, aufbereitet von der Bertelsmann Stiftung, www.wegweiser-kommune.de (CC0)", url: "https://www.wegweiser-kommune.de" },
];
export const GRENZEN = [
  "Der Check vergleicht Städte. Er sagt nicht, ob sich deine Praxis rechnet. Miete, Lage, Team, Preise und dein Können stecken nicht darin.",
  "Unsere Praxisliste ist nicht vollständig. Wir schätzen, dass sie 55 bis 85 % aller Praxen enthält.",
  "Google zählt auch Suchen von Pendlern und Besuchern mit. Städte mit großem Umland wirken dadurch stärker.",
  "Kleine Abstände sagen nichts aus. Deshalb runden wir auf 5 Punkte und zeigen eine Spanne.",
];
