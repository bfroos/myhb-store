// Diagramme zur Studie (bfroos/myhb-store#389): jede Grafik hat eine
// Textalternative, zeigt die Zahlen aus der JSON-Datei und keine Markennamen (§ 10 HWG).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { alleDiagramme, prozent } from "./studieDiagramme.ts";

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

test("Glow-Index in der JSON folgt der Formel aus der Methode", () => {
  const hya = Object.fromEntries(d.stadtGeschlecht.map((s: any) => [s.stadt, s.hyaF]));
  const teile = [(s: any) => s.maenner, (s: any) => s.unter30, (s: any) => hya[s.stadt]];
  const skal = teile.map((f) => {
    const v = d.staedte.map(f);
    const lo = Math.min(...v), hi = Math.max(...v);
    return (s: any) => ((f(s) - lo) / (hi - lo)) * 100;
  });
  for (const s of d.staedte) {
    const soll = Math.round(skal.reduce((a, f) => a + f(s), 0) / 3);
    const ist = d.glowIndex.find((g: any) => g.stadt === s.stadt);
    assert.equal(ist.wert, soll, s.stadt);
    assert.equal(ist.platz, 1 + d.glowIndex.filter((g: any) => g.wert > ist.wert).length, s.stadt);
  }
  assert.ok(d.methode.some((m: string) => m.startsWith("Der Glow-Index ist")));
});

test("Name der Studie steht nur in der JSON", () => {
  for (const datei of ["./studieDiagramme.ts", "../scripts/studie-pdf.mjs", "../app/pages/studie/schoenheitsatlas.vue"]) {
    const text = readFileSync(new URL(datei, import.meta.url), "utf8");
    assert.ok(!text.includes(d.reihe.name), datei);
    assert.ok(!/Ästhetik-Report/.test(text), datei);
  }
});
