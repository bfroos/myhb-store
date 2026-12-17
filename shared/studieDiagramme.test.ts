// Diagramme zur Studie (bfroos/myhb-store#389): jede Grafik hat eine
// Textalternative, zeigt die Zahlen aus der JSON-Datei und keine Markennamen (§ 10 HWG).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { alleDiagramme, prozent, veraenderung } from "./studieDiagramme.ts";

const d = JSON.parse(readFileSync(new URL("./studie2026.json", import.meta.url), "utf8"));
const G = alleDiagramme(d);

test("jede Grafik ist ein beschriftetes Bild mit Titel und Beschreibung", () => {
  for (const g of Object.values(G)) {
    assert.match(g.svg, /^<svg [^>]*role="img"[^>]*aria-labelledby="dia-[a-z]+-t dia-[a-z]+-d"/);
    assert.ok(g.svg.includes(`<title id="${g.id}-t">`), g.id);
    assert.ok(g.svg.includes(`<desc id="${g.id}-d">`), g.id);
    assert.ok(g.beschreibung.length > 40, g.id);
  }
});

test("Zahlen kommen aus der JSON-Datei", () => {
  for (const s of d.staedte) {
    assert.ok(G.maenner.svg.includes(`${String(s.maenner).replace(".", ",")} %`), s.stadt);
    assert.ok(G.alter.svg.includes(`>${s.unter30} %<`), s.stadt);
  }
  for (const z of d.behandlungen.zeilen) assert.ok(G.behandlungen.beschreibung.includes(`${z.name} ${z.alle}`));
  for (const z of d.zonen.zeilen) assert.ok(G.zonen.beschreibung.includes(`${z.name} ${z.alle}`));
  for (const h of d.hyaluronOrte) assert.ok(G.hyaluron.svg.includes(h.anteil.replace(/ %/, " %")));
});

test("keine Markennamen, kein Gendern", () => {
  const alles = Object.values(G).map((g) => g.svg).join(" ");
  assert.doesNotMatch(alles, /botox|bocouture|xeomin|azzalure|juvederm|restylane/i);
  assert.doesNotMatch(alles, /Kund\*innen|KundInnen|Ärzt\*innen/);
});

test("prozent liest deutsche Angaben", () => {
  assert.equal(prozent("63 %"), 63);
  assert.equal(prozent("0,9 %"), 0.9);
  assert.equal(prozent("unter 0,1 %"), 0.05);
});

test("Glow-Index: Suchen je 100.000 Einwohner, absteigend, die 30 größten Städte", () => {
  const roh = (g: any) => (g.suchen / g.einwohner) * 100000;
  d.glowIndex.forEach((g: any, i: number) => {
    assert.equal(g.wert, Math.round(roh(g)), g.stadt);
    assert.equal(g.platz, i + 1, g.stadt);
    if (i > 0) assert.ok(roh(d.glowIndex[i - 1]) > roh(g), g.stadt);
    assert.ok(G.glow.svg.includes(`>${g.wert}<`), g.stadt);
  });
  assert.equal(d.glowIndex.length, 30);
  // Platz 31 in Deutschland (Magdeburg) hat 244.494 Einwohner, alle 30 müssen darüber liegen.
  for (const g of d.glowIndex) assert.ok(g.einwohner > 244494, g.stadt);
  assert.ok(d.methode.some((m: string) => m.startsWith("Der Glow-Index ist")));
  assert.doesNotMatch(JSON.stringify(d), /botox/i);
});

test("Praxisdichte: Praxen je 100.000 Einwohner, absteigend, dieselben Städte wie im Glow-Index", () => {
  const roh = (p: any) => (p.praxen / p.einwohner) * 100000;
  d.praxisdichte.forEach((p: any, i: number) => {
    assert.equal(p.wert, Math.round(roh(p) * 10) / 10, p.stadt);
    assert.equal(p.platz, i + 1, p.stadt);
    if (i > 0) assert.ok(roh(d.praxisdichte[i - 1]) > roh(p), p.stadt);
    assert.equal(p.einwohner, d.glowIndex.find((g: any) => g.stadt === p.stadt)?.einwohner, p.stadt);
    assert.ok(G.praxen.svg.includes(`>${p.wert.toFixed(1).replace(".", ",")}<`), p.stadt);
  });
  assert.equal(d.praxisdichte.length, d.glowIndex.length);
});

