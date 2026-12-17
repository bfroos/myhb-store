/**
 * Diagramme zur Studie (bfroos/myhb-store#389) als SVG-Text. Der Name der Studie
 * steht nur in der JSON (titel, reihe.name), nie hier.
 * Dieselben Funktionen bauen die Grafiken auf der Studienseite (v-html) und im
 * PDF (scripts/studie-pdf.mjs), damit beide gleich aussehen und dieselben Zahlen
 * zeigen. Zahlen kommen ausschließlich aus shared/studie2026.json.
 *
 * Schmale viewBox (400 breit), damit die Schrift auch auf 375 px lesbar bleibt.
 * Jede Grafik hat <title> und <desc> mit allen Werten als Textalternative.
 * Farben wie im Investoren-Deck (Rost, Puder, Aubergine).
 * Keine Laufzeit-Imports: Node lädt die Datei im PDF-Skript direkt (Type-Stripping).
 */

export const FARBEN = {
  dunkel: "#1E1B2E",
  akzent: "#A8522F",
  sanft: "#E9C9B6",
  hell: "#F1EBE4",
  text: "#4A4458",
  linie: "#D9CFC7",
  grau: "#B9AEA6",
};
const F = FARBEN;
const W = 400;

/* eslint-disable @typescript-eslint/no-explicit-any */
type Bericht = any;

const esc = (s: unknown) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const de = (x: number) => String(x).replace(".", ",");

/** "63 %" → 63, "0,9 %" → 0.9, "unter 0,1 %" → 0.05 (nur für die Balkenlänge). */
export function prozent(s: string | number): number {
  if (typeof s === "number") return s;
  const m = String(s).match(/(\d+(?:,\d+)?)/);
  if (!m) return 0;
  const v = parseFloat((m[1] ?? "0").replace(",", "."));
  return /unter/.test(s) ? v / 2 : v;
}

type TextOpt = { size?: number; weight?: number; fill?: string; anchor?: "start" | "middle" | "end"; halo?: boolean };
function t(x: number, y: number, s: unknown, o: TextOpt = {}) {
  const { size = 14, weight = 400, fill = F.dunkel, anchor = "start", halo = false } = o;
  const h = halo ? ` stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke"` : "";
  return `<text x="${r(x)}" y="${r(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${h}>${esc(s)}</text>`;
}
const r = (n: number) => Math.round(n * 10) / 10;
function balken(x: number, y: number, w: number, h: number, fill: string, rx = 4) {
  return `<rect x="${r(x)}" y="${r(y)}" width="${r(Math.max(w, 2))}" height="${h}" rx="${Math.min(rx, Math.max(w, 2) / 2)}" fill="${fill}"/>`;
}
function rahmen(id: string, h: number, titel: string, beschreibung: string, inhalt: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Math.ceil(h)}" width="100%" role="img" aria-labelledby="${id}-t ${id}-d" class="dia" font-family="inherit"><title id="${id}-t">${esc(titel)}</title><desc id="${id}-d">${esc(beschreibung)}</desc>${inhalt}</svg>`;
}
function legende(y: number, eintraege: [string, string][]) {
  let x = 0;
  return eintraege
    .map(([farbe, name]) => {
      const s = `<rect x="${x}" y="${y - 10}" width="12" height="12" rx="3" fill="${farbe}"/>` + t(x + 18, y, name, { size: 13, fill: F.text });
      x += 18 + name.length * 7.2 + 18;
      return s;
    })
    .join("");
}

export type Diagramm = { id: string; titel: string; unter: string; svg: string; beschreibung: string };

