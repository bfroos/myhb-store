import test from "node:test";
import assert from "node:assert/strict";
import { kundenzahlDeep } from "./kundenzahl.ts";

test("Kundenzahl auf Startseite und Aerzteseite", () => {
  const alt = { a: ["Stand Januar 2026 bereits über ", { text: "40.000 " }], b: "Vertrauen von über 40.000 Kunden", c: "140.000 und 40.0001", n: 40000, x: null };
  assert.deepEqual(kundenzahlDeep(alt, "/homepage"), {
    a: ["Stand Dezember 2026 bereits über ", { text: "32.000 " }], b: "Vertrauen von über 32.000 Kunden", c: "140.000 und 40.0001", n: 40000, x: null,
  });
  assert.equal(kundenzahlDeep("40.000", "/doctors-page/"), "32.000");
  assert.equal(kundenzahlDeep("40.000", "/blog-posts"), "40.000");
});
