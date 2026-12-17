/**
 * Hinweiskarte zum Aktionspreis auf www (BlockHyaluronAktion), alle Sprachen:
 * Hyaluron, 1 Zone oder beides. Wortwahl ohne Markennamen, kein "statt",
 * kein Prozent (Wettbewerbszentrale).
 */
import type { GoPreisAktionDef } from "./goPreisAktion.ts";

export type AktionsHinweisArt = "hyaluron" | "zone" | "beide";

/** Welche Karte passt zu einer Seite? null = keine. */
export function hinweisArt(hyaluron: boolean, zone: boolean): AktionsHinweisArt | null {
  return hyaluron && zone ? "beide" : hyaluron ? "hyaluron" : zone ? "zone" : null;
}

interface Texte {
  /** null = Name der Aktion ("Dezember-Aktion"). */
  eyebrow: string | null;
  titel: Record<AktionsHinweisArt, string>;
  text: Record<AktionsHinweisArt, string>;
}

const TEXTE: Record<string, Texte> = {
  de: {
    eyebrow: null,
    titel: {
      hyaluron: "Hyaluron (ALIAXIN): 0,5 oder 1 ml",
      zone: "Faltenbehandlung mit Muskelrelaxans: 1 Zone",
      beide: "Faltenbehandlung (1 Zone) oder Hyaluron (ALIAXIN, 0,5 oder 1 ml)",
    },
    text: {
      hyaluron: "Aktionspreis je Spritze für Behandlungen bis {bis}, auch bei mehreren Spritzen. Nicht mit anderen Rabatten oder dem Startguthaben kombinierbar.",
      zone: "Aktionspreis für 1 Zone, für Behandlungen bis {bis}. Ab 2 Zonen gilt der Mehrzonenpreis. Nicht mit anderen Rabatten oder dem Startguthaben kombinierbar.",
      beide: "Aktionspreis für 1 Zone oder je Spritze, für Behandlungen bis {bis}. Ab 2 Zonen gilt der Mehrzonenpreis. Nicht mit anderen Rabatten oder dem Startguthaben kombinierbar.",
    },
  },
  en: {
    eyebrow: "Special offer",
    titel: {
      hyaluron: "Hyaluronic acid (ALIAXIN): 0.5 or 1 ml",
      zone: "Wrinkle treatment with muscle relaxant: 1 zone",
      beide: "Wrinkle treatment (1 zone) or hyaluronic acid (ALIAXIN, 0.5 or 1 ml)",
    },
    text: {
      hyaluron: "Offer price per syringe for treatments until {bis}, also for several syringes. Cannot be combined with other discounts or the starter credit.",
      zone: "Offer price for 1 zone for treatments until {bis}. From 2 zones the regular multi-zone price applies. Cannot be combined with other discounts or the starter credit.",
      beide: "Offer price for 1 zone or per syringe for treatments until {bis}. From 2 zones the regular multi-zone price applies. Cannot be combined with other discounts or the starter credit.",
    },
  },
  tr: {
    eyebrow: "Kampanya",
    titel: {
      hyaluron: "Hyaluron (ALIAXIN): 0,5 veya 1 ml",
      zone: "Kas gevşetici ile kırışıklık tedavisi: 1 bölge",
      beide: "Kırışıklık tedavisi (1 bölge) veya hyaluron (ALIAXIN, 0,5 veya 1 ml)",
    },
    text: {
      hyaluron: "{bis} tarihine kadar yapılan tedavilerde şırınga başına kampanya fiyatı; birden fazla şırınga için de geçerlidir. Diğer indirimlerle veya başlangıç kredisiyle birleştirilemez.",
      zone: "{bis} tarihine kadar yapılan tedavilerde 1 bölge için kampanya fiyatı. 2 bölgeden itibaren çoklu bölge fiyatı geçerlidir. Diğer indirimlerle veya başlangıç kredisiyle birleştirilemez.",
      beide: "{bis} tarihine kadar yapılan tedavilerde 1 bölge veya şırınga başına kampanya fiyatı. 2 bölgeden itibaren çoklu bölge fiyatı geçerlidir. Diğer indirimlerle veya başlangıç kredisiyle birleştirilemez.",
    },
  },
  fr: {
    eyebrow: "Offre spéciale",
    titel: {
      hyaluron: "Acide hyaluronique (ALIAXIN) : 0,5 ou 1 ml",
      zone: "Traitement des rides par relaxant musculaire : 1 zone",
      beide: "Traitement des rides (1 zone) ou acide hyaluronique (ALIAXIN, 0,5 ou 1 ml)",
    },
    text: {
      hyaluron: "Prix promotionnel par seringue pour les traitements jusqu’au {bis}, également pour plusieurs seringues. Non cumulable avec d’autres remises ni avec le crédit de bienvenue.",
      zone: "Prix promotionnel pour 1 zone, pour les traitements jusqu’au {bis}. À partir de 2 zones, le tarif multizone s’applique. Non cumulable avec d’autres remises ni avec le crédit de bienvenue.",
      beide: "Prix promotionnel pour 1 zone ou par seringue, pour les traitements jusqu’au {bis}. À partir de 2 zones, le tarif multizone s’applique. Non cumulable avec d’autres remises ni avec le crédit de bienvenue.",
    },
  },
  nl: {
    eyebrow: "Actie",
    titel: {
      hyaluron: "Hyaluron (ALIAXIN): 0,5 of 1 ml",
      zone: "Rimpelbehandeling met spierontspanner: 1 zone",
      beide: "Rimpelbehandeling (1 zone) of hyaluron (ALIAXIN, 0,5 of 1 ml)",
    },
    text: {
      hyaluron: "Actieprijs per spuit voor behandelingen tot en met {bis}, ook bij meerdere spuiten. Niet te combineren met andere kortingen of het starttegoed.",
      zone: "Actieprijs voor 1 zone, voor behandelingen tot en met {bis}. Vanaf 2 zones geldt de prijs voor meerdere zones. Niet te combineren met andere kortingen of het starttegoed.",
      beide: "Actieprijs voor 1 zone of per spuit, voor behandelingen tot en met {bis}. Vanaf 2 zones geldt de prijs voor meerdere zones. Niet te combineren met andere kortingen of het starttegoed.",
    },
  },
  ar: {
    eyebrow: "عرض خاص",
    titel: {
      hyaluron: "الهيالورون (ALIAXIN): 0.5 أو 1 مل",
      zone: "علاج التجاعيد بمرخي العضلات: منطقة واحدة",
      beide: "علاج التجاعيد (منطقة واحدة) أو الهيالورون (ALIAXIN، 0.5 أو 1 مل)",
    },
    text: {
      hyaluron: "سعر العرض لكل حقنة للعلاجات حتى {bis}، ويسري أيضًا على عدة حقن. لا يمكن الجمع بينه وبين خصومات أخرى أو رصيد البداية.",
      zone: "سعر العرض لمنطقة واحدة للعلاجات حتى {bis}. ابتداءً من منطقتين يسري سعر المناطق المتعددة. لا يمكن الجمع بينه وبين خصومات أخرى أو رصيد البداية.",
      beide: "سعر العرض لمنطقة واحدة أو لكل حقنة للعلاجات حتى {bis}. ابتداءً من منطقتين يسري سعر المناطق المتعددة. لا يمكن الجمع بينه وبين خصومات أخرى أو رصيد البداية.",
    },
  },
};

export function aktionsHinweis(
  def: GoPreisAktionDef,
  art: AktionsHinweisArt,
  sprache = "de",
): { eyebrow: string; titel: string; preis: string; text: string } {
  const t = TEXTE[sprache] ?? TEXTE.en!;
  const [y, m, d] = def.bis.split("-");
  return {
    eyebrow: t.eyebrow ?? def.name,
    titel: t.titel[art],
    preis: `${Math.floor(def.preisCent / 100)},${String(def.preisCent % 100).padStart(2, "0")} €`,
    text: t.text[art].replace("{bis}", `${d}.${m}.${y}`),
  };
}
