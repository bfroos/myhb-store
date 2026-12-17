import { test } from "node:test";
import assert from "node:assert/strict";
import {
  GO_PREIS_AKTIONEN,
  goPreisAktionArt,
  goPreisAktionFuer,
  goPreisAktionKarten,
  goPreisAktionPreisAntwort,
  goPreisAktionTexte,
} from "./goPreisAktion.ts";
import { adsV2PriceCards } from "./adsTemplateV2.ts";

const DEZ = new Date("2026-12-10T10:00:00Z");
const koelnLippen = { citySlug: "koeln", locationSlug: "koeln-arcaden", pathKey: "hyaluron/lippen-aufspritzen" };
const aachenStirn = { citySlug: "aachen", locationSlug: "aquis-plaza", pathKey: "muskelrelaxans/stirnfalte", priceCent: 14999 };

test("Zeitraum: Start je Standort, ab 01.01.2027 weiter als Aktion", () => {
  // Gruppe 1 ab 03.12.
  assert.equal(goPreisAktionFuer({ ...koelnLippen, jetzt: new Date("2026-12-02T23:30:00Z") })?.art, "hyaluron"); // 03.12. 00:30 Berlin
  assert.equal(goPreisAktionFuer({ ...koelnLippen, jetzt: new Date("2026-12-02T23:00:00Z") })?.art, "hyaluron"); // 23:00 UTC = 03.12. 00:00 Berlin
  assert.equal(goPreisAktionFuer({ ...koelnLippen, jetzt: new Date("2026-12-02T22:59:00Z") }), null); // 02.12. 23:59 Berlin
  // Gruppe 2 ab 07.12.
  const kl = { citySlug: "kaiserslautern", locationSlug: "k-in-lautern", pathKey: "hyaluron/lippen-aufspritzen" };
  assert.equal(goPreisAktionFuer({ ...kl, jetzt: new Date("2026-12-05T10:00:00Z") }), null);
  assert.equal(goPreisAktionFuer({ ...kl, jetzt: new Date("2026-12-07T08:00:00Z") })?.art, "hyaluron");
  // Ende: 31.12. 23:30 Berlin noch, 01.01. 00:30 Berlin die Aktion 2027
  assert.equal(goPreisAktionFuer({ ...koelnLippen, jetzt: new Date("2026-12-31T22:30:00Z") })?.art, "hyaluron");
  assert.equal(goPreisAktionFuer({ ...koelnLippen, jetzt: new Date("2026-12-31T23:30:00Z") })?.id, "aktion-2027");
  assert.equal(goPreisAktionFuer({ ...koelnLippen, jetzt: new Date("2027-01-05T10:00:00Z") })?.chip, "Aktion");
  assert.equal(goPreisAktionFuer({ ...koelnLippen, jetzt: new Date("2028-01-01T10:00:00Z") }), null);
  assert.deepEqual(Object.keys(GO_PREIS_AKTIONEN[1]!.standorte), Object.keys(GO_PREIS_AKTIONEN[0]!.standorte));
});

test("Standort: nur die neun Aktions-Standorte, Slugs wie in der URL", () => {
  const alle = [
    "aachen/aquis-plaza",
    "berlin/gesundbrunnencenter",
    "duesseldorf/duesseldorf-arcaden",
    "duisburg/forum",
    "koeln/koeln-arcaden",
    "kaiserslautern/k-in-lautern",
    "leipzig/hoefe-am-bruehl",
    "moenchengladbach/minto",
    "recklinghausen/palais-vest",
  ];
  assert.deepEqual(Object.keys(GO_PREIS_AKTIONEN[0]!.standorte).sort(), [...alle].sort());
  for (const s of alle) {
    const [c, l] = s.split("/");
    assert.equal(goPreisAktionFuer({ citySlug: c, locationSlug: l, pathKey: "hyaluron/jawline", jetzt: DEZ })?.art, "hyaluron", s);
  }
  for (const [c, l] of [["koeln", "mediapark-klinik"], ["muenchen", "douglas-flagship"], ["oberhausen", "centro"], ["koblenz", "loehr-center"], [null, null]]) {
    assert.equal(goPreisAktionFuer({ citySlug: c, locationSlug: l, pathKey: "hyaluron/jawline", jetzt: DEZ }), null, `${c}/${l}`);
  }
  // Gross-/Kleinschreibung egal
  assert.equal(goPreisAktionFuer({ citySlug: "Koeln", locationSlug: "Koeln-Arcaden", pathKey: "hyaluron/jawline", jetzt: DEZ })?.art, "hyaluron");
});

test("Hyaluron nur Positivliste: Lippen ja, Dekolleté/Full Face/Hylase nein", () => {
  for (const k of ["lippen-aufspritzen", "lippenkorrektur", "jawline", "kinnkorrektur", "kinnaufbau", "wangenaufbau", "wangenaufbau-rabatt", "marionettenfalten", "nasolabialfalte", "nasolabialfalte-rabatt"]) {
    assert.equal(goPreisAktionArt(`hyaluron/${k}`), "hyaluron", k);
  }
  for (const k of ["dekolletee", "haende", "full-face-hyaluron", "augenringe-unterspritzen", "traenenrinne", "russian-lips", "plisseefalten"]) {
    assert.equal(goPreisAktionArt(`hyaluron/${k}`), null, k);
    assert.equal(goPreisAktionFuer({ ...koelnLippen, pathKey: `hyaluron/${k}`, jetzt: DEZ }), null, k);
  }
  assert.equal(goPreisAktionArt("hyaluron/hylase"), null);
  assert.equal(goPreisAktionArt("hyaluron/hylase-rabatt"), null);
  assert.equal(goPreisAktionFuer({ ...koelnLippen, pathKey: "hyaluron/hylase", jetzt: DEZ }), null);
});