/** Balken: Anteil Männer je Stadt, darunter alle Städte zusammen. */
export function maennerJeStadt(d: Bericht): Diagramm {
  const id = "dia-maenner";
  const staedte = [...d.staedte].sort((a: any, b: any) => b.maenner - a.maenner);
  const L = 126, top = 50, row = 30, max = 16.5; // top und row wie alterJeStadt: die Zeilen liegen nebeneinander auf einer Höhe
  const sk = (W - L - 52) / max;
  type Zeile = { name: string; v: number; farbe: string; y: number; fett?: boolean };
  const zeilen: Zeile[] = [...staedte.map((st: any, i: number) => ({ name: st.stadt, v: st.maenner, farbe: i === 0 ? F.akzent : F.sanft, y: top + i * row })),
    { name: "Alle Städte", v: d.gesamt.maenner, farbe: F.dunkel, y: top + staedte.length * row + 10, fett: true }];
  let s = legende(14, [[F.akzent, "höchster Anteil"], [F.sanft, "weitere Städte"], [F.dunkel, "alle"]]);
  for (const z of zeilen) {
    s += t(L - 8, z.y + 19, z.name, { anchor: "end", fill: z.fett ? F.dunkel : F.text, weight: z.fett ? 700 : 400 });
    s += balken(L, z.y + 6, z.v * sk, 18, z.farbe);
    s += t(L + z.v * sk + 6, z.y + 20, `${de(z.v)} %`, { weight: 700 });
  }
  const trenn = top + staedte.length * row + 5;
  s += `<line x1="0" y1="${trenn}" x2="${W}" y2="${trenn}" stroke="${F.linie}" stroke-width="1"/>`;
  const unten = top + staedte.length * row + 10 + row;
  const beschreibung = `Anteil Männer an den Kunden je Stadt: ${staedte.map((x: any) => `${x.stadt} ${de(x.maenner)} %`).join(", ")}. Schnitt aller Städte ${de(d.gesamt.maenner)} %.`;
  const titel = "Anteil Männer je Stadt";
  return { id, titel, unter: "Anteil an allen Kunden der Stadt", beschreibung, svg: rahmen(id, unten + 6, titel, beschreibung, s) };
}

/** Gestapelte Balken: unter 30 / dazwischen / ab 50, dazu das Median-Alter. */
export function alterJeStadt(d: Bericht): Diagramm {
  const id = "dia-alter";
  // gleiche Reihenfolge wie maennerJeStadt, damit man eine Stadt quer über beide Grafiken lesen kann
  const staedte = [...d.staedte].sort((a: any, b: any) => b.maenner - a.maenner);
  const L = 126, R = 342, top = 50, row = 30;
  const bw = R - L;
  let s = legende(14, [[F.akzent, "unter 30"], [F.sanft, "30 bis 49"], [F.dunkel, "ab 50 Jahre"]]);
  s += t(W, top - 8, "Median", { size: 12, anchor: "end", fill: F.text, weight: 700 });
  const zeilen = [...staedte.map((st: any, i: number) => ({ ...st, y: top + i * row })),
    { stadt: "Alle Städte", ...d.gesamt, y: top + staedte.length * row + 10, fett: true }];
  const trenn = top + staedte.length * row + 5;
  s += `<line x1="0" y1="${trenn}" x2="${W}" y2="${trenn}" stroke="${F.linie}" stroke-width="1"/>`;
  zeilen.forEach((st: any) => {
    const y = st.y;
    const wu = (st.unter30 / 100) * bw, wa = (st.ab50 / 100) * bw;
    s += t(L - 8, y + 19, st.stadt, { anchor: "end", fill: st.fett ? F.dunkel : F.text, weight: st.fett ? 700 : 400 });
    s += `<rect x="${L}" y="${y + 6}" width="${bw}" height="18" rx="4" fill="${F.sanft}"/>`;
    s += balken(L, y + 6, wu, 18, F.akzent);
    s += balken(R - wa, y + 6, wa, 18, F.dunkel);
    s += t(L + wu / 2, y + 19, `${st.unter30} %`, { size: 12, weight: 700, fill: "#fff", anchor: "middle" });
    s += t(R - wa / 2, y + 19, `${st.ab50} %`, { size: 12, weight: 700, fill: "#fff", anchor: "middle" });
    s += t(W, y + 20, de(st.median), { weight: 700, anchor: "end" });
  });
  const beschreibung = `Altersgruppen je Stadt, Anteil der Kunden unter 30 und ab 50 Jahren sowie das Median-Alter: ${staedte
    .map((x: any) => `${x.stadt} ${x.unter30} % unter 30, ${x.ab50} % ab 50, Median ${de(x.median)} Jahre`)
    .join("; ")}. Alle Städte: ${d.gesamt.unter30} % unter 30, ${d.gesamt.ab50} % ab 50, Median ${d.gesamt.median} Jahre.`;
  const titel = "Wie alt die Kunden sind";
  return { id, titel, unter: "Anteil unter 30 und ab 50, dazu der Median", beschreibung, svg: rahmen(id, top + staedte.length * row + 10 + row + 6, titel, beschreibung, s) };
}

const merkmalName = (m: string) => {
  const x = m.replace(/^Anteil /, "").replace(/ an den Terminen$/, "");
  return x.charAt(0).toUpperCase() + x.slice(1);
};

