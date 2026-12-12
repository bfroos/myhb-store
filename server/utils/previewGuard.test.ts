import { test } from "node:test";
import assert from "node:assert/strict";
import { sicheresVorschauZiel, vorschauSecretStimmt } from "./previewGuard.ts";

test("Secret: ohne konfiguriertes Secret immer false", () => {
  assert.equal(vorschauSecretStimmt("", undefined), false);
  assert.equal(vorschauSecretStimmt(undefined, undefined), false);
  assert.equal(vorschauSecretStimmt("irgendwas", ""), false);
  assert.equal(vorschauSecretStimmt("", ""), false);
});

test("Secret: nur exakt gleicher Wert passt", () => {
  assert.equal(vorschauSecretStimmt("geheim-123", "geheim-123"), true);
  assert.equal(vorschauSecretStimmt("geheim-12", "geheim-123"), false);
  assert.equal(vorschauSecretStimmt("geheim-1234", "geheim-123"), false);
  assert.equal(vorschauSecretStimmt(["geheim-123"], "geheim-123"), false);
  assert.equal(vorschauSecretStimmt(undefined, "geheim-123"), false);
});

test("Ziel: relative Pfade bleiben erhalten", () => {
  assert.equal(sicheresVorschauZiel("/"), "/");
  assert.equal(sicheresVorschauZiel("/de/standorte/koeln"), "/de/standorte/koeln");
  assert.equal(sicheresVorschauZiel("/blog/x?a=1#top"), "/blog/x?a=1#top");
});

test("Ziel: fremde oder mehrdeutige Ziele abgelehnt", () => {
  for (const ziel of [
    undefined,
    "",
    "https://evil.example",
    "//evil.example",
    "///evil.example",
    "/\\evil.example",
    "\\\\evil.example",
    "/\t/evil.example",
    "/\n/evil.example",
    "/ /x",
    "/a/..//evil.example",
    "/%2e%2e//evil.example",
    "javascript:alert(1)",
    "relativ/ohne/slash",
    ["/a"],
  ]) {
    const ergebnis = sicheresVorschauZiel(ziel);
    assert.ok(ergebnis === null || !ergebnis.startsWith("//"), `${JSON.stringify(ziel)} -> ${ergebnis}`);
    assert.equal(ergebnis, null, JSON.stringify(ziel));
  }
});
