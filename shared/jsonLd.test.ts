import { test } from "node:test";
import assert from "node:assert/strict";
import { jsonLdString } from "./jsonLd.ts";

test("CMS-Text kann das Script-Tag nicht beenden", () => {
  const schema = {
    "@type": "FAQPage",
    mainEntity: [{ name: "Frage</script><script>alert(1)</script>", text: "a <!-- b & c > d" }],
  };
  const out = jsonLdString(schema);
  assert.doesNotMatch(out, /[<>&]/);
  // gleichwertiges JSON
  assert.deepEqual(JSON.parse(out), schema);
});

test("ohne Sonderzeichen identisch mit JSON.stringify", () => {
  const schema = { "@context": "https://schema.org", name: "Botox ab 149,99 €", n: 3 };
  assert.equal(jsonLdString(schema), JSON.stringify(schema));
});

test("Zeilentrenner U+2028/U+2029 maskiert", () => {
  const out = jsonLdString({ t: "a\u2028b\u2029c" });
  assert.equal(out, '{"t":"a\\u2028b\\u2029c"}');
  assert.deepEqual(JSON.parse(out), { t: "a\u2028b\u2029c" });
});
