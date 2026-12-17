import { test } from "node:test";
import assert from "node:assert/strict";
import { prepareAdsPricePage } from "./adsPricePages.ts";

test("Preisseite: Hero bekommt den Startpreis, Texte bleiben regulaer", () => {
  const out = prepareAdsPricePage({
    slug: "skinbooster-preise",
    seo: { metaTitle: "Skinbooster ab 199,99 € | MY" },
    blocks: [
      {
        __component: "blocks.treatment-hero",
        text: "Beginnt ab 199,99 €. Entdecke unsere Preise.",
        treatment: null,
      },
      {
        __component: "blocks.trust-grid",
        items: [
          { content: [{ type: "paragraph", children: [{ type: "text", text: "ab 299,99€" }] }] },
          { pathKey: "schoenheitsoperationen/facelift", text: "ab 3.999,00 €" },
        ],
      },
    ],
  });
  const hero = out.blocks[0] as any;
  assert.equal(hero.treatment.priceInEuroCent, 19999);
  assert.equal(hero.text, "Beginnt ab 199,99 €. Entdecke unsere Preise.");
  assert.equal(out.seo.metaTitle, "Skinbooster ab 199,99 € | MY");
  const grid = out.blocks[1] as any;
  assert.equal(grid.items[0].content[0].children[0].text, "ab 299,99€");
  assert.equal(grid.items[1].text, "ab 3.999,00 €");
});

test("botox-kosten: Hero wie auf den Zonenseiten", () => {
  const out = prepareAdsPricePage({
    slug: "botox-kosten",
    blocks: [
      { __component: "blocks.treatment-hero", treatment: { priceInEuroCent: 14999, isStartingPrice: true } },
    ],
  });
  assert.equal((out.blocks[0] as any).treatmentPathKey, "muskelrelaxans");
});

test("andere Seiten bleiben unveraendert", () => {
  const input = { slug: "impressum", blocks: [{ text: "ab 149,99 €" }] };
  assert.equal(prepareAdsPricePage(input), input);
});
