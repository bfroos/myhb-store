import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FUNNEL_FRAGEN,
  KUNDENBERATER_FRAGEN,
  rolleAus,
  MEHRFACH_TRENNER,
  antwortGueltig,
  kurzbewerbungFuerApp,
  pruefeKurzbewerbung,
  fehlerKurzbewerbung,
  ersteOffeneFrage,
  stadtAusSlug,
  trackingAusQuery,
} from "./recruitingFunnel.ts";

const alleAntworten = Object.fromEntries(
  FUNNEL_FRAGEN.map((f) => [f.id, f.optionen[0]!]),
);

test("stadtAusSlug kennt Köln und lehnt Unbekanntes ab", () => {
  assert.equal(stadtAusSlug("koeln")?.name, "Köln");
  assert.equal(stadtAusSlug("KOELN")?.name, "Köln");
  assert.equal(stadtAusSlug("berlin"), null);
  assert.equal(stadtAusSlug(undefined), null);
});

test("Saarbrücken und München: Ärzte-Funnel als neuer Standort, kein Kundenberater-Funnel", () => {
  const s = stadtAusSlug("saarbruecken");
  assert.equal(s?.name, "Saarbrücken");
  assert.equal(s?.neu, true);
  assert.equal(stadtAusSlug("muenchen")?.neu, true);
  assert.equal(stadtAusSlug("koeln")?.neu, undefined);
  assert.equal(stadtAusSlug("saarbruecken", "kundenberater"), null);
});

test("trackingAusQuery nimmt nur bekannte Parameter", () => {
  const t = trackingAusQuery({
    utm_campaign: "recruiting-koeln",
    fbclid: ["abc", "def"],
    email: "x@y.de",
    utm_source: "",
  });
  assert.deepEqual(t, { utm_campaign: "recruiting-koeln", fbclid: "abc" });
});

test("kurzbewerbungFuerApp setzt Stadt, Quelle und Kampagne", () => {
  const body = kurzbewerbungFuerApp({
    vorname: " Anna ",
    nachname: "Muster",
    email: "Anna@Example.DE",
    telefon: "0221 123456",
    stadt: stadtAusSlug("koeln")!,
    antworten: { ...alleAntworten, fremd: "x" },
    tracking: { utm_campaign: "recruiting-koeln" },
  });
  assert.equal(body.vorname, "Anna");
  assert.equal(body.email, "anna@example.de");
  assert.equal(body.standort, "Köln");
  assert.equal(body.quelle, "funnel");
  assert.equal(body.herkunft.formular, "funnel-koeln");
  assert.equal(body.herkunft.utm_campaign, "recruiting-koeln");
  assert.equal(body.antworten.length, FUNNEL_FRAGEN.length);
  assert.equal(body.nachricht, null);
});

test("ohne Approbation steht ein Hinweis in der Nachricht", () => {
  const body = kurzbewerbungFuerApp({
    vorname: "A", nachname: "B", email: "a@b.de", telefon: "0221 1",
    stadt: stadtAusSlug("aachen")!,
    antworten: { ...alleAntworten, approbation: "Nein, noch nicht" },
    tracking: {},
  });
  assert.match(body.nachricht ?? "", /keine Approbation/);
});

test("pruefeKurzbewerbung verlangt Fragen, Kontakt und Einwilligung", () => {
  const gut = {
    vorname: "A", nachname: "B", email: "a@b.de", telefon: "0221 123456",
    antworten: alleAntworten, datenschutz: true,
  };
  assert.equal(pruefeKurzbewerbung(gut), null);
  assert.match(pruefeKurzbewerbung({ ...gut, antworten: {} })!, /Fragen/);
  assert.match(pruefeKurzbewerbung({ ...gut, email: "kaputt" })!, /E-Mail/);
  assert.match(pruefeKurzbewerbung({ ...gut, telefon: "12" })!, /Telefon/);
  assert.match(pruefeKurzbewerbung({ ...gut, datenschutz: false })!, /Datenschutz/);
});

