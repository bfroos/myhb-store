import { test } from "node:test";
import assert from "node:assert/strict";
import { fotoUrl, kollegenLinks, standortAerzteLinks } from "./standortAerzte.ts";

const arzt = (vorname: string, slug: string | null, orte: string[], extra: Record<string, unknown> = {}) => ({
  academicTitle: "Dr.",
  firstName: vorname,
  lastName: "Muster",
  employeeType: "doctor",
  isActive: true,
  hideFromPublic: false,
  slug,
  locations: orte.map((o) => ({ slug: o })),
  ...extra,
});

test("nur Ärzte dieses Standorts mit eigener Seite, alphabetisch", () => {
  const liste = [
    arzt("Zoe", "zoe", ["koeln-arcaden"]),
    arzt("Anna", "anna", ["koeln-arcaden", "leipzig"]),
    arzt("Ohne", null, ["koeln-arcaden"]),
    arzt("Fremd", "fremd", ["leipzig"]),
    arzt("Weg", "weg", ["koeln-arcaden"], { isActive: false }),
    arzt("Versteckt", "versteckt", ["koeln-arcaden"], { hideFromPublic: true }),
    { ...arzt("Berater", "berater", ["koeln-arcaden"]), employeeType: "consultant" },
  ];
  assert.deepEqual(standortAerzteLinks(liste, "koeln-arcaden"), [
    { name: "Dr. Anna Muster", slug: "anna", photo: null, initial: "M" },
    { name: "Dr. Zoe Muster", slug: "zoe", photo: null, initial: "M" },
  ]);
});

test("keine Obergrenze wie bei der go.-Vorlage (dort 3)", () => {
  const liste = ["a", "b", "c", "d", "e"].map((s) => arzt(s.toUpperCase(), s, ["x"]));
  assert.equal(standortAerzteLinks(liste, "x").length, 5);
});

test("ohne Standort oder Daten: leer", () => {
  assert.deepEqual(standortAerzteLinks(null, "x"), []);
  assert.deepEqual(standortAerzteLinks([arzt("A", "a", ["x"])], null), []);
});

test("doppelter Slug nur einmal", () => {
  assert.equal(standortAerzteLinks([arzt("A", "a", ["x"]), arzt("A", "a", ["x"])], "x").length, 1);
});

test("Foto: kleines Format bevorzugt, sonst Original, sonst null", () => {
  assert.equal(fotoUrl({ url: "/o.png", formats: { small: { url: "/s.png" } } }), "/s.png");
  assert.equal(fotoUrl({ url: "/o.png" }), "/o.png");
  assert.equal(fotoUrl(null), null);
});

test("Initiale aus dem Nachnamen, sonst Vorname („Arzt Masoud“ → M)", () => {
  const [d] = standortAerzteLinks([arzt("Arzt", "m", ["x"], { academicTitle: null, lastName: " Masoud" })], "x");
  assert.equal(d?.initial, "M");
  const [e] = standortAerzteLinks([arzt("Katharina", "k", ["x"], { academicTitle: "Ärztin", lastName: null })], "x");
  assert.equal(e?.initial, "K");
});

test("Kollegen: alle Ärzte der eigenen Standorte, ohne sich selbst, ohne Doppelte", () => {
  const liste = [
    arzt("Anna", "anna", ["koeln-arcaden", "leipzig"]),
    arzt("Ben", "ben", ["koeln-arcaden"]),
    arzt("Chef", "chef", ["koeln-arcaden", "leipzig", "berlin"]),
    arzt("Dora", "dora", ["leipzig"]),
    arzt("Fremd", "fremd", ["berlin"]),
    arzt("Weg", "weg", ["leipzig"], { isActive: false }),
    { ...arzt("Berater", "berater", ["koeln-arcaden"]), employeeType: "staff" },
  ];
  assert.deepEqual(
    kollegenLinks(liste, "anna").map((d) => d.slug),
    ["ben", "chef", "dora"],
  );
  assert.deepEqual(kollegenLinks(liste, "fremd").map((d) => d.slug), ["chef"]);
});

test("Kollegen: unbekannter oder leerer Slug gibt nichts", () => {
  const liste = [arzt("Anna", "anna", ["koeln-arcaden"])];
  assert.deepEqual(kollegenLinks(liste, "gibtsnicht"), []);
  assert.deepEqual(kollegenLinks(liste, ""), []);
  assert.deepEqual(kollegenLinks(null, "anna"), []);
});
