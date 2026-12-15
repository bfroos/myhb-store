import { test } from "node:test";
import assert from "node:assert/strict";
import { abZiel, waehleArm, PERSPECTIVE_ARZT_URL } from "./recruitingAb.ts";

test("waehleArm: Los 50/50, Cookie gewinnt vor Los, Query vor Cookie", () => {
  assert.deepEqual(waehleArm(undefined, undefined, 0.1, false), { arm: "eigen", neu: true });
  assert.deepEqual(waehleArm(undefined, undefined, 0.9, false), { arm: "perspective", neu: true });
  assert.deepEqual(waehleArm(undefined, "perspective", 0.1, false), { arm: "perspective", neu: false });
  assert.deepEqual(waehleArm("eigen", "perspective", 0.9, false), { arm: "eigen", neu: true });
  assert.deepEqual(waehleArm("quatsch", "kaputt", 0.9, false), { arm: "perspective", neu: true });
});

test("abZiel: eigene Seite behält utm und setzt ab", () => {
  const z = abZiel("koeln", { utm_source: "facebook", utm_content: "123", ab: "perspective" }, "eigen");
  assert.equal(z, "/karriere/bewerben/koeln?utm_source=facebook&utm_content=123&ab=eigen");
});

test("abZiel: Perspective bekommt dieselben Parameter", () => {
  const z = abZiel("saarbruecken", { utm_campaign: ["9", "8"], fbclid: "x" }, "perspective");
  assert.equal(z, `${PERSPECTIVE_ARZT_URL}?utm_campaign=9&fbclid=x&ab=perspective`);
});

test("abZiel: unbekannte Stadt -> null", () => {
  assert.equal(abZiel("berlin", {}, "eigen"), null);
  assert.equal(abZiel(undefined, {}, "eigen"), null);
});

test("waehleArm pausiert: alle zu Perspective, auch gemerktes eigen; Query erzwingt weiter", () => {
  assert.deepEqual(waehleArm(undefined, undefined, 0.1, true), { arm: "perspective", neu: true });
  assert.deepEqual(waehleArm(undefined, "eigen", 0.1, true), { arm: "perspective", neu: true });
  assert.deepEqual(waehleArm(undefined, "perspective", 0.1, true), { arm: "perspective", neu: false });
  assert.deepEqual(waehleArm("eigen", undefined, 0.1, true), { arm: "eigen", neu: true });
});
