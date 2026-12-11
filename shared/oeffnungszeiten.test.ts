import { test } from "node:test";
import assert from "node:assert/strict";
import {
  kommendeAusnahmen,
  naechsterOeffnungstag,
  wochentagVon,
  zeitenAm,
  type Oeffnungszeiten,
} from "./oeffnungszeiten.ts";

const offen = (date: string) => ({
  date,
  closedAllDay: false,
  intervals: [{ opens: "10:00", closes: "19:00" }],
});
const zu = (date: string) => ({ date, closedAllDay: true, intervals: [] });

// München Dezember 2026 plus Januar-Wochenplan (Mi zu).
const muenchen: Oeffnungszeiten = {
  week: [
    { day: "monday", closed: false, intervals: [{ opens: "10:30", closes: "19:00" }] },
    { day: "tuesday", closed: false, intervals: [{ opens: "10:30", closes: "19:00" }] },
    { day: "wednesday", closed: true, intervals: [] },
    { day: "thursday", closed: false, intervals: [{ opens: "10:30", closes: "19:00" }] },
    { day: "friday", closed: false, intervals: [{ opens: "10:30", closes: "19:00" }] },
    { day: "saturday", closed: false, intervals: [{ opens: "10:30", closes: "19:00" }] },
    { day: "sunday", closed: true, intervals: [] },
  ],
  exceptions: [
    offen("2026-12-15"),
    offen("2026-12-16"),
    zu("2026-12-17"),
    zu("2026-12-18"),
    offen("2026-12-19"),
    offen("2026-12-21"),
    zu("2026-12-25"),
  ],
};

test("Wochentag aus dem Datum", () => {
  assert.equal(wochentagVon("2026-12-15"), "tuesday");
  assert.equal(wochentagVon("2027-01-03"), "sunday");
});

test("Ausnahme schlägt Wochenplan", () => {
  assert.deepEqual(zeitenAm(muenchen, "2026-12-16"), { opens: "10:00", closes: "19:00" }); // Mi, sonst zu
  assert.equal(zeitenAm(muenchen, "2026-12-17"), null); // Do, sonst offen
  assert.deepEqual(zeitenAm(muenchen, "2027-01-07"), { opens: "10:30", closes: "19:00" }); // Do im Januar
  assert.equal(zeitenAm(muenchen, "2027-01-06"), null); // Mi
  assert.equal(zeitenAm(null, "2027-01-06"), null);
});

test("kommende Ausnahmen gruppiert, vergangene weg, geschlossene zuletzt", () => {
  assert.deepEqual(kommendeAusnahmen(muenchen, "2026-12-16"), [
    { zeiten: "10:00 – 19:00", daten: ["2026-12-16", "2026-12-19", "2026-12-21"] },
    { zeiten: null, daten: ["2026-12-17", "2026-12-18", "2026-12-25"] },
  ]);
  assert.deepEqual(kommendeAusnahmen(muenchen, "2027-01-01"), []);
});

test("nächster Öffnungstag überspringt geschlossene Ausnahmen", () => {
  assert.deepEqual(naechsterOeffnungstag(muenchen, "2026-12-16"), {
    datum: "2026-12-19",
    zeiten: { opens: "10:00", closes: "19:00" },
  });
  assert.equal(naechsterOeffnungstag({ week: [] }, "2026-12-16"), null);
});
