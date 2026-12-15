import { test } from "node:test";
import assert from "node:assert/strict";
import { pruefeSoftwareEingabe, teileName } from "./softwareAnfrage.ts";

const gut = {
  name: "Mia Muster", praxis: "Praxis Muster", email: "mia@praxis-muster.de", telefon: "0221 123456",
  stadt: "Köln", nutzer: "2–3", interesse: ["Pro", "KI-Telefon", "Pro", "Quatsch"], wunsch: "Demo-Termin",
  wunschzeit: "Di vormittags", nachricht: "Hallo", datenschutz: true,
  herkunft: { seite: "/software", utm_source: "meta", fremd: "x" },
};

test("gültige Anfrage geht mit weg = software an die Function", () => {
  const p = pruefeSoftwareEingabe(gut);
  assert.ok(p.ok);
  if (!p.ok) return;
  assert.equal(p.bot, false);
  assert.equal(p.anfrage.weg, "software");
  assert.equal(p.anfrage.vorname, "Mia");
  assert.equal(p.anfrage.nachname, "Muster");
  assert.deepEqual(p.anfrage.interesse, ["Pro", "KI-Telefon"]);
  assert.equal(p.anfrage.wunschzeit, "Di vormittags");
  assert.deepEqual(p.anfrage.herkunft, { seite: "/software", utm_source: "meta" });
});

test("Pflichtfelder und Einwilligung", () => {
  assert.equal(pruefeSoftwareEingabe({ ...gut, praxis: " " }).ok, false);
  assert.equal(pruefeSoftwareEingabe({ ...gut, email: "kaputt" }).ok, false);
  assert.equal(pruefeSoftwareEingabe({ ...gut, telefon: "12" }).ok, false);
  assert.equal(pruefeSoftwareEingabe({ ...gut, datenschutz: false }).ok, false);
});

test("Wunschzeit nur beim Demo-Termin, Honeypot erkennt Bots", () => {
  const r = pruefeSoftwareEingabe({ ...gut, wunsch: "Rückruf" });
  assert.ok(r.ok && r.anfrage.wunschzeit === "");
  const b = pruefeSoftwareEingabe({ ...gut, website: "spam.de" });
  assert.ok(b.ok && b.bot);
});

test("Name wird in Vor- und Nachname geteilt", () => {
  assert.deepEqual(teileName("Dr. Anna Maria Beispiel"), { vorname: "Dr. Anna Maria", nachname: "Beispiel" });
  assert.deepEqual(teileName("Anna"), { vorname: "Anna", nachname: "–" });
});

// Demo-Termin (myhb-app/myhb-os#3708)
import { demoIcs, demoSlotsNachTag, demoTagKurz, demoTerminText } from "./softwareAnfrage.ts";

test("demo_termin geht nur bei Demo-Termin und gültigem Zeitpunkt mit", () => {
  const basis = { name: "Lena Graf", praxis: "P", email: "l@p.de", telefon: "0301234567", stadt: "Berlin", datenschutz: true };
  const a = pruefeSoftwareEingabe({ ...basis, wunsch: "Demo-Termin", demo_termin: "2026-12-15T09:30:00.000Z" });
  assert.ok(a.ok && a.anfrage.demo_termin === "2026-12-15T09:30:00.000Z");
  const b = pruefeSoftwareEingabe({ ...basis, wunsch: "Rückruf", demo_termin: "2026-12-15T09:30:00.000Z" });
  assert.ok(b.ok && b.anfrage.demo_termin === "");
  const c = pruefeSoftwareEingabe({ ...basis, wunsch: "Demo-Termin", demo_termin: "morgen" });
  assert.ok(c.ok && c.anfrage.demo_termin === "");
});

test("Demo-Zeiten: Tage, Text, Kalenderdatei", () => {
  const slots = [
    { start: "2026-12-14T09:00:00.000Z", datum: "2026-12-14", uhrzeit: "10:00" },
    { start: "2026-12-14T09:30:00.000Z", datum: "2026-12-14", uhrzeit: "10:30" },
    { start: "2026-12-15T13:00:00.000Z", datum: "2026-12-15", uhrzeit: "14:00" },
  ];
  const tage = demoSlotsNachTag(slots);
  assert.deepEqual(tage.map((t) => [t.datum, t.slots.length]), [["2026-12-14", 2], ["2026-12-15", 1]]);
  assert.equal(demoTagKurz("2026-12-14"), "Mo, 14.12.");
  assert.equal(demoTerminText(slots[2]!), "Dienstag, 15.12.2026, 14:00 Uhr");
  const ics = demoIcs(slots[0]!);
  assert.match(ics, /DTSTART:20261214T090000Z/);
  assert.match(ics, /DTEND:20261214T093000Z/);
  assert.doesNotMatch(ics, /MYHB/);
});