/** Gespiegelte Balken: Anteil der Behandlungen an den Terminen, Frauen links, Männer rechts. */
export function frauenMaenner(d: Bericht): Diagramm {
  const id = "dia-fm";
  const zeilen = d.geschlecht.filter((g: any) => /^Anteil /.test(g.merkmal));
  const mid = W / 2, top = 34, row = 58;
  const sk = 140 / 70;
  let s = t(mid - 12, 16, "Frauen", { weight: 700, fill: F.akzent, anchor: "end" });
  s += t(mid + 12, 16, "Männer", { weight: 700, fill: F.dunkel });
  zeilen.forEach((g: any, i: number) => {
    const y = top + i * row;
    const wf = prozent(g.frauen) * sk, wm = prozent(g.maenner) * sk;
    s += t(mid, y + 14, merkmalName(g.merkmal), { size: 13, anchor: "middle", fill: F.text });
    s += `<line x1="${mid}" y1="${y + 19}" x2="${mid}" y2="${y + 45}" stroke="${F.linie}" stroke-width="1"/>`;
    s += balken(mid - 2 - wf, y + 22, wf, 20, F.akzent);
    s += balken(mid + 2, y + 22, wm, 20, F.dunkel);
    s += t(mid - 2 - Math.max(wf, 2) - 6, y + 37, g.frauen, { weight: 700, anchor: "end" });
    s += t(mid + 2 + Math.max(wm, 2) + 6, y + 37, g.maenner, { weight: 700 });
  });
  const h = top + zeilen.length * row;
  const beschreibung = `Anteil an den Terminen, Frauen und Männer: ${zeilen
    .map((g: any) => `${merkmalName(g.merkmal)}: Frauen ${g.frauen}, Männer ${g.maenner}`)
    .join("; ")}.`;
  const titel = "Was Frauen und Männer wählen";
  return { id, titel, unter: "Anteil an allen Terminen der Gruppe", beschreibung, svg: rahmen(id, h, titel, beschreibung, s) };
}

/** Hantel-Diagramm: Median-Alter je Behandlung, Frauen gegen Männer. */
export function alterBehandlung(d: Bericht): Diagramm {
  const id = "dia-alterbeh";
  const zeilen = d.geschlecht
    .filter((g: any) => /^Alter bei /.test(g.merkmal))
    .map((g: any) => ({ name: g.merkmal.replace(/^Alter bei /, "").replace(/ \(Median\)$/, ""), f: prozent(g.frauen), m: prozent(g.maenner), tf: g.frauen, tm: g.maenner }));
  const x0 = 24, x1 = 384, a = 25, b = 50, top = 36, row = 68; // row so, dass die Grafik so hoch ist wie frauenMaenner
  const x = (v: number) => x0 + ((v - a) / (b - a)) * (x1 - x0);
  const h = top + zeilen.length * row + 26;
  let s = `<circle cx="6" cy="10" r="6" fill="${F.akzent}"/>` + t(18, 15, "Frauen", { size: 13, fill: F.text });
  s += `<circle cx="86" cy="10" r="6" fill="${F.dunkel}"/>` + t(98, 15, "Männer", { size: 13, fill: F.text });
  for (let v = a; v <= b; v += 5) {
    s += `<line x1="${r(x(v))}" y1="${top}" x2="${r(x(v))}" y2="${h - 22}" stroke="${F.linie}" stroke-width="1"/>`;
    s += t(x(v), h - 6, v, { size: 12, anchor: "middle", fill: F.text });
  }
  zeilen.forEach((z: any, i: number) => {
    const y = top + i * row;
    const cy = y + 36;
    s += t(x0, y + 16, z.name, { size: 13, weight: 700, fill: F.dunkel, halo: true });
    s += `<line x1="${r(x(z.f))}" y1="${cy}" x2="${r(x(z.m))}" y2="${cy}" stroke="${F.sanft}" stroke-width="6" stroke-linecap="round"/>`;
    s += `<circle cx="${r(x(z.f))}" cy="${cy}" r="7" fill="${F.akzent}"/>`;
    s += `<circle cx="${r(x(z.m))}" cy="${cy}" r="7" fill="${F.dunkel}"/>`;
    const fLinks = z.f <= z.m;
    s += t(x(z.f) + (fLinks ? -12 : 12), cy + 5, z.tf, { weight: 700, fill: F.akzent, anchor: fLinks ? "end" : "start", halo: true });
    s += t(x(z.m) + (fLinks ? 12 : -12), cy + 5, z.tm, { weight: 700, fill: F.dunkel, anchor: fLinks ? "start" : "end", halo: true });
  });
  const beschreibung = `Median-Alter je Behandlung: ${zeilen.map((z: any) => `${z.name}: Frauen ${z.tf}, Männer ${z.tm} Jahre`).join("; ")}.`;
  const titel = "Alter je Behandlung";
  return { id, titel, unter: "Median in Jahren", beschreibung, svg: rahmen(id, h, titel, beschreibung, s) };
}

