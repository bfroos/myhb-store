import { test } from "node:test";
import assert from "node:assert/strict";
import { erkenneDokumentTyp, erstelleDrossel, pruefeLebenslauf } from "./formGuard.ts";

const bytes = (...teile: (string | number[])[]) =>
  Buffer.concat(teile.map((t) => (typeof t === "string" ? Buffer.from(t, "latin1") : Buffer.from(t))));

const PDF = bytes("%PDF-1.7\n", "rest");
const DOCX = bytes([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00], "word/document.xml");
const DOC = bytes([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0]);

test("Drossel: erlaubt max Aufrufe im Fenster, danach gedrosselt", () => {
  const d = erstelleDrossel({ fensterMs: 1000, max: 3 });
  assert.equal(d.gedrosselt("ip", 0), false);
  assert.equal(d.gedrosselt("ip", 10), false);
  assert.equal(d.gedrosselt("ip", 20), false);
  assert.equal(d.gedrosselt("ip", 30), true);
  // anderer Schluessel unabhaengig
  assert.equal(d.gedrosselt("andere", 30), false);
});

test("Drossel: nach Ablauf des Fensters wieder frei", () => {
  const d = erstelleDrossel({ fensterMs: 1000, max: 1 });
  assert.equal(d.gedrosselt("ip", 0), false);
  assert.equal(d.gedrosselt("ip", 500), true);
  assert.equal(d.gedrosselt("ip", 1600), false);
});

test("Drossel: Speicher bleibt begrenzt", () => {
  const d = erstelleDrossel({ fensterMs: 1000, max: 1, maxSchluessel: 100 });
  for (let i = 0; i < 1000; i++) d.gedrosselt(`ip-${i}`, i);
  assert.ok(d.groesse() <= 100, `groesse ${d.groesse()}`);
  // abgelaufene Eintraege werden zuerst entfernt, aktive bleiben gezaehlt
  const e = erstelleDrossel({ fensterMs: 10_000, max: 1, maxSchluessel: 3 });
  e.gedrosselt("a", 0);
  e.gedrosselt("b", 0);
  e.gedrosselt("c", 0);
  e.gedrosselt("d", 20_000); // a-c abgelaufen -> aufgeraeumt
  assert.equal(e.groesse(), 1);
  assert.equal(e.gedrosselt("d", 20_001), true);
});

test("Magic Bytes: PDF, DOCX, DOC werden erkannt", () => {
  assert.equal(erkenneDokumentTyp(PDF), "pdf");
  assert.equal(erkenneDokumentTyp(DOCX), "docx");
  assert.equal(erkenneDokumentTyp(DOC), "doc");
  // %PDF- etwas weiter hinten (innerhalb 1024 Bytes) wie bei Acrobat toleriert
  assert.equal(erkenneDokumentTyp(bytes("\n\n  ", "%PDF-1.4")), "pdf");
  assert.equal(erkenneDokumentTyp(bytes("x".repeat(1100), "%PDF-1.4")), null);
});

test("Magic Bytes: andere Inhalte werden nicht erkannt", () => {
  assert.equal(erkenneDokumentTyp(bytes("<html><script>")), null);
  assert.equal(erkenneDokumentTyp(bytes("MZ\x90\x00")), null);
  assert.equal(erkenneDokumentTyp(bytes([0x89, 0x50, 0x4e, 0x47])), null); // PNG
  assert.equal(erkenneDokumentTyp(bytes("%PD")), null);
  assert.equal(erkenneDokumentTyp(new Uint8Array()), null);
});

test("Lebenslauf: gueltige Dateien", () => {
  assert.deepEqual(pruefeLebenslauf({ data: PDF, filename: "CV.PDF", type: "application/pdf" }), { ok: true, typ: "pdf" });
  assert.equal(pruefeLebenslauf({ data: DOCX, filename: "cv.docx", type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }).ok, true);
  assert.equal(pruefeLebenslauf({ data: DOC, filename: "cv.doc", type: "application/msword" }).ok, true);
  // ohne MIME-Typ ok, wenn der Inhalt passt
  assert.equal(pruefeLebenslauf({ data: PDF, filename: "cv.pdf" }).ok, true);
  assert.equal(pruefeLebenslauf({ data: DOCX, filename: "cv.docx", type: "" }).ok, true);
  assert.equal(pruefeLebenslauf({ data: PDF, filename: "cv.pdf", type: "application/octet-stream" }).ok, true);
  // umbenanntes Word (.doc, ist DOCX) bleibt erlaubt
  assert.equal(pruefeLebenslauf({ data: DOCX, filename: "cv.doc", type: "application/msword" }).ok, true);
});

test("Lebenslauf: ohne MIME-Typ und mit falschem Inhalt abgelehnt", () => {
  assert.equal(pruefeLebenslauf({ data: bytes("<html>"), filename: "cv.pdf" }).ok, false);
  assert.equal(pruefeLebenslauf({ data: bytes("<html>"), filename: "cv.docx", type: "" }).ok, false);
});

test("Lebenslauf: falsche Endung, falscher MIME-Typ, Inhalt passt nicht zur Endung", () => {
  assert.equal(pruefeLebenslauf({ data: PDF, filename: "cv.html", type: "application/pdf" }).ok, false);
  assert.equal(pruefeLebenslauf({ data: PDF, filename: "cv", type: "application/pdf" }).ok, false);
  assert.equal(pruefeLebenslauf({ data: PDF, filename: "cv.pdf", type: "text/html" }).ok, false);
  assert.equal(pruefeLebenslauf({ data: DOCX, filename: "cv.pdf", type: "application/pdf" }).ok, false);
  assert.equal(pruefeLebenslauf({ data: PDF, filename: "cv.docx" }).ok, false);
});
