/**
 * Praxissoftware (E34): Preise nur aus der zentralen Datei, Wortwahl,
 * Ehrlichkeit, Strukturdaten, Freigabe-Schalter.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import preise from "./praxissoftwarePreise.json" with { type: "json" };
import {
  PREIS,
  SW_SEITEN,
  STECKBRIEF,
  euro,
  findeSwSeite,
  monatspreis,
  swLlmsZeilen,
  swPfad,
  swRobots,
  swSchema,
  swSeiteFuerRatgeber,
} from "./praxissoftware.ts";
import { RATGEBER } from "./partnerRatgeber.ts";

const alles = JSON.stringify(SW_SEITEN) + JSON.stringify(STECKBRIEF);

test("Rechner: Nutzer mal Stufe, Mindestbetrag je Praxis, Module je Praxis", () => {
  assert.equal(monatspreis("basis", 1).summe, preise.mindestbetrag_praxis_cent);
  assert.equal(monatspreis("basis", 1).mindestGreift, true);
  assert.equal(monatspreis("pro", 3).summe, 3 * preise.stufen.pro.nutzer_monat_cent);
  assert.equal(monatspreis("pro", 3).mindestGreift, false);
  assert.equal(
    monatspreis("pro", 5, ["ki_telefon", "ki_telefon", "whatsapp"]).summe,
    5 * preise.stufen.pro.nutzer_monat_cent + preise.module.ki_telefon.praxis_monat_cent + preise.module.whatsapp.praxis_monat_cent,
  );
  assert.equal(monatspreis("basis", 0).summe, preise.mindestbetrag_praxis_cent);
  assert.equal(monatspreis("basis", NaN).summe, preise.mindestbetrag_praxis_cent);
  assert.equal(euro(4900), "49\u00a0€");
  assert.equal(euro(26700), "267\u00a0€");
  assert.equal(euro(4950), "49,50\u00a0€");
});

test("Preise stehen nirgends von Hand: jeder Euro-Betrag der Texte kommt aus der Preisdatei oder ist ein belegter Wettbewerberpreis", () => {
  const unsere = new Set<string>([
    PREIS.basis, PREIS.pro, PREIS.mindest, PREIS.kiTelefon, PREIS.whatsapp, PREIS.chatbot,
    ...[1, 2, 3, 5, 10].flatMap((n) => [euro(monatspreis("basis", n).summe), euro(monatspreis("pro", n).summe), euro(n * preise.stufen.basis.nutzer_monat_cent)]),
    euro(monatspreis("pro", 5, ["ki_telefon"]).summe),
  ]);
  // Nur auf Vergleich und Doctolib-Seite, mit Quelle (docs/saas-keywords.md Abschnitt 4).
  const wettbewerb = new Set(["19 €", "39 €", "59 €", "79 €", "99 €", "119 €", "149 €", "199 €", "299 €", "349 €", "399 €", "499 €", "999 €", "2.900 €"].map((b) => b.replace(" ", "\u00a0")));
  const quelle = readFileSync(new URL("./praxissoftware.ts", import.meta.url), "utf8");
  // Im Quelltext darf kein eigener Preis als Zahl stehen (sonst wurde er getippt statt abgeleitet).
  const textTeil = quelle.split("// ---------------------------------------------------------------- Seiten")[1]!.split("const QUELLEN_WETTBEWERB")[0]!;
  for (const m of textTeil.matchAll(/\d[\d.,]*\s?€/g)) {
    assert.fail(`Getippter Preis im Seitentext: ${m[0]}`);
  }
  for (const s of SW_SEITEN) {
    const t = JSON.stringify(s);
    for (const m of t.matchAll(/\d[\d.]*(?:,\d\d)?[ \u00a0]€/g)) {
      const b = m[0].replace(" ", "\u00a0");
      const ok = unsere.has(b) || (["vergleich", "doctolib-alternative"].includes(s.slug) && wettbewerb.has(b));
      assert.ok(ok, `${s.slug || "start"}: Betrag ${m[0]} kommt nicht aus der Preisdatei`);
    }
  }
});

test("Steckbrief enthält die nackten Fakten", () => {
  const t = STECKBRIEF.join(" ");
  assert.match(t, new RegExp(`Basis ${PREIS.basis}, Pro ${PREIS.pro} je Nutzer und Monat, netto`));
  assert.match(t, new RegExp(`Mindestbetrag: ${PREIS.mindest} je Praxis`));
  assert.match(t, /Keine Einrichtungsgebühr/);
  assert.match(t, /Frankfurt am Main/);
  assert.match(t, /Nicht für Kassenpraxen/);
});

test("Hauptseite und FAQ nennen Schönheitsmedizin, Schönheitsklinik, plastische Chirurgie, Dermatologie", () => {
  const start = findeSwSeite("")!;
  const seite = JSON.stringify(start);
  const faq = JSON.stringify(start.fragen);
  for (const w of [/Schönheitsmedizin/, /Schönheitsklinik/, /plastische[n]? Chirurgie/, /Dermatologie/]) {
    assert.match(seite, w);
    assert.match(faq, w);
  }
});

test("Wortwahl: kein Franchise, kein Botox, nicht gegendert, MYHB-Schreibweise", () => {
  assert.doesNotMatch(alles, /[Ff]ranchise/);
  assert.doesNotMatch(alles, /Botox/);
  assert.doesNotMatch(alles, /Kundin|Ärztin|Beraterin|Patientin|\*innen|:innen|Innen\b/);
  assert.doesNotMatch(alles, /MYH&B/);
  assert.doesNotMatch(alles, /garantiert|heilt|schmerzfrei|risikofrei/i);
});

test("Ehrlich: Kasse, Datenimport, Anzahlung, DATEV und KI-Chat werden nicht als fertig beworben", () => {
  const start = findeSwSeite("")!;
  const status = Object.fromEntries((start.ehrlich ?? []).map((e) => [e.punkt, e.status]));
  assert.equal(status["Kasse mit TSE"], "noch nicht");
  assert.equal(status["Datenimport aus der alten Software"], "noch nicht");
  assert.equal(status["Anzahlung bei Online-Buchung"], "noch nicht");
  assert.equal(status["DATEV-Export der Umsätze"], "noch nicht");
  assert.match(JSON.stringify(findeSwSeite("kasse-goae-abrechnung")), /TSE.*in Arbeit/);
  assert.match(JSON.stringify(findeSwSeite("preise")), /KI-Chat für deine Website.*kommt noch/);
  assert.equal(preise.module.chatbot.status, "geplant");
  // Unser eigener Serverstandort (Irland) wird nicht als Frankfurt verkauft: Frankfurt nur fuer "jede Praxis".
  for (const m of alles.matchAll(/[^.]*Frankfurt[^.]*\./g)) {
    assert.match(m[0], /Praxis|deine|Datenbank/, m[0]);
  }
});

test("KI-Telefon nur mit Hinweis, dass Anrufer mit einer KI sprechen", () => {
  const s = JSON.stringify(findeSwSeite("ki-telefonassistent"));
  assert.match(s, /dass (sie|er) mit einer KI spr/);
  assert.match(s, /nur zusammen mit der MYHB Praxissoftware, nicht einzeln/);
  // Benjamin 10.12.2026: monatlich kuendbar, Jahresabo 20 % guenstiger
  assert.match(STECKBRIEF.join(" "), /monatlich kündbar, im Jahresabo 20 % günstiger/);
  for (const seite of SW_SEITEN.filter((x) => x.slug !== "vergleich")) assert.doesNotMatch(JSON.stringify(seite), /12 Monate/, seite.slug);
  assert.match(s, /keine medizinische Beratung|Berät die KI auch medizinisch/i);
});

test("Seiten: Pfade, Titel- und Beschreibungslängen, FAQ", () => {
  const slugs = SW_SEITEN.map((s) => s.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  assert.equal(swPfad(""), "/praxissoftware-aesthetische-medizin");
  assert.equal(swPfad("preise"), "/praxissoftware-aesthetische-medizin/preise");
  for (const s of SW_SEITEN) {
    assert.match(s.slug, /^[a-z0-9-]*$/);
    assert.ok(s.seoTitel.length <= 60, `${s.slug}: Titel ${s.seoTitel.length}`);
    assert.ok(s.beschreibung.length >= 120 && s.beschreibung.length <= 160, `${s.slug}: Beschreibung ${s.beschreibung.length}`);
    assert.ok(s.fragen.length >= 4, s.slug);
  }
  for (const slug of ["preise", "vergleich", "doctolib-alternative", "ki-telefonassistent", "kasse-goae-abrechnung", "chargendokumentation", "fotodokumentation", "einwilligung-fragebogen", "online-terminbuchung"]) {
    assert.ok(findeSwSeite(slug), slug);
  }
});

test("Querverweise: jeder genannte Ratgeber existiert", () => {
  for (const s of SW_SEITEN) {
    if (s.ratgeber) assert.ok(RATGEBER.find((r) => r.slug === s.ratgeber), s.ratgeber);
  }
  assert.equal(swSeiteFuerRatgeber("praxissoftware-privatpraxis")?.slug, "");
  assert.equal(swSeiteFuerRatgeber("ki-telefonassistent-arztpraxis")?.slug, "ki-telefonassistent");
});

test("Strukturdaten: SoftwareApplication mit Offers aus der Preisdatei, FAQ wie auf der Seite", () => {
  const seite = findeSwSeite("preise")!;
  const [software, faq] = swSchema(seite, "https://www.x.com") as any[];
  assert.equal(software["@type"], "SoftwareApplication");
  const offers = software.offers.offers;
  const basis = offers.find((o: any) => o.name === "Basis");
  const pro = offers.find((o: any) => o.name === "Pro");
  assert.equal(basis.price, (preise.stufen.basis.nutzer_monat_cent / 100).toFixed(2));
  assert.equal(pro.price, (preise.stufen.pro.nutzer_monat_cent / 100).toFixed(2));
  assert.equal(basis.priceSpecification.valueAddedTaxIncluded, false);
  assert.equal(basis.priceSpecification.unitText, "Nutzer und Monat");
  assert.equal(software.offers.lowPrice, basis.price);
  assert.equal(faq["@type"], "FAQPage");
  assert.equal(faq.mainEntity.length, seite.fragen.length);
  assert.equal(faq.mainEntity[0].acceptedAnswer.text, seite.fragen[0]!.antwort);
});

test("Freigabe-Schalter: vorher noindex und nicht in llms.txt, danach drin", () => {
  if (!preise.freigegeben) {
    assert.equal(swRobots(false), "noindex, nofollow");
    assert.deepEqual(swLlmsZeilen("https://www.x.com"), []);
  } else {
    assert.equal(swRobots(false), null);
  }
  assert.equal(swRobots(true), "noindex, nofollow");
  const zeilen = swLlmsZeilen("https://www.x.com", true);
  assert.equal(zeilen.length, SW_SEITEN.length);
  assert.match(zeilen[0]!, /\(https:\/\/www\.x\.com\/praxissoftware-aesthetische-medizin\)/);
  assert.match(zeilen.join("\n"), new RegExp(`Basis ${PREIS.basis}`));
  assert.doesNotMatch(zeilen.join("\n"), /Botox/);
});
