/**
 * E24, 17.12.2026: alte Adressmuster, die Google noch abruft und auf 404
 * landeten (Search Console, "Nicht gefunden": 304 von 407 geprueften Adressen).
 *
 * 1. "-rabatt"-Kategorien des alten Shops -> normale Kategorie.
 * 2. Behandlung direkt unter der Filiale, ohne Kategorie -> mit Kategorie.
 * 3. Operationen an einer Filiale -> Privatklinik im MediaPark. Nur dort wird
 *    operiert; wie die bestehenden Eintraege fuer Saarbruecken.
 *
 * Greift zuletzt, also nur ohne eigenen Eintrag in redirects.json. Keine der
 * Quellen ist eine echte Seite. Nur www: go. darf kein "botox" im Pfad haben.
 */
const KATEGORIE: Readonly<Record<string, string>> = {
  "hair-boost-infusion4": "anti-haarausfall",
  "prp-haartherapie": "anti-haarausfall",
  "mesotherapie-haare": "anti-haarausfall",
  "baby-botox": "botox",
  "lippen-aufspritzen": "hyaluron",
  jawline: "hyaluron",
};

/** Alte Slugs, die heute anders heissen: Slug -> Kategorie/Slug. */
const UMBENANNT: Readonly<Record<string, string>> = {
  "lemon-bottle-wangen": "fettwegspritze/lemon-bottle-backen",
  bovenarmlift: "schoenheitsoperationen/oberarmstraffung",
};

const KLINIK = "/standorte/koeln/mediapark-klinik";
const MUSTER = /^(\/behandlungen|\/standorte\/[^/]+\/[^/]+)\/(.+?)\/?$/i;

export function altePfadeZiel(pathname: string, search = ""): string | null {
  const m = MUSTER.exec(pathname);
  if (!m) return null;
  let basis = m[1]!;
  const alt = m[2]!.toLowerCase();

  let rest = alt
    .replace(/^botox-rabatt(?=\/|$)/, "botox")
    .replace(/^(?:hyaluron\/)?lippen-aufspritzen-rabatt(?:\/.*)?$/, "hyaluron/lippen-aufspritzen");
  if (Object.hasOwn(UMBENANNT, rest)) rest = UMBENANNT[rest]!;
  else if (Object.hasOwn(KATEGORIE, rest)) rest = `${KATEGORIE[rest]}/${rest}`;

  if (
    basis.toLowerCase() !== "/behandlungen" &&
    basis.toLowerCase() !== KLINIK &&
    /^schoenheitsoperationen(?=\/|$)/.test(rest)
  ) {
    basis = KLINIK;
  }

  return rest === alt && basis === m[1] ? null : `${basis}/${rest}${search}`;
}
