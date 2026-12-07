import { test } from "node:test";
import assert from "node:assert/strict";
import { blogKlinikBehandlung, blogTreatmentPathKey, klinikSeiteFuerBehandlung, shortDescription } from "./blogTreatment.ts";

test("Zuordnung Artikel -> Behandlung", () => {
  assert.equal(blogTreatmentPathKey("zornesfalte-entfernen-kosten", "botox"), "botox/zornesfalte");
  assert.equal(blogTreatmentPathKey("lip-flip-oder-hyaluron-welche-behandlung-passt-besser-zu-ihren-lippen", "hyaluron"), "botox/lipflip");
  assert.equal(blogTreatmentPathKey("lippen-aufspritzen-erfahrungen", "hyaluron"), "hyaluron/lippen-aufspritzen");
  assert.equal(blogTreatmentPathKey("mesotherapie-oder-profhilo", "skinbooster"), "skinbooster/profhilo");
  assert.equal(blogTreatmentPathKey("was-hilft-gegen-falten", "botox"), "botox");
  assert.equal(blogTreatmentPathKey("haartransplantation-im-ausland-worauf-mussen-patienten-achten", "haare"), null);
  assert.equal(blogTreatmentPathKey("bruststraffung-kosten", "schoenheitsoperationen"), null);
  assert.equal(blogTreatmentPathKey("geglucktes-opening-in-berlin", "my"), null);
  assert.equal(blogTreatmentPathKey("traenensaecke-entfernen-ohne-op", "hyaluron"), "skinbooster/lumi-eyes-polynukleotide");
  assert.equal(blogTreatmentPathKey("augenringe-ursachen-behandlung", "hyaluron"), "skinbooster/lumi-eyes-polynukleotide");
  assert.equal(blogTreatmentPathKey("falten-unter-den-augen", "botox"), "skinbooster/lumi-eyes-polynukleotide");
  assert.equal(blogTreatmentPathKey("gummy-smile-behandeln", "botox"), "botox/gummy-smile");
});

test("Kurze Meta-Description am Wortende", () => {
  const long = "Jeder kennt diesen Moment: Du schaust morgens in den Spiegel und wirkst müde, angestrengt oder sogar verärgert, obwohl du dich eigentlich gut fühlst. Schuld ist oft die Zornesfalte.";
  const d = shortDescription(long);
  assert.ok(d.length <= 156, String(d.length));
  assert.match(d, / …$/);
});

test("OP-Artikel fuehren zur Klinik-Anfrage statt zur Buchung", () => {
  assert.equal(blogKlinikBehandlung("haartransplantation-in-deutschland-vs-turkei-kosten-qualitat-und-patienten-erfahrungen", "haare"), "Haartransplantation");
  assert.equal(blogKlinikBehandlung("die-turkei-als-mekka-der-haartransplantation-warum-reisen-so-viele-deutsche-dorthin", "haare"), "Haartransplantation");
  assert.equal(blogKlinikBehandlung("bruststraffung-kosten", "schoenheitsoperationen"), "Brust-OP");
  assert.equal(blogKlinikBehandlung("schonheitsoperationen-im-ausland-schnappchen-oder-risiko", "schoenheitsoperationen"), "");
  // Spritzen-Themen bleiben Buchung am Standort
  assert.equal(blogKlinikBehandlung("was-hilft-gegen-haarausfall", "haare"), null);
  assert.equal(blogKlinikBehandlung("augenlider-straffen-ohne-op", "botox"), null);
  assert.equal(blogKlinikBehandlung("liquid-facelift", "hyaluron"), null);
  assert.equal(blogKlinikBehandlung("Fettwegspritze-oder-Fettabsaugung", "fettwegspritze"), null);
  assert.equal(klinikSeiteFuerBehandlung("Haartransplantation"), "/behandlungen/schoenheitsoperationen/haartransplantation");
  assert.equal(klinikSeiteFuerBehandlung(""), "/behandlungen/schoenheitsoperationen");
});
