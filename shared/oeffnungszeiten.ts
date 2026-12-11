/**
 * Öffnungszeiten eines Standorts mit Ausnahmen (Strapi `openingHours.exceptions`).
 *
 * Anlass: Eröffnung München am 15.12.2026. Im Dezember ist die Lounge nur an
 * einzelnen Tagen offen (Di 15., Mi 16., Sa 19., Mo 21. …), ab Januar gilt ein
 * Wochenplan. Strapi kann solche Tage als Ausnahmen speichern, die Seite hat
 * sie bisher aber nicht gezeigt und „heute geöffnet“ nur aus dem Wochenplan
 * berechnet.
 *
 * Reine Funktionen ohne Nuxt-Abhängigkeit (Unit-Tests mit node --test).
 */

export type Intervall = { opens?: string | null; closes?: string | null };
export type Wochentag = {
  day: string;
  closed?: boolean | null;
  intervals?: Intervall[] | null;
};
export type Ausnahme = {
  date: string;
  closedAllDay?: boolean | null;
  intervals?: Intervall[] | null;
  note?: string | null;
};
export type Oeffnungszeiten = {
  week?: Wochentag[] | null;
  exceptions?: Ausnahme[] | null;
};

const WOCHENTAGE = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

/** Wochentag ("monday" …) eines Datums "YYYY-MM-DD", unabhängig von der Zeitzone. */
export function wochentagVon(isoDatum: string): string {
  const [j, m, t] = isoDatum.split("-").map(Number);
  return WOCHENTAGE[new Date(Date.UTC(j!, m! - 1, t!)).getUTCDay()]!;
}

/** "YYYY-MM-DD" plus n Tage. */
export function plusTage(isoDatum: string, tage: number): string {
  const [j, m, t] = isoDatum.split("-").map(Number);
  return new Date(Date.UTC(j!, m! - 1, t! + tage)).toISOString().slice(0, 10);
}

function erstesIntervall(intervalle?: Intervall[] | null): Intervall | null {
  const i = intervalle?.find((x) => x?.opens && x?.closes);
  return i ? { opens: i.opens, closes: i.closes } : null;
}

/**
 * Öffnungszeit an einem Datum: Ausnahme vor Wochenplan. null = geschlossen
 * (oder unbekannt).
 */
export function zeitenAm(
  oeffnungszeiten: Oeffnungszeiten | null | undefined,
  isoDatum: string,
): Intervall | null {
  const ausnahme = oeffnungszeiten?.exceptions?.find(
    (a) => a?.date?.slice(0, 10) === isoDatum,
  );
  if (ausnahme) {
    return ausnahme.closedAllDay ? null : erstesIntervall(ausnahme.intervals);
  }
  const tag = oeffnungszeiten?.week?.find((w) => w.day === wochentagVon(isoDatum));
  if (!tag || tag.closed) return null;
  return erstesIntervall(tag.intervals);
}

export type AusnahmeGruppe = {
  /** "10:00 – 19:00" oder null für geschlossen. */
  zeiten: string | null;
  daten: string[];
};

/**
 * Ausnahmen ab heute (inklusiv), gruppiert nach gleichen Zeiten, in der
 * Reihenfolge ihres ersten Datums. Geschlossene Tage stehen zuletzt.
 */
export function kommendeAusnahmen(
  oeffnungszeiten: Oeffnungszeiten | null | undefined,
  heute: string,
): AusnahmeGruppe[] {
  const kommende = (oeffnungszeiten?.exceptions ?? [])
    .filter((a) => a?.date && a.date.slice(0, 10) >= heute)
    .map((a) => ({ ...a, date: a.date.slice(0, 10) }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const gruppen = new Map<string, AusnahmeGruppe>();
  for (const a of kommende) {
    const i = a.closedAllDay ? null : erstesIntervall(a.intervals);
    const zeiten = i ? `${i.opens} – ${i.closes}` : null;
    const key = zeiten ?? "geschlossen";
    if (!gruppen.has(key)) gruppen.set(key, { zeiten, daten: [] });
    gruppen.get(key)!.daten.push(a.date);
  }
  const liste = [...gruppen.values()];
  return [
    ...liste.filter((g) => g.zeiten !== null),
    ...liste.filter((g) => g.zeiten === null),
  ];
}

/**
 * Nächster Öffnungstag nach heute (max. `horizont` Tage), z. B. für
 * „Öffnet wieder am …“.
 */
export function naechsterOeffnungstag(
  oeffnungszeiten: Oeffnungszeiten | null | undefined,
  heute: string,
  horizont = 31,
): { datum: string; zeiten: Intervall } | null {
  for (let i = 1; i <= horizont; i++) {
    const datum = plusTage(heute, i);
    const zeiten = zeitenAm(oeffnungszeiten, datum);
    if (zeiten) return { datum, zeiten };
  }
  return null;
}
