import { test } from "node:test";
import assert from "node:assert/strict";
import studie from "./studie2026.json" with { type: "json" };
import daten from "./standortCheckDaten.json" with { type: "json" };
import { faktorSatz, bewerte, FAKTOREN, GRENZEN, GRUPPEN, spannen, sucheOrte, zeilen, type Ort, type Zeile } from "./standortCheck.ts";

const orte = daten.orte as Ort[];
const z = zeilen(studie, orte);

test("Gewichte ergeben 100", () => assert.equal(FAKTOREN.reduce((a, f) => a + f.gewicht, 0), 100));

test("alle Städte der Studie haben einen Score von 0 bis 100", () => {
  const e = bewerte(z);
  assert.equal(e.length, studie.glowIndex.length);
  for (const s of e) assert.ok(s.punkte >= 0 && s.punkte <= 100 && s.gerundet % 5 === 0, s.stadt);
});

test("mehr Praxen bei gleichen Suchen senken den Score", () => {
  const i = z.findIndex((s) => s.stadt === "Nürnberg");
  const mehr = z.map((s, j) => (j === i ? ({ ...s, praxen: s.praxen * 1.5, jePraxis: s.jePraxis / 1.5 } as Zeile) : s));
  assert.ok(bewerte(mehr)[i]!.punkte < bewerte(z)[i]!.punkte);
});

test("Spannen passen zur Studie (sonst: node scripts/standort-check/daten.mjs --spannen und pdf.mjs)", () => {
  assert.deepEqual(daten.spannen, spannen(z));
});

test("Ortssuche: Umlaute, Anfang, größte Stadt zuerst", () => {
  assert.equal(sucheOrte(orte, "koeln")[0]?.name, "Köln");
  assert.equal(sucheOrte(orte, "dussel")[0]?.name, "Düsseldorf");
  assert.equal(sucheOrte(orte, "Düssel")[0]?.name, "Düsseldorf");
  assert.equal(sucheOrte(orte, "Frankf")[0]?.name, "Frankfurt am Main");
  assert.equal(sucheOrte(orte, "x").length, 0);
  assert.equal(sucheOrte(orte, "Kleinkleckersdorf").length, 0);
});

test("keine Markennamen, kein Versprechen", () => {
  const text = JSON.stringify([FAKTOREN, GRUPPEN, GRENZEN]);
  assert.doesNotMatch(text, /botox|dysport|garantier|rentab/i);
});

test("Faktor-Sätze lesen sich als ganzer Satz", () => {
  const f = (id: string) => FAKTOREN.find((x) => x.id === id)!;
  assert.equal(faktorSatz(f("jePraxis"), 30.2, 23.1), "30 im Monat (Median: 23)");
  assert.equal(faktorSatz(f("alter2564"), 57.2, 55), "57,2 % (Median: 55,0 %)");
});
