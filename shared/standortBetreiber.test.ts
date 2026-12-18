// E32 store#409: Partner-Praxis auf der Standortseite (Hinweis, Impressum, Schema.org).
import { test } from "node:test";
import assert from "node:assert/strict";
import { alsStandortBetreiber, impressumPfad, impressumZeilen, mitPartnerSchema, partnerHinweis } from "./standortBetreiber.ts";

const roh = {
  standort: "Testpraxis (Demo) Teststadt", standort_slug: "testpraxis-demo", praxis: "Testpraxis (Demo)", rechtsform: "Einzelpraxis",
  praxisinhaber: "Dr. med. Test Ärztin (Demo)", berufsbezeichnung: "Arzt/Ärztin (verliehen in der Bundesrepublik Deutschland)",
  strasse: "Teststraße 1", plz: "00000", ort: "Teststadt", telefon: "+49 000 0000000", email: "testpraxis-demo@example.invalid",
  ust_id: null, aerztekammer: "Ärztekammer Teststadt (Platzhalter)", ist_demo: true, iban: "DARF NIE DURCH",
};

test("Antwort der App wird geprüft; null und Unsinn ergeben null", () => {
  assert.equal(alsStandortBetreiber(null), null);
  assert.equal(alsStandortBetreiber({ praxis: "X" }), null);
  assert.equal(alsStandortBetreiber({ praxis: "X", standort_slug: "../böse" }), null);
  const b = alsStandortBetreiber(roh)!;
  assert.equal(b.praxis, "Testpraxis (Demo)");
  assert.equal((b as unknown as Record<string, unknown>).iban, undefined);
  assert.equal(b.ist_demo, true);
});

test("Hinweis und Impressum", () => {
  const b = alsStandortBetreiber(roh)!;
  assert.equal(partnerHinweis(b, "MY HEALTH & BEAUTY"), "Testpraxis (Demo), Partner von MY HEALTH & BEAUTY");
  assert.equal(impressumPfad(b.standort_slug), "/impressum/praxis/testpraxis-demo");
  const z = Object.fromEntries(impressumZeilen(b));
  assert.equal(z["Praxis"], "Testpraxis (Demo), Einzelpraxis");
  assert.equal(z["Praxisinhaber"], "Dr. med. Test Ärztin (Demo)");
  assert.equal(z["Anschrift"], "Teststraße 1, 00000 Teststadt");
  assert.equal(z["Zuständige Kammer"], "Ärztekammer Teststadt (Platzhalter)");
  assert.equal(z["Umsatzsteuer-ID"], undefined, "leere Angaben fehlen");
});

test("Schema.org: Praxis als Anbieter, MYHB als parentOrganization; ohne Partner unverändert", () => {
  const schema = { "@type": ["LocalBusiness", "MedicalClinic"], name: "MY HEALTH & BEAUTY Teststadt" };
  assert.equal(mitPartnerSchema(schema, null, "MY HEALTH & BEAUTY", "https://x.de"), schema);
  const s = mitPartnerSchema(schema, alsStandortBetreiber(roh), "MY HEALTH & BEAUTY", "https://x.de")!;
  assert.equal(s.name, "Testpraxis (Demo)");
  assert.deepEqual(s.parentOrganization, { "@type": "Organization", name: "MY HEALTH & BEAUTY", url: "https://x.de" });
  assert.deepEqual(s.founder, { "@type": "Person", name: "Dr. med. Test Ärztin (Demo)" });
});
