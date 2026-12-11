/** Vergleichsrechner (E34): rechnet nur mit belegten Preisen, schätzt nichts. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { ersparnis, vergleiche } from "./praxissoftwareVergleich.ts";
import { SW_SEITEN, STECKBRIEF, monatspreis } from "./praxissoftware.ts";
import { readFileSync } from "node:fs";

const finde = (l: ReturnType<typeof vergleiche>, id: string) => l.find((x) => x.id === id)!;

test("MYHB zählt alle Personen als Nutzer, ohne Einrichtung", () => {
  const l = vergleiche({ aerzte: 1, helfer: 2, buero: 1 }, "pro");
  const m = finde(l, "myhb");
  assert.equal(m.monat, monatspreis("pro", 4).summe);
  assert.equal(m.einrichtung, 0);
  assert.equal(m.erstesJahr, 12 * m.monat!);
});

test("NuvaFace: Basis bis 1 Arzt und 2 Helfer, sonst Premium plus 79 € je weiteren Arzt, Einrichtung 1.498 €", () => {
  assert.equal(finde(vergleiche({ aerzte: 1, helfer: 2, buero: 0 }), "nuvaface").monat, 29900);
  assert.equal(finde(vergleiche({ aerzte: 1, helfer: 2, buero: 1 }), "nuvaface").monat, 39900);
  const gross = finde(vergleiche({ aerzte: 4, helfer: 2, buero: 1 }), "nuvaface");
  assert.equal(gross.monat, 39900 + 2 * 7900);
  assert.equal(gross.einrichtung, 149800);
  assert.equal(gross.ab, false);
  // mehr Helfer als enthalten: Preis nicht genannt, also "ab"
  assert.equal(finde(vergleiche({ aerzte: 2, helfer: 3, buero: 1 }), "nuvaface").ab, true);
});

test("AesthOS: 499 € mit 3 Ärzten, 119 € je weiteren, 2.900 € Einrichtung", () => {
  assert.equal(finde(vergleiche({ aerzte: 2, helfer: 5, buero: 2 }), "aesthos").monat, 49900);
  assert.equal(finde(vergleiche({ aerzte: 5, helfer: 0, buero: 0 }), "aesthos").monat, 49900 + 2 * 11900);
  assert.equal(finde(vergleiche({ aerzte: 1, helfer: 0, buero: 0 }), "aesthos").erstesJahr, 12 * 49900 + 290000);
});

test("Pabau ohne Betrag, nichts geschätzt", () => {
  const p = finde(vergleiche({ aerzte: 1, helfer: 1, buero: 1 }), "pabau");
  assert.equal(p.monat, null);
  assert.equal(p.erstesJahr, null);
});

test("Ersparnis nur, wenn MYHB wirklich günstiger ist", () => {
  const typisch = ersparnis(vergleiche({ aerzte: 1, helfer: 2, buero: 1 }, "pro"));
  assert.ok(typisch && typisch.betrag > 0 && typisch.gegen === "NuvaFace Practice");
  // Riesiges Team mit wenigen Ärzten: AesthOS zählt nur Ärzte, MYHB Pro ist dann teurer
  assert.equal(ersparnis(vergleiche({ aerzte: 1, helfer: 20, buero: 10 }, "pro")), null);
});

test("Unsinnige Eingaben: mindestens 1 Arzt, keine negativen Zahlen", () => {
  const l = vergleiche({ aerzte: 0, helfer: -3, buero: NaN });
  assert.equal(finde(l, "myhb").monat, monatspreis("pro", 1).summe);
});

test("Keine pauschale Behauptung, MYHB sei immer günstiger (stimmt bei großen Teams nicht)", () => {
  const texte = JSON.stringify(SW_SEITEN) + JSON.stringify(STECKBRIEF) + readFileSync(new URL("../app/components/software/PraxissoftwareSeite.vue", import.meta.url), "utf8");
  assert.doesNotMatch(texte, /immer günstig|weniger Geld|weniger Kosten|günstiger als|am günstigsten|billiger/i);
});
