import { test } from "node:test";
import assert from "node:assert/strict";
import { buildCsp } from "./cspPolicy.ts";

const directives = (csp: string) =>
  Object.fromEntries(
    csp.split(";").map((part) => {
      const [name, ...values] = part.trim().split(/\s+/);
      return [name, values];
    }),
  ) as Record<string, string[]>;

test("Policy enthaelt die genutzten Quellen", () => {
  const d = directives(
    buildCsp({
      strapiUrl: "https://striking-bear-e5a15ddc94.strapiapp.com/",
      mediaUrl: "https://media.myhealthandbeauty.app/x",
      reportUri: "/api/csp-report",
    }),
  );
  assert.deepEqual(d["default-src"], ["'self'"]);
  assert.deepEqual(d["object-src"], ["'none'"]);
  assert.deepEqual(d["base-uri"], ["'self'"]);
  for (const host of [
    "https://engine.myhealthandbeauty.com",
    "https://connect.facebook.net",
    "https://consent.cookiebot.com",
    "https://maps.googleapis.com",
  ]) {
    assert.ok(d["script-src"]!.includes(host), host);
  }
  assert.ok(d["connect-src"]!.includes("https://forgsirmbzkxbblepscr.supabase.co"));
  assert.ok(d["frame-src"]!.includes("https://app.myhealthandbeauty.com"));
  assert.ok(d["frame-src"]!.includes("https://www.youtube-nocookie.com"));
  assert.ok(d["media-src"]!.includes("https://striking-bear-e5a15ddc94.strapiapp.com"));
  assert.ok(d["media-src"]!.includes("https://media.myhealthandbeauty.app"));
  assert.deepEqual(d["report-uri"], ["/api/csp-report"]);
  assert.deepEqual(d["report-to"], ["csp"]);
});

test("keine doppelten Quellen, ungueltige URL wird ignoriert", () => {
  const d = directives(buildCsp({ strapiUrl: "kaputt", mediaUrl: "https://media.myhb.app" }));
  for (const [name, values] of Object.entries(d)) {
    assert.equal(new Set(values).size, values.length, name);
    assert.ok(!values.includes("null"), name);
  }
  assert.equal(d["report-uri"], undefined);
});
