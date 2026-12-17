import { test } from "node:test";
import assert from "node:assert/strict";
import { STANDORT_AKTIONEN, berlinerDatum, standortAktionFuer } from "./standortAktionen.ts";

test("München zeigt die Dezember-Aktion ab 08.12.2026 und ab 2027 die Aktion", () => {
  assert.equal(standortAktionFuer("muenchen", "douglas-flagship", new Date("2026-12-08T10:00:00Z"))?.id, "dezember-2026-muenchen");
  assert.equal(standortAktionFuer("Muenchen", "Douglas-Flagship", new Date("2026-12-31T22:30:00Z"))?.id, "dezember-2026-muenchen");
  assert.equal(standortAktionFuer("muenchen", "douglas-flagship", new Date("2026-12-31T23:30:00Z"))?.id, "aktion-2027-muenchen");
  assert.equal(standortAktionFuer("muenchen", "douglas-flagship", new Date("2026-12-07T12:00:00Z")), null);
});

test("andere Filialen zeigen nichts", () => {
  assert.equal(standortAktionFuer("duisburg", "forum", new Date("2026-12-10T10:00:00Z")), null);
  assert.equal(standortAktionFuer(undefined, undefined, new Date("2026-12-10T10:00:00Z")), null);
});

test("Berliner Datum kippt um Mitternacht Berlin, nicht UTC", () => {
  assert.equal(berlinerDatum(new Date("2026-12-31T23:30:00Z")), "2027-01-01");
});

test("www darf Botox® nennen, go.-Überschrift nicht", () => {
  for (const a of STANDORT_AKTIONEN) {
    if (a.headlineWww) assert.match(a.headlineWww, / oder /);
  }
  const m = STANDORT_AKTIONEN.find((a) => a.id === "dezember-2026-muenchen");
  assert.match(m?.headlineWww ?? "", /Botox®/);
});

test("Texte: 'ab' vor dem Preis, 'oder', kein Markenname, kein Streichpreis", () => {
  for (const a of STANDORT_AKTIONEN) {
    const t = `${a.eyebrow ?? ""} ${a.headline} ${a.preis ?? ""} ${a.text}`;
    assert.match(t, /ab 99,99 €/);
    assert.match(a.headline, / oder /);
    assert.doesNotMatch(t, /botox|botulinum|statt|regulär/i);
  }
});
