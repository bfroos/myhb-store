/**
 * E24 #316: Ratgeber mit Buchung verbinden.
 *
 * Blogartikel haben in Strapi keine Verknuepfung zur Behandlung. Die
 * Zuordnung laeuft ueber den Slug (erste passende Regel gewinnt), sonst ueber
 * die Blog-Kategorie. Ohne Zuordnung (Haartransplantation, OPs, News) gibt
 * es keine Buchungsbox.
 */
const RULES: ReadonlyArray<readonly [RegExp, string]> = [
  [/haartransplantation|schonheitsoperation|schoenheitsoperation|bruststraffung/, ""],
  [/gummy-smile/, "botox/gummy-smile"],
  [/lip-flip/, "botox/lipflip"],
  [/lippen|(^|-)lip(-|$)/, "hyaluron/lippen-aufspritzen"],
  [/hylase/, "hyaluron/hylase"],
  // Augenpartie behandeln wir mit Lumi Eyes, nicht mit Hyaluron (Benjamin 06.11.2026)
  [/augenringe|traenen|unter-den-augen/, "skinbooster/lumi-eyes-polynukleotide"],
  [/jawline/, "hyaluron/jawline"],
  [/nasolabial/, "hyaluron/nasolabialfalte"],
  [/masseter/, "botox/masseter"],
  [/kraehenfuesse|krahenfusse/, "botox/kraehenfuesse"],
  [/zornesfalte/, "botox/zornesfalte"],
  [/botox-stirn|stirnfalte/, "botox/stirnfalte"],
  [/barbie/, "botox/barbie-botox"],
  [/profhilo/, "skinbooster/profhilo"],
  [/meso-?therapie/, "skinbooster/mesotherapie-nctf-135-ha"],
  [/polynukleotid/, "skinbooster/polynukleotide-lachssperma"],
  [/vampir|(^|-)prp(-|$)/, "skinbooster/vampir-lifting-prp"],
  [/vitamin-c-infusion/, "infusionen/vitamin-c-infusion"],
  [/haarausfall/, "anti-haarausfall"],
  [/lemon-bottle|fettweg/i, "fettwegspritze"],
  // Allgemeine Themen (die by-slug-Antwort liefert keine Kategorie)
  [/infusion/, "infusionen"],
  [/skinbooster|glow|haut|prp/, "skinbooster"],
  [/hyaluron/, "hyaluron"],
  [/botox|falten|augenlider|schlupflider/, "botox"],
];

const BY_CATEGORY: Record<string, string> = {
  botox: "botox",
  hyaluron: "hyaluron",
  skinbooster: "skinbooster",
  infusionen: "infusionen",
  haare: "anti-haarausfall",
  fettwegspritze: "fettwegspritze",
};

/** pathKey der Behandlung zu einem Artikel oder null. */
export function blogTreatmentPathKey(slug: string | null | undefined, categorySlug?: string | null): string | null {
  const s = String(slug ?? "").toLowerCase();
  for (const [re, key] of RULES) if (re.test(s)) return key || null;
  return BY_CATEGORY[String(categorySlug ?? "")] ?? null;
}

/**
 * OP-Artikel (Benjamin 07.12.2026): Haartransplantation, Brust-OP und andere
 * Schoenheits-OPs bucht man nicht am Standort, sie laufen ueber die Anfrage an
 * die Klinik (shared/klinik.ts). Liefert die Behandlung fuer den Funnel
 * ("" = allgemeine OP-Anfrage, der Funnel fragt dann den Eingriff) oder null.
 */
const KLINIK_RULES: ReadonlyArray<readonly [RegExp, string]> = [
  [/haartransplantation/, "Haartransplantation"],
  [/brust(straffung|vergroesserung|vergrosserung|op)/, "Brust-OP"],
  [/lidstraffung|augenlidstraffung/, "Lidstraffung"],
  [/facelift/, "Facelift"],
  [/schonheitsoperation|schoenheitsoperation/, ""],
];

export function blogKlinikBehandlung(slug: string | null | undefined, categorySlug?: string | null): string | null {
  const s = String(slug ?? "").toLowerCase();
  // "ohne OP"-Ratgeber (liquid-facelift, augenlider-straffen-ohne-op) sind Spritzen-Themen.
  if (/ohne-op|liquid-facelift/.test(s)) return null;
  for (const [re, name] of KLINIK_RULES) if (re.test(s)) return name;
  return categorySlug === "schoenheitsoperationen" ? "" : null;
}

/** Ratgeber-Link zur OP-Seite (Behandlung aus blogKlinikBehandlung). */
export function klinikSeiteFuerBehandlung(behandlung: string): string {
  const slug: Record<string, string> = {
    Haartransplantation: "haartransplantation",
    "Brust-OP": "bruststraffung",
    Lidstraffung: "lidstraffung",
    Facelift: "facelift",
  };
  return slug[behandlung]
    ? `/behandlungen/schoenheitsoperationen/${slug[behandlung]}`
    : "/behandlungen/schoenheitsoperationen";
}

/** Kostenseite je Kategorie. */
export function costPageForPathKey(pathKey: string): { href: string; text: string } | null {
  if (pathKey === "hyaluron/lippen-aufspritzen") return { href: "/behandlungen/hyaluron/lippen-aufspritzen#kosten", text: "Lippen aufspritzen Kosten" };
  const cat = pathKey.split("/")[0];
  if (cat === "botox") return { href: "/p/botox-kosten", text: "Kosten pro Zone" };
  if (cat === "hyaluron") return { href: "/p/hyaluron-spritzen-kosten", text: "Hyaluron Kosten" };
  if (cat === "skinbooster") return { href: "/p/skinbooster-preise", text: "Skinbooster Kosten" };
  return { href: "/preise", text: "Alle Preise" };
}

/** Meta-Description aus dem Intro: hoechstens ~155 Zeichen, am Wortende. */
export function shortDescription(text: string | null | undefined, max = 155): string {
  const t = String(text ?? "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,.;:–-]+$/, "")} …`;
}
