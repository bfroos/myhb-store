import { test } from "node:test";
import assert from "node:assert/strict";
import { endziel, btxStandortPfad } from "./redirectKette.ts";
import { geplanterStandortZiel } from "./geplanteStandorte.ts";

const tabelle: Record<string, string> = {
  "/pages/browlift-botox-koblenz": "/standorte/koblenz/loehr-center/btx/browlift",
  "/standorte/koeln/koeln-arcaden/btx/browlift": "/standorte/koeln/koeln-arcaden/botox/browlift",
  "/a": "/b",
  "/b": "/a",
};
const json = (p: string, s: string) => (tabelle[p] ? tabelle[p] + s : null);

test("Kette json -> geplante Filiale -> json wird ein Ziel", async () => {
  const start = json("/pages/browlift-botox-koblenz", "")!;
  assert.equal(
    await endziel(start, [geplanterStandortZiel, json, btxStandortPfad]),
    "/standorte/koeln/koeln-arcaden/botox/browlift",
  );
});

test("btx ohne Eintrag wird botox, auch mit -btx im Slug", async () => {
  assert.equal(
    await endziel("/standorte/recklinghausen/palais-vest/btx/baby-btx", [json, btxStandortPfad]),
    "/standorte/recklinghausen/palais-vest/botox/baby-botox",
  );
  assert.equal(btxStandortPfad("/standorte/koeln/koeln-arcaden/btx"), "/standorte/koeln/koeln-arcaden/botox");
  assert.equal(btxStandortPfad("/standorte/koeln/koeln-arcaden/botox/lipflip"), null);
  assert.equal(btxStandortPfad("/behandlungen/btx/lipflip"), null);
});

test("Query bleibt erhalten, Schleife und absolute URL beenden die Kette", async () => {
  assert.equal(
    await endziel("/standorte/bielefeld/loom/btx/lipflip?utm_source=x", [geplanterStandortZiel, json, btxStandortPfad]),
    "/standorte/recklinghausen/palais-vest/botox/lipflip?utm_source=x",
  );
  assert.equal(await endziel("/a", [json]), "/b");
  assert.equal(await endziel("https://app.example.com/x", [json]), "https://app.example.com/x");
});

test("ohne passenden Schritt bleibt das Ziel unveraendert", async () => {
  assert.equal(await endziel("/behandlungen/botox", [json, btxStandortPfad]), "/behandlungen/botox");
});
