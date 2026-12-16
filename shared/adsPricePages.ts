/**
 * go.* (Ads-Modus): freie Preisseiten /p/… (Benjamin, 30.09.2026). Der Hero
 * bekommt Preis und pathKey, damit er den Neukundenpreis (25 € Startguthaben,
 * shared/newCustomerOffer.ts) wie die Behandlungsseiten zeigt. Preise in
 * Tabellen und Texten bleiben regulaer, das Guthaben gibt es nur einmal.
 */

/** Slugs der Preisseiten und das Angebot, das ihr Hero zeigt. */
export const ADS_PRICE_PAGES: Readonly<Record<string, { pathKey?: string }>> = {
  // Muskelrelaxans: Hero wie auf den Zonenseiten.
  "botox-kosten": { pathKey: "muskelrelaxans" },
  "hyaluron-spritzen-kosten": {},
  "skinbooster-preise": {},
};

export function isAdsPricePage(slug: string | null | undefined): boolean {
  return !!slug && Object.prototype.hasOwnProperty.call(ADS_PRICE_PAGES, slug);
}

const START_PRICE = /\bab\s+(\d{1,4}),(\d{2})\s?€/;

/**
 * Bereitet `data` einer /p/-Preisseite fuer go. auf. Der Hero bekommt einen
 * Preis (aus seiner Behandlung oder dem "ab …"-Preis seines Textes) und den
 * pathKey des Angebots; Hero, mitlaufende Leiste und Fussnote rechnen daraus
 * wie auf den Behandlungsseiten.
 */
export function prepareAdsPricePage<T extends Record<string, any>>(
  data: T,
): T {
  const conf = ADS_PRICE_PAGES[data?.slug as string];
  if (!conf) return data;

  const blocks = Array.isArray(data.blocks)
    ? data.blocks.map((block: any) => {
        if (block?.__component !== "blocks.treatment-hero") return block;
        let treatment = block.treatment;
        if (!treatment?.priceInEuroCent) {
          const m = START_PRICE.exec(String(block.text ?? ""));
          if (m) {
            treatment = {
              ...(treatment ?? {}),
              priceInEuroCent: Number(m[1]) * 100 + Number(m[2]),
              isStartingPrice: true,
            };
          }
        }
        return {
          ...block,
          treatment,
          ...(conf.pathKey ? { treatmentPathKey: conf.pathKey } : {}),
        };
      })
    : data.blocks;

  return { ...data, blocks };
}