/** Rangliste der Behandlungen (Anteil an allen Terminen). */
export function behandlungen(d: Bericht): Diagramm {
  const id = "dia-behandlungen";
  const zeilen = d.behandlungen.zeilen;
  const top = 34, row = 61; // so hoch wie Zonen und Hyaluron zusammen
  const max = Math.max(...zeilen.map((z: any) => prozent(z.alle)));
  const sk = (W - 52) / max;
  const farbe = (n: string) => (/^Faltenbehandlung/.test(n) ? F.akzent : /^Hyaluron/.test(n) ? F.dunkel : F.grau);
  let s = legende(12, [[F.akzent, "Faltenbehandlung"], [F.dunkel, "Hyaluron"], [F.grau, "Weitere"]]);
  zeilen.forEach((z: any, i: number) => {
    const y = top + i * row;
    const w = prozent(z.alle) * sk;
    s += t(0, y + 16, z.name, { fill: F.text });
    s += balken(0, y + 24, w, 22, farbe(z.name));
    s += t(Math.max(w, 2) + 6, y + 40, z.alle, { weight: 700 });
  });
  const beschreibung = `Anteil an ${d.behandlungen.termine.toLocaleString("de-DE")} abgeschlossenen Terminen: ${zeilen.map((z: any) => `${z.name} ${z.alle}`).join(", ")}.`;
  const titel = "Die häufigsten Behandlungen";
  return { id, titel, unter: "Anteil an allen Terminen, ein Termin kann mehrere enthalten", beschreibung, svg: rahmen(id, top + zeilen.length * row, titel, beschreibung, s) };
}

/** Gesichtsgrafik: behandelte Zonen bei der Faltenbehandlung mit Muskelrelaxans. */
export function zonenGesicht(d: Bericht): Diagramm {
  const id = "dia-zonen";
  // Punkte (beidseitige Zonen gespiegelt) und Lage der Beschriftung: l = links, rechts sonst.
  const ORTE: Record<string, { p: [number, number][]; seite: "l" | "r"; ly: number }> = {
    Stirn: { p: [[200, 86]], seite: "l", ly: 62 },
    Zornesfalte: { p: [[200, 126]], seite: "r", ly: 96 },
    "Krähenfüße": { p: [[138, 150], [262, 150]], seite: "l", ly: 146 },
    Oberlippe: { p: [[200, 214]], seite: "r", ly: 190 },
    Mundwinkel: { p: [[174, 236], [226, 236]], seite: "l", ly: 290 },
    Kinn: { p: [[200, 268]], seite: "r", ly: 290 },
    Kaumuskel: { p: [[128, 222], [272, 222]], seite: "l", ly: 218 },
  };
  const zonen = d.zonen.zeilen
    .map((z: any) => {
      const kurz = z.name.replace(/ \(.*\)$/, "");
      return { ...z, kurz, ort: ORTE[kurz], v: prozent(z.alle) };
    })
    .filter((z: any) => z.ort);
  const rad = (v: number) => 5 + Math.sqrt(v) * 1.5;
  const st = `stroke="${F.text}" stroke-width="2.2" fill="none" stroke-linecap="round"`;
  let s = `<ellipse cx="108" cy="168" rx="10" ry="22" fill="${F.hell}" stroke="${F.sanft}" stroke-width="2"/><ellipse cx="292" cy="168" rx="10" ry="22" fill="${F.hell}" stroke="${F.sanft}" stroke-width="2"/>`;
  s += `<ellipse cx="200" cy="168" rx="90" ry="120" fill="${F.hell}" stroke="${F.sanft}" stroke-width="2"/>`;
  s += `<path d="M152 130 q20 -10 38 -2 M210 128 q18 -8 38 2" ${st}/>`;
  s += `<path d="M156 150 q15 -9 30 0 q-15 8 -30 0 M214 150 q15 -9 30 0 q-15 8 -30 0" ${st}/>`;
  s += `<path d="M200 156 L193 196 q7 6 15 0" ${st}/>`;
  s += `<path d="M178 230 q11 -7 22 -2 q11 -5 22 2 q-22 14 -44 0" ${st}/>`;
  // Linien zuerst, dann Punkte, dann Beschriftung
  zonen.forEach((z: any) => {
    const [px, py] = z.ort.p[0];
    const lx = z.ort.seite === "l" ? 92 : 308;
    s += `<line x1="${lx}" y1="${z.ort.ly + 4}" x2="${px}" y2="${py}" stroke="${F.text}" stroke-width="1" opacity=".5"/>`;
  });
  zonen.forEach((z: any) => {
    z.ort.p.forEach(([px, py]: [number, number]) => {
      s += `<circle cx="${px}" cy="${py}" r="${r(rad(z.v))}" fill="${F.akzent}" fill-opacity=".88" stroke="#fff" stroke-width="1.5"/>`;
    });
  });
  zonen.forEach((z: any) => {
    const links = z.ort.seite === "l";
    const x = links ? 0 : W;
    const a = links ? "start" : "end";
    s += t(x, z.ort.ly, z.kurz, { size: 13, fill: F.text, anchor: a });
    s += t(x, z.ort.ly + 19, z.alle, { size: 17, weight: 700, fill: F.akzent, anchor: a });
  });
  const beschreibung = `Behandelte Zonen bei der Faltenbehandlung mit Muskelrelaxans, Anteil an ${d.zonen.termine.toLocaleString("de-DE")} Terminen: ${d.zonen.zeilen
    .map((z: any) => `${z.name} ${z.alle}`)
    .join(", ")}. Häufigste Kombinationen: ${d.zonen.kombis.map((k: any) => `${k.name} ${k.anteil}`).join(", ")}.`;
  const titel = "Welche Zonen behandelt werden";
  return { id, titel, unter: "Faltenbehandlung mit Muskelrelaxans, Anteil der Termine", beschreibung, svg: rahmen(id, 312, titel, beschreibung, s) };
}

