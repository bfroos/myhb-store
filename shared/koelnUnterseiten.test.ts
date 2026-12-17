import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { koelnHauptseitePfad, koelnUnterseitenName, mitHeroName } from "./koelnUnterseiten.ts";

const koeln = (key: string) => koelnUnterseitenName(key, "koeln", "koeln-arcaden");

test("Unterseiten heissen nach der Behandlung, ohne 'Botox'", () => {
  assert.equal(koeln("botox/zornesfalte"), "Zornesfalte glätten in Köln");
  assert.equal(koeln("/botox/stirnfalte/"), "Stirnfalten glätten in Köln");
  for (const k of ["botox/kraehenfuesse", "botox/browlift", "botox/lipflip"]) assert.doesNotMatch(koeln(k)!, /botox/i);
});

test("Hauptseite, Eigennamen und andere Standorte bleiben", () => {
  for (const k of ["botox", "botox/baby-botox", "botox/3-zonen-botox-preise", "hyaluron", "constructor"]) assert.equal(koeln(k), null);
  assert.equal(koelnUnterseitenName("botox/zornesfalte", "berlin", "gesundbrunnencenter"), null);
  assert.equal(koelnUnterseitenName("botox/zornesfalte", "koeln", "mediapark-klinik"), null);
});

test("Hero bekommt den Namen, Original bleibt unveraendert", () => {
  const blocks = { hero: { headline: "alt", text: "x" }, faq: 1 };
  assert.deepEqual(mitHeroName(blocks, "neu"), { hero: { headline: "neu", text: "x" }, faq: 1 });
  assert.equal(blocks.hero.headline, "alt");
  assert.equal(mitHeroName(blocks, null), blocks);
});

test("Lachfalten und Bunny Lines leiten auf die Hauptseite", () => {
  const liste = JSON.parse(readFileSync("server/assets/redirects-koeln.json", "utf8")) as { from: string; to: string; code: number }[];
  for (const s of ["lachfalten", "bunny-lines"]) {
    const r = liste.find((x) => x.from === `/standorte/koeln/koeln-arcaden/botox/${s}`);
    assert.deepEqual([r?.to, r?.code], ["/standorte/koeln/koeln-arcaden/botox", 301]);
  }
});

test("Kacheln umgehen die Umleitung", () => {
  assert.equal(koelnHauptseitePfad("/standorte/koeln/koeln-arcaden/botox/lachfalten"), "/standorte/koeln/koeln-arcaden/botox");
  assert.equal(koelnHauptseitePfad("/standorte/berlin/gesundbrunnencenter/botox/lachfalten"), "/standorte/berlin/gesundbrunnencenter/botox/lachfalten");
});
