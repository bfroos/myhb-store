/**
 * Neukundenpreis mit 25 € Startguthaben (go.*). Laeuft mit `npm run test:unit`.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  NEUKUNDEN_OFFER,
  offerValue,
  buildNewCustomerOffer,
  isZoneOfferPath,
  newCustomerFootnote,
  newCustomerPriceCent,
  newCustomerPriceLabel,
} from "./newCustomerOffer.ts";

test("Regel: Preis minus 25 €, nie unter 99,99 € (Benjamin 16.12.2026)", () => {
  const cases: [number, number][] = [
    [14999, 12499],
    [19999, 17499],
    [29999, 27499],
    [12499, 9999],
    [11999, 9999], // nur 20 € Abzug, sonst waere es 94,99 €
    [10999, 9999],
  ];
  for (const [regular, expected] of cases) assert.equal(newCustomerPriceCent(regular), expected, `${regular}`);
});

test("bis 99,99 € wird nichts abgezogen", () => {
  for (const cent of [9999, 7999, 4999, 0, null, undefined]) assert.equal(newCustomerPriceCent(cent), null, `${cent}`);
  assert.equal(buildNewCustomerOffer({ pathKey: "muskelrelaxans/browlift", priceCent: 9999 }), null);
});

test("kein Preis faellt unter 99,99 €", () => {
  for (let cent = 5000; cent <= 60000; cent += 100) {
    const nk = newCustomerPriceCent(cent);
    if (nk !== null) assert.ok(nk >= 9999 && nk < cent && cent - nk <= 2500, `${cent}`);
  }
});

test("Schoenheits-OPs ohne Guthaben", () => {
  assert.equal(buildNewCustomerOffer({ pathKey: "schoenheitsoperationen/fettabsaugung", priceCent: 129900, isStartingPrice: true }), null);
});

test("Angebot mit regulaerem Preis und Fussnote", () => {
  const offer = buildNewCustomerOffer({ pathKey: "hyaluron/lippen-aufspritzen", priceCent: 14999, isStartingPrice: true })!;
  assert.equal(offer.priceCent, 12499);
  assert.equal(offer.heroLine, "Neukunden ab 124,99 €*");
  assert.equal(offer.regular, "regulär ab 149,99 €");
  assert.match(offer.pageFootnote, /25\u00a0€ Startguthaben für Neukunden .*60 Tage gültig.*regulär ab 149,99 €\.$/);
  assert.equal(buildNewCustomerOffer({ pathKey: "x", priceCent: 22999, isStartingPrice: false })!.heroLine, "Neukunden 204,99 €*");
});

test("Muskelrelaxans: Preis fuer 1 Zone, kein Preis je Zone", () => {
  const offer = buildNewCustomerOffer({ pathKey: "muskelrelaxans/stirnfalte", priceCent: 14999, isStartingPrice: true })!;
  assert.equal(offer.heroLine, "Neukunden ab 124,99 €*");
  assert.doesNotMatch(Object.values(offer).join(" "), /Zone|%|botox|botulinum/i);
});

test("Zonenseiten fuer die Preisaktion", () => {
  assert.equal(isZoneOfferPath("muskelrelaxans/stirnfalte"), true);
  for (const p of ["masseter", "masseter-rabatt", "zaehneknirschen-bruxismus-rabatt", "hyperhidrose-starkes-schwitzen", "migraenebehandlung"]) {
    assert.equal(isZoneOfferPath(`muskelrelaxans/${p}`), false, p);
  }
});

test("Preis-Etikett", () => {
  assert.equal(newCustomerPriceLabel(14999, "ab"), "ab 124,99 €*");
  assert.equal(newCustomerPriceLabel(9999, "ab"), null);
  assert.match(newCustomerFootnote(), /^\*inkl\. 25/);
});

test("offerValue zieht 25 € ab, nie unter 99,99 €", () => {
  assert.equal(offerValue(149.99, NEUKUNDEN_OFFER), 124.99);
  assert.equal(offerValue(299, NEUKUNDEN_OFFER), 274);
  assert.equal(offerValue(109.99, NEUKUNDEN_OFFER), 99.99);
  assert.equal(offerValue(79.99, NEUKUNDEN_OFFER), 79.99);
});

test("offerValue laesst den Wert ohne Angebot stehen und erfindet keinen", () => {
  assert.equal(offerValue(149.99, undefined), 149.99);
  assert.equal(offerValue(149.99, "anderes"), 149.99);
  assert.equal(offerValue(undefined, NEUKUNDEN_OFFER), undefined);
});
