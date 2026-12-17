/**
 * Interne Links der Startseite buendeln (Benjamin 17.12.2026): Die Startseite
 * gibt die meiste Linkkraft weiter, also zeigt sie vor allem auf Lippen, Botox
 * und Hyaluron statt auf alles gleichmaessig. Die uebrigen Seiten bleiben ueber
 * Menue, Uebersichtsseiten und Standortseiten verlinkt.
 *
 * Grundlage: Google-Besuche der letzten 60 Tage (GA4). Vorn liegen Lippen
 * aufspritzen, 3-Zonen-Botox und Botox.
 *
 * Reine Funktionen ohne Nuxt-Abhaengigkeit (Unit-Tests mit node --test).
 */
type Knoten = { type?: string; text?: string; url?: string; children?: Knoten[]; [k: string]: unknown };
type Seite = { pathKey?: string | null };
type Block = { __component: string; [k: string]: any };

/** Kacheln je Reihe in dieser Reihenfolge, alles andere entfaellt auf der Startseite. */
const KACHELN = [
  [
    "hyaluron/lippen-aufspritzen",
    "botox",
    "hyaluron",
    "botox/masseter",
    "botox/zornesfalte",
    "botox/stirnfalte",
    "hyaluron/nasolabialfalte",
    "hyaluron/lippenkorrektur",
  ],
  [
    "skinbooster",
    "anti-haarausfall/prp-haartherapie",
    "skinbooster/lumi-eyes-polynukleotide",
    "infusionen",
    "skinbooster/vampir-lifting-prp",
    "infusionen/vitamin-c-infusion",
  ],
] as const;

/** Behandlungslinks im Fliesstext, die bleiben. Andere werden zu normalem Text. */
const TEXTLINKS = new Set([
  "botox",
  "botox/3-zonen-botox-preise",
  "hyaluron",
  "hyaluron/lippen-aufspritzen",
  "hyaluron/wangenaufbau",
  "schoenheitsoperationen",
]);

const BASIS = "https://www.myhealthandbeauty.com/behandlungen/";
const ZONEN: Knoten = {
  type: "link",
  url: `${BASIS}botox/3-zonen-botox-preise`,
  children: [{ type: "text", text: "3-Zonen-Botox" }],
};
const LIPPEN = "Lippen aufspritzen";

function behandlungAus(url: string | undefined): string | null {
  const treffer = /^(?:https:\/\/www\.myhealthandbeauty\.com)?\/behandlungen\/([^?#]+?)\/?(?:[?#].*)?$/.exec(url ?? "");
  return treffer?.[1] ?? null;
}

function knotenBuendeln(knoten: Knoten): Knoten[] {
  if (knoten.type === "link") {
    const ziel = behandlungAus(knoten.url);
    if (!ziel || TEXTLINKS.has(ziel)) return [knoten];
    if (ziel === "botox/full-face-botox") return [ZONEN];
    return knoten.children ?? [];
  }
  if (knoten.type === "text" && knoten.text?.includes(LIPPEN)) {
    const stelle = knoten.text.indexOf(LIPPEN);
    const teile: Knoten[] = [
      { ...knoten, text: knoten.text.slice(0, stelle) },
      { type: "link", url: `${BASIS}hyaluron/lippen-aufspritzen`, children: [{ ...knoten, text: LIPPEN }] },
      { ...knoten, text: knoten.text.slice(stelle + LIPPEN.length) },
    ];
    return teile.filter((k) => k.type === "link" || k.text);
  }
  return knoten.children ? [{ ...knoten, children: knoten.children.flatMap(knotenBuendeln) }] : [knoten];
}

export function textBuendeln<T>(inhalt: T): T {
  return Array.isArray(inhalt) ? (inhalt.flatMap((k) => knotenBuendeln(k as Knoten)) as T) : inhalt;
}

function kachelnBuendeln<T extends Seite>(seiten: T[]): T[] {
  // Reihe mit den meisten Treffern; unbekannte Reihen bleiben, wie sie sind.
  const treffer = KACHELN.map((reihe) =>
    reihe.flatMap((key) => seiten.find((s) => s.pathKey === key) ?? []),
  ).sort((a, b) => b.length - a.length)[0]!;
  return treffer.length >= 4 ? treffer : seiten;
}

/** Startseiten-Bloecke mit gebuendelten Links; die Arztbloecke stehen direkt hintereinander. */
export function startseiteBloecke<T extends Block>(bloecke: T[]): T[] {
  const neu = bloecke.map((b): T => {
    if (b.__component === "blocks.treatment-teasers" && b.treatmentPages?.length) {
      return { ...b, treatmentPages: kachelnBuendeln(b.treatmentPages) };
    }
    if (b.__component === "blocks.employee" || b.__component === "blocks.media-bento") {
      return { ...b, content: textBuendeln(b.content) };
    }
    return b;
  });
  const arzt = neu.findIndex((b) => b.__component === "blocks.employee");
  const bild = neu.findIndex((b) => b.__component === "blocks.media-bento");
  if (arzt >= 0 && bild > arzt + 1) neu.splice(arzt + 1, 0, ...neu.splice(bild, 1));
  return neu;
}
