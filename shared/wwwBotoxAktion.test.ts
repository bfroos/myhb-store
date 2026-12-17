import { test } from "node:test";
import assert from "node:assert/strict";
import { applyHeadlineFixes } from "./headlineFixes.ts";
import { hyaluronAktion } from "./wwwHyaluronAktion.ts";
import { hinweisArt, wendeZonenAktionAn, zeigtZonenHinweis, zonenHinweis, zonenpreisText } from "./wwwBotoxAktion.ts";

const n = (s: string) => s.replace(/ /g, " ");

test("Seiten: 1-Zonen-Behandlungen ja, Festpreise und Pakete nein", () => {
  for (const k of ["botox", "botox/zornesfalte", "/botox/lipflip/"]) assert.ok(zeigtZonenHinweis(k), k);
  for (const k of ["botox/masseter", "botox/migraenebehandlung", "botox/3-zonen-botox-preise", "botox/full-face-botox", "hyaluron", "", null])
    assert.equal(zeigtZonenHinweis(k), false, String(k));
});

test("Texte: nur der 1-Zonen-Preis", () => {
  const t = (s: string, name = false) => n(zonenpreisText(s, 9999, name));
  assert.equal(t("Die Behandlung kostet ab 149,99 €."), "Die Behandlung kostet ab 99,99 €.");
  assert.equal(t(" 149 €"), " 99,99 €");
  assert.equal(t("149,99"), "99,99");
  assert.equal(t("from €149.99"), "from €99.99");
  assert.equal(t("1-Zone 149,99 € 2-Zonen 199,99 €"), "1-Zone 99,99 € 2-Zonen 199,99 €");
  assert.equal(t("Die Botox-Behandlung beginnt ab 149,99 €.", true), "Die Botox-Behandlung beginnt ab 99,99 €.");
  for (const s of ["Plisséfalten mit Hyaluron ab 149,99 €", "Migräne mit Botox behandeln ab 149,99 €", "Relax Infusion 149,99 €", "Masseter Botox 349,99 €", "1.149 €", "ab 1149,99 €"])
    assert.equal(t(s), s);
  assert.equal(t("ab 149,99 €", true), "ab 149,99 €", "ohne Behandlungsnamen nicht");
});

test("Strapi-Antwort: Behandlung, Kacheln und Varianten getrennt", () => {
  const kachel = (pathKey: string, documentId: string) => ({ pathKey, hero: { headlineSuffix: "ab 149,99 €" }, treatment: { documentId, priceInEuroCent: 14999 } });
  const ein = { data: { pathKey: "botox/masseter", treatment: {
    documentId: "kay0y1cwxrvc3skl8tnyccq1", priceInEuroCent: 34999, cheapestPriceInEuroCent: 14999,
    products: [{ variants: [{ slug: "1-zone", priceInEuroCent: 14999 }, { slug: "2-zonen", priceInEuroCent: 19999 }] }],
  }, relatedTreatments: { treatmentPages: [
    kachel("botox/lachfalten", "nhijs5sw295r9s1m6zn3v9iq"),
    kachel("botox/migraenebehandlung", "u1sbc6asyamcfbo4mopikxf2"),
    kachel("hyaluron/plisseefalten", "ljqtn89zoi5s9np6keawz119"),
  ] } } };
  const d: any = wendeZonenAktionAn(ein, 9999).data;
  assert.equal(d.treatment.priceInEuroCent, 34999);
  assert.deepEqual(d.treatment.products[0].variants.map((v: any) => v.priceInEuroCent), [9999, 19999]);
  assert.deepEqual(d.relatedTreatments.treatmentPages.map((p: any) => [p.treatment.priceInEuroCent, p.hero.headlineSuffix]), [
    [9999, "ab 99,99 €"], [14999, "ab 149,99 €"], [14999, "ab 149,99 €"],
  ]);
  assert.equal(ein.data.relatedTreatments.treatmentPages[0]!.treatment.priceInEuroCent, 14999, "Original bleibt");
});

test("Produktseite: Variante, Beschreibung und ab-Preis passen zusammen", () => {
  const seite = (slug: string, priceInEuroCent: number) => ({
    cheapestVariantPrice: 14999,
    product: { variants: [{ slug, priceInEuroCent, description: [{ text: "149,99 €" }] }] },
  });
  const b = wendeZonenAktionAn(seite("1-zone", 14999), 9999);
  assert.deepEqual([b.cheapestVariantPrice, b.product.variants[0]!.priceInEuroCent, n(b.product.variants[0]!.description[0]!.text)], [9999, 9999, "99,99 €"]);
  const teosyal = seite("1-0-ml", 14999);
  assert.deepEqual(wendeZonenAktionAn(teosyal, 9999), teosyal);
});

test("Ratgeber: eigener Artikel auch ohne Namen im Satz, andere nicht", () => {
  const a = { data: { components: [{ text: "ab 149,99 €" }] } };
  const t = (slug: string) => wendeZonenAktionAn(a, 9999, `/blog-articles/by-slug/${slug}`).data.components[0]!.text;
  assert.equal(t("gummy-smile-behandeln"), "ab 99,99 €");
  assert.equal(t("plisseefalten-hyaluron"), "ab 149,99 €");
});

test("Hinweiskarte: Laufzeit, kein Markenname, keine Gegenueberstellung", () => {
  const def = hyaluronAktion(null, null, new Date("2026-12-17T12:00:00Z"))!;
  for (const art of ["zone", "beide"] as const) for (const en of [false, true]) {
    const h = JSON.stringify(zonenHinweis(def, art, en));
    assert.match(h, /31\.12\.2026/);
    assert.match(h, /99,99 €/);
    assert.doesNotMatch(h, /statt|gratis|kostenlos|%|botox/i);
  }
  assert.deepEqual([hinweisArt(true, true), hinweisArt(false, true), hinweisArt(true, false), hinweisArt(false, false)], ["beide", "zone", "hyaluron", null]);
});

test("Ueberschriften-Korrektur greift auch mit Aktionspreis", () => {
  const fixes = { "Botox Köln – ab 149,99 €": "Botox in Köln – ab 149,99 €" };
  assert.equal(applyHeadlineFixes("Botox Köln – ab 99,99 €", fixes), "Botox in Köln – ab 99,99 €");
  assert.equal(applyHeadlineFixes("Botox Köln – ab 149,99 €", fixes), "Botox in Köln – ab 149,99 €");
  assert.equal(applyHeadlineFixes("Botox Berlin – ab 99,99 €", fixes), "Botox Berlin – ab 99,99 €");
});
