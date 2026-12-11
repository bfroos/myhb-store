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
  nutzerpreis,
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
    monatspreis("pro", 5, ["whatsapp", "whatsapp"]).summe,
    5 * preise.stufen.pro.nutzer_monat_cent + preise.module.whatsapp.praxis_monat_cent,
  );
  // Jahresabo ist der Standard, monatlich kuendbar kostet mehr
  assert.equal(monatspreis("pro", 3, [], "monat").summe, 3 * preise.stufen.pro.nutzer_monat_cent_monatlich);
  assert.equal(nutzerpreis("basis", "monat"), preise.stufen.basis.nutzer_monat_cent_monatlich);
  assert.ok(preise.stufen.basis.nutzer_monat_cent_monatlich > preise.stufen.basis.nutzer_monat_cent);
  assert.ok(preise.stufen.pro.nutzer_monat_cent_monatlich > preise.stufen.pro.nutzer_monat_cent);
  // KI-Telefon ohne Grundbetrag (prueft Benjamin noch): zaehlt 0, kein Betrag erfunden
  assert.equal(monatspreis("pro", 5, ["ki_telefon"]).summe, monatspreis("pro", 5).summe);
  assert.equal(monatspreis("basis", 0).summe, preise.mindestbetrag_praxis_cent);
  assert.equal(monatspreis("basis", NaN).summe, preise.mindestbetrag_praxis_cent);
  assert.equal(euro(4900), "49\u00a0€");
  assert.equal(euro(26700), "267\u00a0€");
  assert.equal(euro(4950), "49,50\u00a0€");
});

test("Preise stehen nirgends von Hand: jeder Euro-Betrag der Texte kommt aus der Preisdatei oder ist ein belegter Wettbewerberpreis", () => {
  const unsere = new Set<string>([
    PREIS.basis, PREIS.pro, PREIS.basisMonatlich, PREIS.proMonatlich, PREIS.mindest, PREIS.whatsapp, PREIS.chatbot, PREIS.homepage, PREIS.homepageEinrichtung,
    ...[1, 2, 3, 5, 10].flatMap((n) => (["jahr", "monat"] as const).flatMap((abo) => [
      euro(monatspreis("basis", n, [], abo).summe), euro(monatspreis("pro", n, [], abo).summe),
      euro(monatspreis("pro", n, ["whatsapp"], abo).summe), euro(n * nutzerpreis("basis", abo)),
    ])),
  ]);
  // Nur auf Vergleich und Doctolib-Seite, mit Quelle (docs/saas-keywords.md Abschnitt 4).
  const wettbewerb = new Set(["79 €", "99 €", "119 €", "199 €", "299 €", "349 €", "399 €", "499 €", "999 €", "2.900 €"].map((b) => b.replace(" ", "\u00a0")));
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
  assert.match(t, new RegExp(`Basis ${PREIS.basis}, Pro ${PREIS.pro} im Jahresabo; monatlich kündbar Basis ${PREIS.basisMonatlich}, Pro ${PREIS.proMonatlich}`));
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

test("Ehrlich: Bargeld-Kasse und KI-Chat werden nicht als fertig beworben", () => {
  const start = findeSwSeite("")!;
  const status = Object.fromEntries((start.ehrlich ?? []).map((e) => [e.punkt, e.status]));
  // #3698: Kasse mit Karte ist fertig, Bargeld in der App noch nicht.
  assert.equal(status["Kasse (Kartenzahlung)"], "ja");
  // Datenimport seit 10.12.2026 fertig (myhb-app/myhb-os#2455).
  assert.equal(status["Datenimport aus der alten Software"], "ja");
  assert.equal(status["Anzahlung bei Online-Buchung"], "ja"); // seit myhb-os #3699
  assert.equal(status["DATEV-Export der Umsätze"], "ja"); // seit myhb-os #3700
  // Bargeld steht bei der Kasse als "in Arbeit", nie als fertig (docs/praxissoftware-auftritt.md).
  const kasse = JSON.stringify(findeSwSeite("kasse-goae-abrechnung"));
  assert.match(kasse, /Bargeld mit TSE ist in Arbeit/);
  for (const m of alles.matchAll(/[^."]*Bargeld[^."]*/g)) assert.match(m[0], /in Arbeit/, m[0]);
  assert.match(JSON.stringify(findeSwSeite("preise")), /KI-Chat für deine Website.*in Arbeit/);
  // Keine Schwaeche-Abschnitte als eigene Ueberschrift
  for (const s of SW_SEITEN) for (const ab of s.abschnitte) assert.doesNotMatch(ab.titel, /Was (noch )?(kommt|fehlt)|Was es nicht gibt|nicht haben|haben wir nicht/, `${s.slug}: ${ab.titel}`);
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
  // 10.12.2026 (myhb-os#3714): KI-Telefon-Grundbetrag prueft Benjamin noch, also nirgends ein Betrag
  assert.equal(preise.module.ki_telefon.praxis_monat_cent, null);
  assert.match(STECKBRIEF.join(" "), /KI-Telefon als Zusatz, nur zusammen mit der Software/);
  for (const seite of SW_SEITEN) {
    for (const m of JSON.stringify(seite).matchAll(/"[^"]*"/g)) {
      for (const satz of m[0].split(/(?<=[.;:])\s/)) {
        if (/KI-Telefon/.test(satz)) assert.doesNotMatch(satz, /\d\s?€/, satz);
      }
    }
  }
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
  const basis = offers.find((o: any) => o.name === "Basis im Jahresabo");
  const pro = offers.find((o: any) => o.name === "Pro im Jahresabo");
  const proMonat = offers.find((o: any) => o.name === "Pro, monatlich kündbar");
  assert.equal(proMonat.price, (preise.stufen.pro.nutzer_monat_cent_monatlich / 100).toFixed(2));
  assert.equal(software.offers.highPrice, proMonat.price);
  assert.ok(!offers.some((o: any) => /KI-Telefon/.test(o.name)), "KI-Telefon ohne Betrag im Schema");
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

test("Vergleich nur mit Ästhetik-Anbietern (NuvaFace, AesthOS, Pabau), nicht Patientify oder Treatflow", () => {
  const s = JSON.stringify(findeSwSeite("vergleich")) + JSON.stringify(SW_SEITEN);
  for (const n of ["NuvaFace", "AesthOS", "Pabau"]) assert.match(JSON.stringify(findeSwSeite("vergleich")), new RegExp(n));
  assert.doesNotMatch(s, /Patientify|Treatflow|CloudMedico/);
});

test("Praxis-Website (#3730): live, 99 € im Monat, 2.490 € Einrichtung nur für dieses Modul", () => {
  assert.equal(preise.module.homepage.status, "live");
  assert.equal(PREIS.homepage, euro(9900));
  assert.equal(PREIS.homepageEinrichtung, euro(249000));
  assert.equal(monatspreis("pro", 2, ["homepage"]).einrichtung, 249000);
  assert.equal(monatspreis("pro", 2, ["whatsapp"]).einrichtung, 0);
  assert.equal(monatspreis("pro", 2, ["homepage"]).module, 9900);
  assert.match(JSON.stringify(findeSwSeite("preise")), /Praxis-Website mit SEO und Google-Unternehmensprofil/);
  assert.match(STECKBRIEF.join(" "), /Praxis-Website.*Einrichtung/);
  // "Keine Einrichtungsgebühr" nur noch für die Software, nicht pauschal
  assert.doesNotMatch(STECKBRIEF.join(" "), /Keine Einrichtungsgebühr\.(?! für)/);
});