test("Suchen je Praxis: Suchen geteilt durch Praxen, absteigend, gleiche Werte teilen sich den Platz", () => {
  const roh = (p: any) => p.suchen / p.praxen;
  d.suchenJePraxis.forEach((p: any, i: number) => {
    assert.equal(p.suchen, d.glowIndex.find((g: any) => g.stadt === p.stadt)?.suchen, p.stadt);
    assert.equal(p.praxen, d.praxisdichte.find((x: any) => x.stadt === p.stadt)?.praxen, p.stadt);
    assert.ok(Math.abs(p.wert - roh(p)) <= 0.051, p.stadt);
    assert.equal(p.platz, d.suchenJePraxis.findIndex((x: any) => roh(x) === roh(p)) + 1, p.stadt);
    if (i > 0) assert.ok(roh(d.suchenJePraxis[i - 1]) >= roh(p), p.stadt);
  });
  assert.equal(new Set(d.suchenJePraxis.map((p: any) => p.stadt)).size, d.glowIndex.length);
  const karte = d.ergebnisse.find((e: any) => /Suchen je Praxis/.test(e.titel));
  assert.equal(karte.zahl, String(d.suchenJePraxis[0].wert).replace(".", ","));
  assert.ok(karte.titel.startsWith(d.suchenJePraxis[0].stadt));
});

test("Suchtrend: Prozentangaben auf den Karten passen zu den Jahreswerten", () => {
  const j = d.suchtrend.jahre, a = j[0], b = j[j.length - 1];
  const zahl = (re: RegExp) => d.ergebnisse.find((e: any) => re.test(e.titel)).zahl;
  assert.equal(zahl(/Interesse an Faltenbehandlung/), veraenderung(a.falten, b.falten));
  assert.equal(zahl(/Interesse an aufgespritzten Lippen/), veraenderung(a.lippen, b.lippen));
  assert.equal(d.suchtrend.monate.length, 59);
  for (const l of d.suchtrend.laender) assert.ok(l.ende > l.start, l.land);
});

test("Markt: Werte stimmen mit Karte und Tabelle überein, jede Zeile hat eine Quelle", () => {
  const j = d.markt.jahre, a = j[0], b = j[j.length - 1], v = j[j.length - 2];
  const ges = (z: any) => z.operativ + z.ohneOp;
  const plus = veraenderung(ges(a), ges(b));
  assert.equal(d.ergebnisse.find((e: any) => /Plastische Chirurgen/.test(e.titel)).zahl, plus);
  const zeile = (thema: string) => d.markt.zeilen.find((z: any) => z.thema === thema);
  const land = zeile("Operationen und Behandlungen in Deutschland"), welt = zeile("Operationen und Behandlungen weltweit");
  // Die ISAPS druckt die Summe gerundet, sie darf um eins von den beiden Teilen abweichen.
  const [va = 0, vb = 0] = [...land.wert.matchAll(/: ([\d.]+)/g)].map((m: any) => Number(m[1].replace(/\./g, "")));
  assert.ok(Math.abs(va - ges(a)) <= 1 && Math.abs(vb - ges(b)) <= 1);
  assert.equal(land.veraenderung, `${plus} seit ${a.jahr}, ${veraenderung(ges(v), ges(b))} zum Vorjahr`);
  assert.ok(welt.veraenderung.startsWith(veraenderung(a.welt, b.welt)));
  for (const z of d.markt.zeilen) for (const q of z.quelle.split(", ")) assert.ok(d.markt.quellen[Number(q) - 1]?.url.startsWith("https://"), z.thema);
});

test("Name der Studie steht nur in der JSON", () => {
  for (const datei of ["./studieDiagramme.ts", "../scripts/studie-pdf.mjs", "../app/pages/studie/schoenheitsatlas.vue"]) {
    const text = readFileSync(new URL(datei, import.meta.url), "utf8");
    assert.ok(!text.includes(d.reihe.name), datei);
    assert.ok(!/Ästhetik-Report/.test(text), datei);
  }
});
