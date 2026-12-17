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
import { footerCityLinks, type BookableLocation, type FooterCity } from "./cityLinks.ts";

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

/**
 * Jedes Ziel hoechstens einmal im Fliesstext der Startseite (Benjamin
 * 17.12.2026, "Mehrfachlinks rausnehmen"). Weitere Vorkommen werden normaler
 * Text. `gesehen` wandert in Lesereihenfolge durch alle Textbloecke.
 */
function einmalig(knoten: Knoten, gesehen: Set<string>): Knoten[] {
  if (knoten.type === "link") {
    const ziel = internesZiel(knoten.url);
    if (!ziel) return [knoten];
    if (gesehen.has(ziel)) return knoten.children ?? [];
    gesehen.add(ziel);
    return [knoten];
  }
  return knoten.children ? [{ ...knoten, children: knoten.children.flatMap((k) => einmalig(k, gesehen)) }] : [knoten];
}

function internesZiel(url: string | undefined): string | null {
  const treffer = /^(?:https:\/\/www\.myhealthandbeauty\.com)?(\/[^?#]*?)\/?(?:[?#].*)?$/.exec(url ?? "");
  return treffer?.[1] || null;
}

function textEinmalig<T>(inhalt: T, gesehen: Set<string>): T {
  return Array.isArray(inhalt) ? (inhalt.flatMap((k) => einmalig(k as Knoten, gesehen)) as T) : inhalt;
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
  // Ziele, die ein Knopf des Arztblocks ("Mehr erfahren" -> /aerzte) schon verlinkt.
  const gesehen = new Set<string>(["/aerzte"]);
  const text = <C>(inhalt: C): C => textEinmalig(textBuendeln(inhalt), gesehen);
  const faqs = (liste: any[] | null | undefined) => liste?.map((f) => ({ ...f, answer: text(f.answer) }));
  const neu = bloecke.map((b): T => {
    if (b.__component === "blocks.treatment-teasers" && b.treatmentPages?.length) {
      return { ...b, treatmentPages: kachelnBuendeln(b.treatmentPages) };
    }
    if (b.__component === "blocks.employee" || b.__component === "blocks.media-bento") {
      return { ...b, content: text(b.content) };
    }
    if (b.__component === "blocks.faq") {
      return {
        ...b,
        faqs: faqs(b.faqs),
        faqSets: b.faqSets?.map((set: any) => ({ ...set, faqs: faqs(set.faqs) })),
      };
    }
    return b;
  });
  const arzt = neu.findIndex((b) => b.__component === "blocks.employee");
  const bild = neu.findIndex((b) => b.__component === "blocks.media-bento");
  if (arzt >= 0 && bild > arzt + 1) neu.splice(arzt + 1, 0, ...neu.splice(bild, 1));
  return neu;
}

/**
 * Die drei Staedte mit den wichtigsten Suchbegriffen ("botox köln" usw.)
 * bekommen eigene Links im Inhalt der Startseite (Benjamin 17.12.2026).
 * Bisher standen sie nur im Footer.
 */
const STADT_REIHENFOLGE = ["koeln", "berlin", "duesseldorf"];

export function startseiteStadtLinks(standorte: BookableLocation[] | null | undefined): FooterCity[] {
  const staedte = footerCityLinks(standorte);
  return STADT_REIHENFOLGE.flatMap((slug) => staedte.find((s) => s.href.startsWith(`/standorte/${slug}/`)) ?? []).map(
    (s) => ({ ...s, links: s.links.filter((l) => /\/(botox|hyaluron\/lippen-aufspritzen)$/.test(l.href)) }),
  );
}