test("Zone ja, nur mit 1-Zonen-Preis; Masseter, Bruxismus, Hyperhidrose, Migraene nein", () => {
  assert.equal(goPreisAktionArt("muskelrelaxans/stirnfalte", 14999), "zone");
  assert.equal(goPreisAktionArt("muskelrelaxans/zornesfalte"), "zone");
  assert.equal(goPreisAktionArt("muskelrelaxans/lachfalten-rabatt", 14999), "zone");
  assert.equal(goPreisAktionArt("muskelrelaxans", 14999), "zone");
  assert.equal(goPreisAktionFuer({ ...aachenStirn, jetzt: DEZ })?.art, "zone");
  // eigener Festpreis (z. B. Full Face) -> keine Zonenseite
  assert.equal(goPreisAktionArt("muskelrelaxans/full-face-muskelrelaxans", 44999), null);
  for (const k of ["masseter", "zaehneknirschen-bruxismus", "hyperhidrose-starkes-schwitzen", "migraenebehandlung"]) {
    assert.equal(goPreisAktionArt(`muskelrelaxans/${k}`, 14999), null, k);
    assert.equal(goPreisAktionFuer({ ...aachenStirn, pathKey: `muskelrelaxans/${k}`, jetzt: DEZ }), null, k);
  }
});

test("alle anderen Behandlungen: keine Aktion (Startguthaben)", () => {
  for (const k of ["skinbooster/profhilo", "fettwegspritze/doppelkinn", "infusionen/vitamin-c-infusion", "schoenheitsoperationen/lidstraffung", "", null]) {
    assert.equal(goPreisAktionFuer({ citySlug: "koeln", locationSlug: "koeln-arcaden", pathKey: k, priceCent: 14999, jetzt: DEZ }), null, String(k));
  }
});

test("Texte: Hero, Chip, Fussnote wie vorgegeben", () => {
  const h = goPreisAktionFuer({ ...koelnLippen, jetzt: DEZ })!;
  assert.equal(h.preisZeile, "ab 99,99 € je ml*");
  assert.equal(h.chip, "Dezember-Aktion");
  assert.match(h.fussnote, /^\*Aktionspreis für Behandlungen bis 31\.12\.2026 an diesem Standort, je 1 ml ALIAXIN/);
  assert.match(h.fussnote, /Nicht mit anderen Rabatten kombinierbar\./);
  assert.equal(h.mehrzonenKnopf, undefined);
  const z = goPreisAktionFuer({ ...aachenStirn, jetzt: DEZ })!;
  assert.equal(z.preisZeile, "1 Zone ab 99,99 €*");
  assert.match(z.fussnote, /je 1 Zone .*Nicht mit anderen Rabatten kombinierbar\. Ab 2 Zonen gilt der Mehrzonenpreis\./);
  assert.equal(z.mehrzonenKnopf, "Ab 2 Zonen: 25 € Startguthaben sichern");
});

test("Leitplanken: kein Streichpreis, kein kostenlos/gratis, kein Markenname, kein Prozent-Abschlag auf die Aktion", () => {
  for (const art of ["hyaluron", "zone"] as const) {
    const a = goPreisAktionTexte(GO_PREIS_AKTIONEN[0]!, art);
    const t = [a.chip, a.preisZeile, a.karte.label, a.karte.offer, a.karte.note, a.fussnote, goPreisAktionPreisAntwort(a)].join(" ");
    assert.doesNotMatch(t, /botox|botulinum|statt|regulär|kostenlos|gratis|-\s?\d+\s?%/i, art);
  }
});

test("Preiskarten: Hyaluron nur die Aktionskarte, Zonen 1 Zone Aktion + 2/3 Zonen mit Startguthaben", () => {
  const zonen = {
    priceInEuroCent: 14999,
    isStartingPrice: true,
    products: [{ variants: [
      { slug: "1-zone", priceInEuroCent: 14999 },
      { slug: "2-zonen", priceInEuroCent: 19999 },
      { slug: "3-zonen", priceInEuroCent: 29999 },
    ] }],
  };
  const z = goPreisAktionKarten(adsV2PriceCards("muskelrelaxans/stirnfalte", zonen), goPreisAktionFuer({ ...aachenStirn, jetzt: DEZ })!);
  assert.deepEqual(z.map((c) => [c.label, c.offer, c.regular]), [
    ["1 Zone", "ab 99,99 €*", ""],
    ["2 Zonen", "174,99 €*", "regulär 199,99 €"],
    ["3 Zonen", "274,99 €*", "regulär 299,99 €"],
  ]);
  const ml = {
    priceInEuroCent: 14999,
    isStartingPrice: true,
    products: [{ variants: [{ slug: "0-5-ml", priceInEuroCent: 14999 }, { slug: "1-ml", priceInEuroCent: 19999 }] }],
  };
  const h = goPreisAktionKarten(adsV2PriceCards("hyaluron/lippen-aufspritzen", ml), goPreisAktionFuer({ ...koelnLippen, jetzt: DEZ })!);
  assert.deepEqual(h.map((c) => [c.label, c.offer, c.regular]), [["je 1 ml ALIAXIN", "99,99 €*", ""]]);
});
