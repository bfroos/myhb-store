import { test } from "node:test";
import assert from "node:assert/strict";
import { partnerGutscheinFuer, registrierungsUrl } from "./partnerGutscheine.ts";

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