test("Mehrfachauswahl bei den Zielen", () => {
  const ziele = FUNNEL_FRAGEN.find((f) => f.id === "ziele")!;
  const zwei = [ziele.optionen[0], ziele.optionen[5]].join(MEHRFACH_TRENNER);
  assert.equal(antwortGueltig(ziele, zwei), true);
  assert.equal(antwortGueltig(ziele, `${ziele.optionen[0]}${MEHRFACH_TRENNER}erfunden`), false);
  assert.equal(antwortGueltig(ziele, ""), false);
  const body = kurzbewerbungFuerApp({
    vorname: "A", nachname: "B", email: "a@b.de", telefon: "0221 1", wohnort: "Bonn",
    stadt: stadtAusSlug("koeln")!,
    antworten: { ...alleAntworten, ziele: zwei },
    tracking: {},
  });
  assert.equal(body.wohnort, "Bonn");
  assert.equal(body.antworten.find((a) => a.frage === ziele.frage)?.antwort, zwei);
});

test("Kundenberater-Funnel: eigene Städte, Fragen und Stelle", () => {
  assert.equal(stadtAusSlug("berlin", "kundenberater")?.name, "Berlin");
  assert.equal(stadtAusSlug("berlin"), null);
  assert.equal(rolleAus("kundenberater"), "kundenberater");
  assert.equal(rolleAus("irgendwas"), "arzt");
  const antworten = Object.fromEntries(
    KUNDENBERATER_FRAGEN.map((f) => [f.id, f.optionen[1]!]),
  );
  const gut = {
    vorname: "A", nachname: "B", email: "a@b.de", telefon: "0221 123456",
    antworten, datenschutz: true,
  };
  assert.equal(pruefeKurzbewerbung(gut, "kundenberater"), null);
  // Arzt-Pruefung verlangt Ziele und Approbation, die hier fehlen.
  assert.match(pruefeKurzbewerbung(gut)!, /Fragen/);
  const body = kurzbewerbungFuerApp({
    ...gut,
    stadt: stadtAusSlug("leipzig", "kundenberater")!,
    tracking: { utm_campaign: "kb-leipzig" },
    rolle: "kundenberater",
  });
  assert.equal(body.stelle, "Kundenberater (m/w/d)");
  assert.equal(body.standort, "Leipzig");
  assert.equal(body.ausbildungsstand, null);
  assert.equal(body.nachricht, null);
  assert.equal(body.herkunft.formular, "funnel-kundenberater-leipzig");
  assert.equal(body.antworten.length, KUNDENBERATER_FRAGEN.length);
});

test("Arzt bleibt Standard", () => {
  const body = kurzbewerbungFuerApp({
    vorname: "A", nachname: "B", email: "a@b.de", telefon: "0221 1",
    stadt: stadtAusSlug("koeln")!, antworten: alleAntworten, tracking: {},
  });
  assert.equal(body.stelle, "Arzt (m/w/d)");
  assert.equal(body.herkunft.formular, "funnel-koeln");
});

test("fehlerKurzbewerbung meldet alle Felder auf einmal", () => {
  const leer = {
    vorname: "", nachname: " ", email: "kaputt", telefon: "12",
    antworten: {}, datenschutz: false,
  };
  assert.deepEqual(
    Object.keys(fehlerKurzbewerbung(leer)).sort(),
    ["antworten", "datenschutz", "email", "nachname", "telefon", "vorname"],
  );
  assert.deepEqual(
    fehlerKurzbewerbung({
      vorname: "A", nachname: "B", email: "a@b.de", telefon: "0221 123456",
      antworten: alleAntworten, datenschutz: true,
    }),
    {},
  );
});

test("ersteOffeneFrage findet die Lücke", () => {
  assert.equal(ersteOffeneFrage({}), 0);
  assert.equal(ersteOffeneFrage(alleAntworten), -1);
  const { erfahrung: _weg, ...ohne } = alleAntworten as Record<string, string>;
  assert.equal(ersteOffeneFrage(ohne), FUNNEL_FRAGEN.findIndex((f) => f.id === "erfahrung"));
});
