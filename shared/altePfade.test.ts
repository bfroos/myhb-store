import { test } from "node:test";
import assert from "node:assert/strict";
import { altePfadeZiel } from "./altePfade.ts";

const faelle: [string, string | null][] = [
  ["/standorte/aachen/aquis-plaza/botox-rabatt", "/standorte/aachen/aquis-plaza/botox"],
  ["/standorte/aachen/aquis-plaza/botox-rabatt/masseter", "/standorte/aachen/aquis-plaza/botox/masseter"],
  ["/behandlungen/botox-rabatt/lipflip/", "/behandlungen/botox/lipflip"],
  ["/standorte/berlin/gesundbrunnencenter/lippen-aufspritzen-rabatt", "/standorte/berlin/gesundbrunnencenter/hyaluron/lippen-aufspritzen"],
  ["/behandlungen/hyaluron/lippen-aufspritzen-rabatt/lippen-aufspritzen-kosten", "/behandlungen/hyaluron/lippen-aufspritzen"],
  ["/standorte/duisburg/forum/hair-boost-infusion4", "/standorte/duisburg/forum/anti-haarausfall/hair-boost-infusion4"],
  ["/standorte/duisburg/forum/lemon-bottle-wangen", "/standorte/duisburg/forum/fettwegspritze/lemon-bottle-backen"],
  ["/standorte/moenchengladbach/minto/schoenheitsoperationen/facelift", "/standorte/koeln/mediapark-klinik/schoenheitsoperationen/facelift"],
  // echte Seiten bleiben stehen
  ["/standorte/koeln/mediapark-klinik/schoenheitsoperationen/facelift", null],
  ["/standorte/koeln/koeln-arcaden/botox/masseter", null],
  ["/standorte/duisburg/forum/anti-haarausfall/hair-boost-infusion4", null],
  ["/behandlungen/schoenheitsoperationen/facelift", null],
  ["/behandlungen/botox", null],
  ["/standorte/koeln/koeln-arcaden", null],
  ["/blog/botox-rabatt", null],
  ["/standorte/koeln/koeln-arcaden/constructor", null],
];

test("alte Adressmuster bekommen ein Ziel, echte Seiten nicht", () => {
  for (const [von, nach] of faelle) assert.equal(altePfadeZiel(von), nach, von);
});

test("Query bleibt erhalten", () => {
  assert.equal(altePfadeZiel("/behandlungen/botox-rabatt", "?utm_source=x"), "/behandlungen/botox?utm_source=x");
});
