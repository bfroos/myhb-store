import { test } from "node:test";
import assert from "node:assert/strict";
import { mitGutschein, partnerGutscheinFuer, registrierungsUrl } from "./partnerGutscheine.ts";

test("Douglas-Seite führt mit Code und Herkunft in die Registrierung", () => {
  const p = partnerGutscheinFuer("Douglas");
  assert.ok(p);
  const url = new URL(registrierungsUrl(p, "hero"));
  assert.equal(url.origin, "https://app.myhealthandbeauty.com");
  assert.equal(url.searchParams.get("mode"), "signup");
  // myhb-os src/lib/startcode.ts liest `gutschein`, nicht `code`.
  assert.equal(url.searchParams.get("gutschein"), "douglas25");
  assert.equal(url.searchParams.get("utm_source"), "douglas");
  assert.equal(url.searchParams.get("utm_medium"), "gutscheinkarte");
});

test("Unbekannter Partner gibt null", () => {
  assert.equal(partnerGutscheinFuer("rossmann"), null);
  assert.equal(partnerGutscheinFuer(undefined), null);
});

test("Buchungslink bekommt den Code der Seite, ohne Vorhandenes zu überschreiben", () => {
  const basis = "https://app.myhealthandbeauty.com/book-appointment?location=muenchen&offer=start25";
  const mit = new URL(mitGutschein(basis, "douglas25"));
  assert.equal(mit.searchParams.get("gutschein"), "douglas25");
  assert.equal(mit.searchParams.get("location"), "muenchen");
  assert.equal(mit.searchParams.get("offer"), "start25");
  assert.equal(mitGutschein(basis, null), basis);
  const schon = "https://app.myhealthandbeauty.com/book-appointment?gutschein=anders";
  assert.equal(new URL(mitGutschein(schon, "douglas25")).searchParams.get("gutschein"), "anders");
  assert.equal(mitGutschein("kaputt", "douglas25"), "kaputt");
});
