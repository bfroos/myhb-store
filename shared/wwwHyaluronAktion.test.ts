import { test } from "node:test";
import assert from "node:assert/strict";
import { SEO_CITY_LIPPEN, SEO_HUB_LIPPEN } from "./seoPilotLippen.ts";
import {
  aktionspreisDeep,
  aktionspreisText,
  hyaluronAktion,
  hyaluronAktionFuerStrapiPfad,
  wendeHyaluronAktionAn,
} from "./wwwHyaluronAktion.ts";
import { aktionsHinweis } from "./wwwAktionHinweis.ts";

const DEZ = new Date("2026-12-17T12:00:00Z");
const n = (s: string) => s.replace(/ /g, " ");

test("Laufzeit: Dezember, Januar, danach nicht mehr", () => {
  assert.equal(hyaluronAktion("duesseldorf", "duesseldorf-arcaden", DEZ)?.bis, "2026-12-31");
  assert.equal(hyaluronAktion("muenchen", "douglas-flagship", DEZ)?.bis, "2026-12-31");
  assert.equal(hyaluronAktion(null, null, DEZ)?.bis, "2026-12-31");
  assert.equal(hyaluronAktion(null, null, new Date("2027-01-01T08:00:00Z"))?.bis, "2027-12-31");
  assert.equal(hyaluronAktion(null, null, new Date("2028-01-02T08:00:00Z")), null);
  assert.equal(hyaluronAktion("koeln", "mediapark", DEZ), null);
});

test("Strapi-Pfade: Standort, bundesweit, Ratgeber", () => {
  assert.ok(hyaluronAktionFuerStrapiPfad("/treatment-pages/berlin/gesundbrunnencenter/hyaluron/jawline", DEZ));
  assert.equal(hyaluronAktionFuerStrapiPfad("/treatment-pages/koeln/mediapark/hyaluron/jawline", DEZ), null);
  assert.ok(hyaluronAktionFuerStrapiPfad("/treatment-pages/by-path/hyaluron/jawline", DEZ));
  assert.ok(hyaluronAktionFuerStrapiPfad("/prices-page/with-product-categories", DEZ));
  assert.ok(hyaluronAktionFuerStrapiPfad("/blog-articles/by-slug/x", DEZ));
  assert.equal(hyaluronAktionFuerStrapiPfad("/landing-pages/by-slug/x", DEZ), null);
  // Kacheln auf Aerzte- und Produktseiten wie auf der Behandlungsseite
  assert.ok(hyaluronAktionFuerStrapiPfad("/employees/by-slug/x", DEZ));
  assert.ok(hyaluronAktionFuerStrapiPfad("/product-pages/botox", DEZ));
});

test("Texte: Hyaluron ja, andere Behandlungen nein", () => {
  assert.equal(n(aktionspreisText("Die Behandlung kostet ab 199,99 €.", 9999)), "Die Behandlung kostet ab 99,99 €.");
  assert.equal(n(aktionspreisText("0,5 ml kosten 149,99 €, 1 ml 199,99 € – überall", 9999)), "0,5 oder 1 ml kosten 99,99 € – überall");
  assert.match(n(aktionspreisText("Kosten ab 199,99 €, ärztlich durchgeführt, mit Hylase auflösbar.", 9999)), /ab 99,99 €/);
  for (const t of ["Mit Hylase, ab 199,99 €", "Lip Flip ab 149,99 €", "Hylase kostet 199,99 €.", "Teosyal® Pure Kiss 0,5 ml 199,99 €", "Botox ab 149,99 €", "ab 349,99 €", "Full Face 849,99 €"])
    assert.equal(aktionspreisText(t, 9999), t);
});