/** Donut: wo Hyaluron gespritzt wird. */
export function hyaluronDonut(d: Bericht): Diagramm {
  const id = "dia-hyaluron";
  const orte = d.hyaluronOrte;
  const farben = [F.akzent, F.dunkel, F.sanft, F.grau];
  const cx = 88, cy = 92, rr = 72, sw = 30;
  const U = 2 * Math.PI * rr;
  const summe = orte.reduce((a: number, o: any) => a + prozent(o.anteil), 0);
  let s = "", lauf = 0;
  orte.forEach((o: any, i: number) => {
    const len = Math.max((prozent(o.anteil) / summe) * U, 3);
    const sicht = Math.max(len - 2, 1.5);
    s += `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="${farben[i % farben.length]}" stroke-width="${sw}" stroke-dasharray="${r(sicht)} ${r(U)}" stroke-dashoffset="${r(-lauf)}" transform="rotate(-90 ${cx} ${cy})"/>`;
    lauf += len;
  });
  s += t(cx, cy + 4, orte[0].anteil, { size: 28, weight: 700, anchor: "middle" });
  s += t(cx, cy + 24, orte[0].ort, { size: 13, anchor: "middle", fill: F.text });
  const y0 = cy + 5 - ((orte.length - 1) * 32) / 2;
  orte.forEach((o: any, i: number) => {
    const y = y0 + i * 32;
    s += `<rect x="182" y="${r(y - 11)}" width="12" height="12" rx="3" fill="${farben[i % farben.length]}"/>`;
    // Zusatz in Klammern steht in der Tabelle, hier ist dafür kein Platz
    s += t(200, y, o.ort.replace(/ \(.*\)$/, ""), { size: 13, fill: F.text });
    s += t(W, y, o.anteil, { size: 13, weight: 700, anchor: "end" });
  });
  const beschreibung = `Wo Hyaluron gespritzt wird, Anteil der Hyaluron-Behandlungen: ${orte.map((o: any) => `${o.ort} ${o.anteil}`).join(", ")}.`;
  const titel = "Wo Hyaluron gespritzt wird";
  return { id, titel, unter: "Anteil der Hyaluron-Behandlungen", beschreibung, svg: rahmen(id, 184, titel, beschreibung, s) };
}

/** Vergleich mit DGÄPC, VDÄPC und UKE: Balkengruppen mit eigenem Maßstab. */
export function vergleich(d: Bericht): Diagramm {
  const id = "dia-vergleich";
  const gruppen = d.einordnung.diagramm;
  const name = (b: any) => (b.wir ? `${d.reihe.name}: ${b.name}` : b.name);
  let s = legende(12, [[F.grau, "Andere Erhebungen"], [F.akzent, d.reihe.name]]);
  let y = 34;
  for (const g of gruppen) {
    s += t(0, y + 14, g.titel, { size: 15, weight: 700 });
    y += 24;
    const max = Math.max(...g.balken.map((b: any) => b.wert));
    const sk = (W - 70) / max;
    for (const b of g.balken) {
      s += t(0, y + 13, name(b), { size: 12.5, fill: F.text });
      s += balken(0, y + 19, b.wert * sk, 14, b.wir ? F.akzent : F.grau, 3);
      s += t(Math.max(b.wert * sk, 2) + 6, y + 31, b.text ?? `${de(b.wert)} %`, { size: 13, weight: 700 });
      y += 40;
    }
    y += 14;
  }
  const beschreibung = gruppen
    .map((g: any) => `${g.titel}: ${g.balken.map((b: any) => `${name(b)} ${b.text ?? `${de(b.wert)} %`}`).join(", ")}`)
    .join(". ") + ". Die Erhebungen zählen unterschiedlich und sind nicht eins zu eins vergleichbar.";
  const titel = "Männer, Lippen und Schwitzen im Vergleich";
  return { id, titel, unter: "Unterschiedliche Grundlagen, siehe Tabelle", beschreibung, svg: rahmen(id, y - 10, titel, beschreibung, s) };
}

