import { test } from "node:test";
import assert from "node:assert/strict";
import { applyHeadlineFixes } from "./headlineFixes.ts";
import { hyaluronAktion, wendeHyaluronAktionAn } from "./wwwHyaluronAktion.ts";
import { wendeZonenAktionAn, zeigtZonenHinweis, zonenpreisText } from "./wwwBotoxAktion.ts";
import { aktionsHinweis, hinweisArt } from "./wwwAktionHinweis.ts";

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
  for (const art of ["hyaluron", "zone", "beide"] as const) for (const sprache of ["de", "en", "tr", "fr", "nl", "ar"]) {
    const h = JSON.stringify(aktionsHinweis(def, art, sprache));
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

test("Andere Sprachen: Schreibweise und Trennzeichen bleiben", () => {
  const t = (s: string) => n(zonenpreisText(s, 9999));
  for (const [alt, neu] of [
    ["from €149.99", "from €99.99"],
    ["starts at €149. ", "starts at €99.99. "],
    ["vanaf € 149,99", "vanaf € 99,99"],
    ["vanaf €149 💉", "vanaf €99,99 💉"],
    ["à partir de 149€ 💉", "à partir de 99,99€ 💉"],
    ["149,99 €’dan başlayan", "99,99 €’dan başlayan"],
    ["ابتداءً من 149.99 يورو", "ابتداءً من 99.99 يورو"],
    ["2-Zone Botox® €199.99", "2-Zone Botox® €199.99"],
    ["€1,149.99", "€1,149.99"],
  ]) assert.equal(t(alt!), neu);
  assert.ok(zeigtZonenHinweis("botox/frown-line", "lw7djspe8ayoe24d0fnsdjm2"));
  assert.equal(zeigtZonenHinweis("botox/masseter", "kay0y1cwxrvc3skl8tnyccq1"), false);
});

test("Andere Sprachen: Hyaluron 0,5 und 1 ml, andere Behandlungen nicht", () => {
  const seite = (documentId: string, text: string) => ({ data: { pathKey: "hyaluron/x", hero: { headlineSuffix: text }, treatment: { documentId, priceInEuroCent: 19999 } } });
  const h = (id: string, text: string) => wendeHyaluronAktionAn(seite(id, text), 9999).data;
  const lippen = "r4mk72bny1lqzmsriab8nd8o";
  assert.equal(h(lippen, "from €199.99").hero.headlineSuffix, "from €99.99");
  assert.equal(h(lippen, "from €199.99").treatment.priceInEuroCent, 9999);
  assert.equal(h(lippen, "ابتداءً من 199.99 يورو").hero.headlineSuffix, "ابتداءً من 99.99 يورو");
  assert.equal(h("sjvws5g0eh4lavr3aqrln0vv", "from €199.99").hero.headlineSuffix, "from €199.99");
});

test("Preistabelle der Kostenseiten: Zeile ueber den Link erkennen", () => {
  const zeile = (pfad: string, preis: string) => ({
    icon: null, heading: null,
    content: [{ children: [{ url: `https://www.myhealthandbeauty.com/behandlungen/${pfad}` }] }, { children: [{ text: preis }] }],
  });
  const alle = { items: [
    zeile("botox/lipflip", "from €149.99"), zeile("botox/browlift", "from €199.99"), zeile("botox/migraenebehandlung", "from €149.99"),
    zeile("hyaluron/jawline", "ab 199,99 €"), zeile("hyaluron/plisseefalten", "ab 149,99 €"),
  ] };
  const r = wendeZonenAktionAn(wendeHyaluronAktionAn(alle, 9999), 9999).items.map((i) => n((i.content[1]!.children[0] as { text: string }).text));
  assert.deepEqual(r, ["from €99.99", "from €199.99", "from €149.99", "ab 99,99 €", "ab 149,99 €"]);
});
