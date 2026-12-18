/**
 * E32 store#409: Standortseite für Partner-Praxen.
 *
 * Bei einem Partner-Standort ist nicht MYHB Anbieter, sondern die Praxis des Partners
 * (§ 17 MBO-Ä: Name und Arztbezeichnung des Inhabers; § 5 DDG: eigenes Impressum).
 * Die Angaben kommen aus der App (Funktion standort_betreiber_oeffentlich), nicht aus Strapi.
 * Für MYHB-Standorte liefert die App null: dann bleibt alles wie bisher.
 */
export interface StandortBetreiber {
  standort: string;
  standort_slug: string;
  praxis: string;
  rechtsform: string | null;
  praxisinhaber: string | null;
  berufsbezeichnung: string;
  strasse: string | null;
  plz: string | null;
  ort: string | null;
  telefon: string | null;
  email: string | null;
  ust_id: string | null;
  aerztekammer: string | null;
  ist_demo: boolean;
}

export const STANDORT_SLUG = /^[a-z0-9-]{2,80}$/;

export const impressumPfad = (slug: string) => `/impressum/praxis/${slug}`;

/** Prüft die Antwort der App, damit fremde Felder oder Fehltypen nie auf der Seite landen. */
export function alsStandortBetreiber(x: unknown): StandortBetreiber | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const s = (k: string) => (typeof o[k] === "string" && (o[k] as string).trim() ? (o[k] as string).trim() : null);
  const praxis = s("praxis");
  const slug = s("standort_slug");
  if (!praxis || !slug || !STANDORT_SLUG.test(slug)) return null;
  return {
    standort: s("standort") ?? praxis,
    standort_slug: slug,
    praxis,
    rechtsform: s("rechtsform"),
    praxisinhaber: s("praxisinhaber"),
    berufsbezeichnung: s("berufsbezeichnung") ?? "Arzt/Ärztin",
    strasse: s("strasse"),
    plz: s("plz"),
    ort: s("ort"),
    telefon: s("telefon"),
    email: s("email"),
    ust_id: s("ust_id"),
    aerztekammer: s("aerztekammer"),
    ist_demo: o.ist_demo === true,
  };
}

/** Eine Zeile für die Standortseite: „Praxis Dr. X, Partner von MY HEALTH & BEAUTY“. */
export function partnerHinweis(b: StandortBetreiber, marke: string): string {
  return `${b.praxis}, Partner von ${marke}`;
}

export function anschrift(b: StandortBetreiber): string | null {
  const ort = [b.plz, b.ort].filter(Boolean).join(" ");
  return [b.strasse, ort].filter(Boolean).join(", ") || null;
}

/** Impressum als Liste aus Bezeichnung und Wert, nur mit vorhandenen Angaben. */
export function impressumZeilen(b: StandortBetreiber): Array<[string, string]> {
  const z: Array<[string, string | null]> = [
    ["Praxis", [b.praxis, b.rechtsform].filter(Boolean).join(", ")],
    ["Praxisinhaber", b.praxisinhaber],
    ["Anschrift", anschrift(b)],
    ["Telefon", b.telefon],
    ["E-Mail", b.email],
    ["Berufsbezeichnung", b.berufsbezeichnung],
    ["Zuständige Kammer", b.aerztekammer],
    ["Berufsrechtliche Regelungen", b.aerztekammer ? `Berufsordnung der ${b.aerztekammer}` : null],
    ["Umsatzsteuer-ID", b.ust_id],
  ];
  return z.filter((x): x is [string, string] => !!x[1]);
}

/**
 * Schema.org: Anbieter ist die Praxis, MYHB steht als parentOrganization daneben.
 * Gibt das unveränderte Schema zurück, wenn es keinen Partner gibt.
 */
export function mitPartnerSchema(
  schema: Record<string, unknown> | null,
  b: StandortBetreiber | null,
  marke: string,
  publicUrl: string,
): Record<string, unknown> | null {
  if (!schema || !b) return schema;
  return {
    ...schema,
    name: b.praxis,
    ...(b.praxisinhaber && { founder: { "@type": "Person", name: b.praxisinhaber } }),
    parentOrganization: { "@type": "Organization", name: marke, ...(publicUrl && { url: publicUrl }) },
  };
}
