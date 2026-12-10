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
