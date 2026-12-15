import { test } from "node:test";
import assert from "node:assert/strict";
import { sortRelatedArticles } from "./relatedArticles.ts";

const a = (slug: string) => ({ slug });
const botox = ["gummy-smile-behandeln", "wann-wirkt-botox", "zornesfalte-botox", "botox-nebenwirkungen"].map(a);

test("passender Artikel zuerst, dann allgemeine, dann andere Unterbehandlungen", () => {
  assert.deepEqual(
    sortRelatedArticles(botox, "botox/zornesfalte", "botox").map((x) => x.slug),
    ["zornesfalte-botox", "wann-wirkt-botox", "botox-nebenwirkungen", "gummy-smile-behandeln"],
  );
});

test("Kategorieseite: allgemeine Artikel vor Spezialthemen", () => {
  assert.deepEqual(
    sortRelatedArticles(botox, "botox", "botox").map((x) => x.slug),
    ["wann-wirkt-botox", "botox-nebenwirkungen", "gummy-smile-behandeln", "zornesfalte-botox"],
  );
});

test("Lippen: Lippen-Artikel vorn", () => {
  const hy = ["haengebaeckchen-ohne-op", "lippen-aufspritzen-schmerzen", "jawline-kinnaufbau-masseter-botox"].map(a);
  assert.equal(sortRelatedArticles(hy, "hyaluron/lippen-aufspritzen", "hyaluron")[0]?.slug, "lippen-aufspritzen-schmerzen");
});

test("leer bleibt leer", () => {
  assert.deepEqual(sortRelatedArticles(null, "botox"), []);
});
