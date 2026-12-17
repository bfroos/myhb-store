/** Vergleichsrechner, eigene Kosten (E34, myhb-app/myhb-os#4058). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { ABRECHNUNG_HINWEIS, abrechnungMonat, KOSTEN_FELDER, vergleichEigeneKosten, zahl } from "./praxissoftwareEigeneKosten.ts";
import { readFileSync } from "node:fs";

test("MYHB günstiger: Unterschied positiv", () => {
  const v = vergleichEigeneKosten({ betraege: { software: 399, buchung: 89 } }, 12 * 35600);
  assert.equal(v.leer, false);
  assert.equal(v.heuteMonat, 48800);
  assert.equal(v.heuteJahr, 12 * 48800);
  assert.equal(v.unterschied, 12 * 48800 - 12 * 35600);
  assert.equal(v.felder, 2);
});

test("MYHB teurer: Unterschied negativ, nichts beschönigt", () => {
  const v = vergleichEigeneKosten({ betraege: { software: "99" } }, 12 * 35600);
  assert.ok(v.unterschied < 0);
  assert.equal(v.unterschied, 12 * 9900 - 12 * 35600);
});

test("leere Eingabe: leer, keine Beträge", () => {
  const v = vergleichEigeneKosten({ betraege: { software: "", buchung: null } }, 100);
  assert.equal(v.leer, true);
  assert.equal(v.felder, 0);
  assert.equal(v.heuteJahr, 0);
});

test("Abrechnung als Prozent vom Privatumsatz", () => {
  assert.equal(abrechnungMonat({ betraege: {}, abrechnungAlsProzent: true, abrechnungProzent: "3,5", privatumsatz: "20.000" }), 70000);
  // nur Prozent ohne Umsatz zählt nicht
  assert.equal(abrechnungMonat({ betraege: {}, abrechnungAlsProzent: true, abrechnungProzent: 3 }), null);
  // über 100 % ist ein Tippfehler
  assert.equal(abrechnungMonat({ betraege: {}, abrechnungAlsProzent: true, abrechnungProzent: 350, privatumsatz: 1000 }), null);
  // im Prozent-Modus zählt ein alter Betrag im Feld nicht doppelt
  const v = vergleichEigeneKosten({ betraege: { abrechnung: 500 }, abrechnungAlsProzent: true, abrechnungProzent: 2, privatumsatz: 10000 }, 0);
  assert.equal(v.heuteMonat, 20000);
});

test("Zahlen wie man sie tippt", () => {
  assert.equal(zahl("1.234,50"), 1234.5);
  assert.equal(zahl("89 €"), 89);
  assert.equal(zahl("12.5"), 12.5);
  assert.equal(zahl("20.000"), 20000);
  assert.equal(zahl("-5"), null);
  assert.equal(zahl("abc"), null);
  assert.equal(zahl(""), null);
});

test("Abrechnung nur mit Hinweis auf Factoring und Ausfallrisiko", () => {
  assert.ok(KOSTEN_FELDER.some((f) => f.id === "abrechnung"));
  assert.match(ABRECHNUNG_HINWEIS, /Factoring/);
  assert.match(ABRECHNUNG_HINWEIS, /Ausfallrisiko/);
  const vue = readFileSync(new URL("../app/components/software/PraxissoftwareVergleich.vue", import.meta.url), "utf8");
  assert.match(vue, /ABRECHNUNG_HINWEIS/);
});

test("die Auswertung bekommt keine Beträge", () => {
  const vue = readFileSync(new URL("../app/components/software/PraxissoftwareVergleich.vue", import.meta.url), "utf8");
  const aufruf = vue.match(/trackEvent\("software_vergleich_eigene_kosten",[^)]*\)/)?.[0] ?? "";
  assert.ok(aufruf, "Ereignis fehlt");
  assert.doesNotMatch(aufruf, /heute|myhb|unterschied|betrag/i);
});