/** Rangliste der Städte mit Wert je 100.000 Einwohner; Städte mit Kundendaten farblich abgesetzt. */
function rangliste(d: Bericht, id: string, zeilen: any[], titel: string, unter: string, einleitung: string): Diagramm {
  const eigene = new Set(d.staedte.map((s: any) => s.stadt));
  const L = 162, row = 24, top = 26;
  const sk = (W - L - 40) / Math.max(...zeilen.map((z: any) => z.wert));
  const zahl = (n: number) => (Number.isInteger(zeilen[0].wert) ? String(n) : n.toFixed(1).replace(".", ","));
  let s = legende(12, [[F.akzent, "Stadt mit Kundendaten"], [F.sanft, "weitere Stadt"]]);
  zeilen.forEach((z: any, i: number) => {
    const y = top + i * row;
    const fett = z.platz === 1;
    s += t(0, y + 18, `${z.platz}.`, { weight: 700, fill: F.text });
    s += t(L - 8, y + 18, z.stadt, { anchor: "end", weight: fett ? 700 : 400, fill: fett ? F.dunkel : F.text });
    s += balken(L, y + 5, z.wert * sk, 18, eigene.has(z.stadt) ? F.akzent : F.sanft);
    s += t(L + z.wert * sk + 6, y + 19, zahl(z.wert), { weight: 700 });
  });
  const beschreibung = `${einleitung}: ${zeilen.map((z: any) => `Platz ${z.platz} ${z.stadt} ${zahl(z.wert)}`).join(", ")}.`;
  return { id, titel, unter, beschreibung, svg: rahmen(id, top + zeilen.length * row + 4, titel, beschreibung, s) };
}

/** Glow-Index: Google-Suchen im Monat je 100.000 Einwohner (Formel in der Methode). */
export function glowIndex(d: Bericht): Diagramm {
  return rangliste(d, "dia-glow", d.glowIndex, "Glow-Index der Städte", "Google-Suchen im Monat je 100.000 Einwohner",
    "Google-Suchen im Monat nach Faltenbehandlung und aufgespritzten Lippen je 100.000 Einwohner");
}

/** Praxisdichte: erfasste Praxen je 100.000 Einwohner (Mindestwerte, siehe Methode). */
export function praxisdichte(d: Bericht): Diagramm {
  return rangliste(d, "dia-praxen", d.praxisdichte, "Praxen je Stadt", "Anzahl Praxen je 100.000 Einwohner",
    "Praxen mit Faltenbehandlung oder Filler je 100.000 Einwohner");
}

/** Suchen je Praxis: Google-Suchen im Monat geteilt durch erfasste Praxen (siehe Methode). */
export function suchenJePraxis(d: Bericht): Diagramm {
  return rangliste(d, "dia-jepraxis", d.suchenJePraxis, "Suchen je Praxis", "Google-Suchen im Monat geteilt durch Anzahl Praxen",
    "Google-Suchen im Monat nach Faltenbehandlung und aufgespritzten Lippen je gezählter Praxis");
}

/** Veränderung in Prozent, gerundet, mit Vorzeichen: 100 → 155 = "+55 %". */
export function veraenderung(start: number, ende: number): string {
  const p = Math.round((ende / start - 1) * 100);
  return `${p > 0 ? "+" : p < 0 ? "−" : ""}${Math.abs(p)} %`;
}