test("Strapi-Antwort: eigene Behandlung und Kacheln getrennt", () => {
  const ein = {
    data: {
      seo: { metaTitle: "Jawline ab 199,99 €" },
      treatmentPage: {
        treatment: {
          documentId: "gfnn8t59qumnt2qe2imym9fp", priceInEuroCent: 19999, cheapestPriceInEuroCent: 14999,
          products: [{ variants: [{ slug: "1-0-ml", priceInEuroCent: 19999 }, { slug: "0-5-ml", priceInEuroCent: 14999 }, { slug: "1-2-ml", priceInEuroCent: 34999 }, { slug: "1-0-ml", priceInEuroCent: 29999 }] }],
        },
        relatedTreatments: { treatmentPages: [
          { hero: { subline: "ab 149,99 €" }, treatment: { documentId: "r4mk72bny1lqzmsriab8nd8o", priceInEuroCent: 14999 } },
          { hero: { subline: "ab 149,99 €" }, treatment: { documentId: "lipflip", priceInEuroCent: 14999 } },
        ] },
      },
    },
  };
  const aus: any = wendeHyaluronAktionAn(ein, 9999);
  assert.equal(n(aus.data.seo.metaTitle), "Jawline ab 99,99 €");
  const t = aus.data.treatmentPage;
  assert.equal(t.treatment.priceInEuroCent, 9999);
  assert.deepEqual(t.treatment.products[0].variants.map((v: any) => v.priceInEuroCent), [9999, 9999, 34999, 29999]);
  assert.equal(t.relatedTreatments.treatmentPages[0].treatment.priceInEuroCent, 9999);
  assert.equal(n(t.relatedTreatments.treatmentPages[0].hero.subline), "ab 99,99 €");
  assert.equal(t.relatedTreatments.treatmentPages[1].treatment.priceInEuroCent, 14999);
  assert.equal(t.relatedTreatments.treatmentPages[1].hero.subline, "ab 149,99 €");
  assert.equal(ein.data.treatmentPage.treatment.priceInEuroCent, 19999, "Original bleibt");
});

test("Preisliste: nur ALIAXIN, Hylase bleibt", () => {
  const p = (name: string) => ({ name, variants: [{ slug: "1-0-ml", priceInEuroCent: 19999 }] });
  const aus: any = wendeHyaluronAktionAn({ data: [p("Aliaxin® LV"), p("Hylase")] }, 9999);
  assert.deepEqual(aus.data.map((x: any) => x.variants[0].priceInEuroCent), [9999, 19999]);
});

test("Pilot-Texte: kein Listenpreis bleibt, kein 'statt'", () => {
  for (const s of [SEO_HUB_LIPPEN, ...Object.values(SEO_CITY_LIPPEN)]) {
    const t = JSON.stringify(aktionspreisDeep(s, 9999));
    assert.doesNotMatch(t, /149,99|199,99/);
    assert.match(t, /99,99/);
  }
  const h = aktionsHinweis(hyaluronAktion(null, null, DEZ)!, "hyaluron");
  assert.match(h.text, /31\.12\.2026/);
  assert.doesNotMatch(JSON.stringify(h), /statt|gratis|kostenlos|%/);
});

test("Kategorieseite Hyaluron: ab-Preis und Fliesstext, andere Kacheln nicht", () => {
  const aus: any = wendeHyaluronAktionAn({ data: {
    seo: { metaDescription: "Hyaluron-Unterspritzung ab 149,99 €: mehr" },
    treatmentPage: {
      pathKey: "hyaluron",
      treatment: { documentId: "kategorie", priceInEuroCent: 14999 },
      treatmentDetails: { price: "Ab 149,99 €" },
      relatedTreatments: { treatmentPages: [{ pathKey: "hyaluron/hylase", hero: { subline: "ab 199,99 €" }, treatment: { documentId: "hylase", priceInEuroCent: 19999 } }] },
    },
  } }, 9999);
  const t = aus.data.treatmentPage;
  assert.equal(t.treatment.priceInEuroCent, 9999);
  assert.equal(n(t.treatmentDetails.price), "Ab 99,99 €");
  assert.match(n(aus.data.seo.metaDescription), /ab 99,99 €/);
  assert.equal(t.relatedTreatments.treatmentPages[0].treatment.priceInEuroCent, 19999);
  assert.equal(t.relatedTreatments.treatmentPages[0].hero.subline, "ab 199,99 €");
});

test("Ratgeber: Fliesstext und Titel", () => {
  const aus: any = wendeHyaluronAktionAn({ data: { seo: { metaTitle: "Jawline Vorher Nachher ab 149,99€" }, components: [
    { text: "0,5 ml Hyaluron ab 149,99 €" }, { text: "1 ml Hyaluron ab 199,99 €" }, { text: "Botox ab 149,99 €" },
  ] } }, 9999);
  assert.match(n(aus.data.seo.metaTitle), /ab 99,99 €/);
  assert.deepEqual(aus.data.components.map((c: any) => n(c.text)), ["0,5 ml Hyaluron ab 99,99 €", "1 ml Hyaluron ab 99,99 €", "Botox ab 149,99 €"]);
});
