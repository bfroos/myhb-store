import { test } from "node:test";
import assert from "node:assert/strict";
import { eroeffnungKnopfZeigen, istEroeffnungsKnopf } from "./eroeffnungKnopf.ts";

test("noch nicht eröffnet und Buchung aus: Eröffnungs-Knopf", () => {
  assert.equal(eroeffnungKnopfZeigen(false, "comingSoon"), true);
  assert.equal(eroeffnungKnopfZeigen(false, "openSoon"), true);
});

test("Buchung an oder Standort offen: normaler Knopf", () => {
  assert.equal(eroeffnungKnopfZeigen(true, "comingSoon"), false);
  assert.equal(eroeffnungKnopfZeigen(undefined, "comingSoon"), false);
  // Offener Standort mit gesperrter Buchung (z. B. MediaPark-Klinik) bleibt wie bisher.
  assert.equal(eroeffnungKnopfZeigen(false, "open"), false);
  assert.equal(eroeffnungKnopfZeigen(false, "openNewToday"), false);
});

test("Eröffnungs-Knopf wird an der Marke erkannt", () => {
  const knopf = { label: "x", method: "action", action: "newsletter-sign-up", data: { eroeffnung: true } };
  assert.equal(istEroeffnungsKnopf(knopf), true);
  assert.equal(istEroeffnungsKnopf({ ...knopf, data: undefined }), false);
  assert.equal(istEroeffnungsKnopf({ ...knopf, action: "appointment-booking" }), false);
  assert.equal(istEroeffnungsKnopf(null), false);
});