type Reihe = { farbe: string; werte: number[] };
/** Liniengrafik mit fester Achse: Gitter, Beschriftung links, Punkt am Ende jeder Linie. */
function linien(reihen: Reihe[], o: { L: number; R: number; top: number; unten: number; min: number; max: number; schritt: number; basis: number }) {
  const x = (i: number, n: number) => o.L + (i / (n - 1)) * (o.R - o.L);
  const y = (v: number) => o.unten - ((v - o.min) / (o.max - o.min)) * (o.unten - o.top);
  let s = "";
  for (let v = o.min; v <= o.max; v += o.schritt) {
    s += `<line x1="${o.L}" y1="${r(y(v))}" x2="${o.R}" y2="${r(y(v))}" stroke="${v === o.basis ? F.grau : F.linie}" stroke-width="${v === o.basis ? 1.5 : 1}"/>`;
    s += t(o.L - 8, y(v) + 4, v, { size: 12, anchor: "end", fill: F.text });
  }
  for (const z of reihen) {
    const n = z.werte.length;
    s += `<polyline points="${z.werte.map((v, i) => `${r(x(i, n))},${r(y(v))}`).join(" ")}" fill="none" stroke="${z.farbe}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    s += `<circle cx="${r(x(n - 1, n))}" cy="${r(y(z.werte[n - 1]!))}" r="5" fill="${z.farbe}" stroke="#fff" stroke-width="2"/>`;
  }
  return { s, x, y };
}

/** Interesse laut Google Trends, Monatswerte, Durchschnitt 2022 = 100. */
export function suchtrend(d: Bericht): Diagramm {
  const id = "dia-suchtrend";
  const { monate, jahre } = d.suchtrend;
  const a = jahre[0], b = jahre[jahre.length - 1];
  const h = 302, unten = h - 28;
  const l = linien([{ farbe: F.akzent, werte: monate.map((m: any) => m.falten) }, { farbe: F.dunkel, werte: monate.map((m: any) => m.lippen) }],
    { L: 34, R: 388, top: 40, unten, min: 0, max: 220, schritt: 50, basis: 100 });
  let s = legende(12, [[F.akzent, "Faltenbehandlung"], [F.dunkel, "Lippen aufspritzen"]]) + l.s;
  monate.forEach((m: any, i: number) => {
    if (m.monat.endsWith("-01")) s += t(l.x(i, monate.length), h - 8, m.monat.slice(0, 4), { size: 12, fill: F.text, anchor: i ? "middle" : "start" });
  });
  const vf = veraenderung(a.falten, b.falten), vl = veraenderung(a.lippen, b.lippen);
  s += t(388, l.y(212), `Schnitt ${b.jahr}: ${vf}`, { size: 14, weight: 700, anchor: "end", halo: true });
  s += t(388, l.y(22), `Schnitt ${b.jahr}: ${vl}`, { size: 14, weight: 700, anchor: "end", halo: true });
  const ix = (v: number, s0: number) => Math.round((v / s0) * 100);
  const beschreibung = `Anteil an allen Google-Suchen in Deutschland, ${a.jahr} gleich 100: ${jahre
    .map((j: any) => `${j.jahr} Faltenbehandlung ${ix(j.falten, a.falten)}, Lippen aufspritzen ${ix(j.lippen, a.lippen)}`)
    .join("; ")}. Veränderung ${a.jahr} bis ${b.jahr}: Faltenbehandlung ${vf}, Lippen ${vl}.`;
  const titel = "Wonach mehr und weniger gesucht wird";
  return { id, titel, unter: `Anteil an allen Google-Suchen, Schnitt ${a.jahr} = 100`, beschreibung, svg: rahmen(id, h, titel, beschreibung, s) };
}

/** Zuwachs beim Interesse an Faltenbehandlung je Bundesland. */
export function suchtrendLaender(d: Bericht): Diagramm {
  const id = "dia-laender";
  const laender = d.suchtrend.laender;
  const a = d.suchtrend.jahre[0].jahr, b = d.suchtrend.jahre[d.suchtrend.jahre.length - 1].jahr;
  const L = 162, top = 4, row = 27;
  const plus = (z: any) => z.ende / z.start - 1;
  const sk = (W - L - 58) / Math.max(...laender.map(plus));
  let s = "";
  laender.forEach((z: any, i: number) => {
    const y = top + i * row;
    s += t(L - 8, y + 18, z.land, { anchor: "end", fill: F.text });
    s += balken(L, y + 4, plus(z) * sk, 19, F.akzent);
    s += t(L + plus(z) * sk + 6, y + 19, veraenderung(z.start, z.ende), { weight: 700 });
  });
  const beschreibung = `Zuwachs beim Anteil der Suchen nach Faltenbehandlung von ${a} bis ${b}: ${laender.map((z: any) => `${z.land} ${veraenderung(z.start, z.ende)}`).join(", ")}.`;
  const titel = "Mehr Interesse in jedem Bundesland";
  return { id, titel, unter: `Suchen nach Faltenbehandlung, Veränderung ${a} bis ${b}`, beschreibung, svg: rahmen(id, 302, titel, beschreibung, s) };
}

const mio = (n: number) => (n / 1e6).toFixed(2).replace(".", ",");

/** Operationen und Behandlungen ohne Operation in Deutschland, gestapelt je Jahr. */
export function marktDeutschland(d: Bericht): Diagramm {
  const id = "dia-markt";
  const j = d.markt.jahre;
  const h = 270, unten = h - 26, top = 54, bw = 38;
  const ges = (z: any) => z.operativ + z.ohneOp;
  const sk = (unten - top) / Math.max(...j.map(ges));
  const schritt = W / j.length;
  let s = legende(12, [[F.akzent, "ohne Operation"], [F.dunkel, "Operation"]]);
  j.forEach((z: any, i: number) => {
    const cx = schritt * (i + 0.5), ho = z.operativ * sk, hn = z.ohneOp * sk;
    s += `<rect x="${r(cx - bw / 2)}" y="${r(unten - ho)}" width="${bw}" height="${r(ho)}" fill="${F.dunkel}"/>`;
    s += balken(cx - bw / 2, unten - ho - hn, bw, r(hn - 2), F.akzent);
    s += t(cx, unten - ho - hn - 7, mio(ges(z)), { weight: 700, anchor: "middle" });
    s += t(cx, h - 8, z.jahr, { size: 13, anchor: "middle", fill: F.text });
  });
  s += `<line x1="0" y1="${unten}" x2="${W}" y2="${unten}" stroke="${F.grau}" stroke-width="1"/>`;
  const beschreibung = `Operationen und Behandlungen bei Fachärzten für Plastische Chirurgie in Deutschland, Hochrechnung der ISAPS: ${j
    .map((z: any) => `${z.jahr} ${mio(ges(z))} Millionen, davon ${mio(z.ohneOp)} ohne Operation`)
    .join("; ")}.`;
  const titel = "Eingriffe in Deutschland";
  return { id, titel, unter: "In Millionen, Hochrechnung der ISAPS", beschreibung, svg: rahmen(id, h, titel, beschreibung, s) };
}

/** Dieselben Zahlen als Entwicklung, Deutschland gegen die ganze Welt. */
export function marktVergleich(d: Bericht): Diagramm {
  const id = "dia-marktwelt";
  const j = d.markt.jahre, a = j[0], b = j[j.length - 1];
  const de0 = a.operativ + a.ohneOp;
  const dtl = j.map((z: any) => ((z.operativ + z.ohneOp) / de0) * 100);
  const welt = j.map((z: any) => (z.welt / a.welt) * 100);
  const h = 270, unten = h - 26, R = 344;
  const l = linien([{ farbe: F.dunkel, werte: welt }, { farbe: F.akzent, werte: dtl }], { L: 34, R, top: 34, unten, min: 80, max: 160, schritt: 20, basis: 100 });
  let s = legende(12, [[F.akzent, "Deutschland"], [F.dunkel, "weltweit"]]) + l.s;
  j.forEach((z: any, i: number) => { s += t(l.x(i, j.length), h - 8, z.jahr, { size: 13, anchor: "middle", fill: F.text }); });
  const vd = veraenderung(dtl[0], dtl[dtl.length - 1]), vw = veraenderung(welt[0], welt[welt.length - 1]);
  s += t(W, l.y(dtl[dtl.length - 1]) + 5, vd, { weight: 700, anchor: "end" });
  s += t(W, l.y(welt[welt.length - 1]) + 5, vw, { weight: 700, anchor: "end" });
  const beschreibung = `Entwicklung der Operationen und Behandlungen, ${a.jahr} gleich 100: ${j.map((z: any, i: number) => `${z.jahr} Deutschland ${Math.round(dtl[i])}, weltweit ${Math.round(welt[i])}`).join("; ")}.`;
  const titel = "Deutschland und die Welt";
  return { id, titel, unter: `Eingriffe, ${a.jahr} = 100 (Achse ab 80)`, beschreibung, svg: rahmen(id, h, titel, beschreibung, s) };
}

export function alleDiagramme(d: Bericht) {
  return {
    glow: glowIndex(d),
    praxen: praxisdichte(d),
    jePraxis: suchenJePraxis(d),
    suchtrend: suchtrend(d),
    laender: suchtrendLaender(d),
    markt: marktDeutschland(d),
    marktWelt: marktVergleich(d),
    maenner: maennerJeStadt(d),
    alter: alterJeStadt(d),
    fm: frauenMaenner(d),
    alterBeh: alterBehandlung(d),
    behandlungen: behandlungen(d),
    zonen: zonenGesicht(d),
    hyaluron: hyaluronDonut(d),
    vergleich: vergleich(d),
  };
}
