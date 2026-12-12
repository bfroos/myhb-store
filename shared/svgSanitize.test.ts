import { test } from "node:test";
import assert from "node:assert/strict";
import icons from "./fixtures/strapiIcons.json" with { type: "json" };
import { sanitizeIconDataDeep, sanitizeSvg } from "./svgSanitize.ts";

test("echte Icons aus Strapi bleiben Byte fuer Byte gleich", () => {
  assert.ok((icons as string[]).length >= 10);
  for (const icon of icons as string[]) {
    assert.equal(sanitizeSvg(icon), icon);
  }
});

test("ganze SVG-Datei mit Deklaration, Verlauf und url(#id) bleibt gezeichnet", () => {
  const input =
    '<?xml version="1.0"?><!DOCTYPE svg><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' +
    '<defs><linearGradient id="a" x1="0" x2="1"><stop offset="0" stop-color="#fff"/></linearGradient></defs>' +
    '<!-- Kommentar --><circle cx="12" cy="12" r="10" fill="url(#a)"/><use href="#a"/></svg>';
  assert.equal(
    sanitizeSvg(input),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' +
      '<defs><linearGradient id="a" x1="0" x2="1"><stop offset="0" stop-color="#fff"/></linearGradient></defs>' +
      '<circle cx="12" cy="12" r="10" fill="url(#a)"/><use href="#a"/></svg>',
  );
});

const XSS: [string, string][] = [
  ["script", '<g><script>alert(1)</script><path d="M0 0"/></g>'],
  ["Event-Handler", '<path d="M0 0" onload="alert(1)" onclick=alert(1) onmouseover=\'x\'/>'],
  ["foreignObject", '<foreignObject><img src="x" onerror="alert(1)"/></foreignObject><path d="M0 0"/>'],
  ["Link mit javascript:", '<a href="javascript:alert(1)"><path d="M0 0"/></a>'],
  ["use auf fremde Datei", '<use href="https://evil.example/x.svg#a"/><use xlink:href="data:image/svg+xml,x"/>'],
  ["style-Element", "<style>@import url(https://evil.example/x.css);</style><path d=\"M0 0\"/>"],
  ["style-Attribut", '<path style="background:url(https://evil.example/)" d="M0 0"/>'],
  ["externes url()", '<path fill="url(https://evil.example/#a)" d="M0 0"/>'],
  ["animate setzt href", '<animate attributeName="href" to="javascript:alert(1)"/><set attributeName="onload" to="alert(1)"/>'],
  ["image", '<image href="https://evil.example/t.png"/>'],
  ["iframe/HTML-Ausbruch", '<g><iframe src="https://evil.example"></iframe><p><img src=x onerror=alert(1)></p></g>'],
  ["title als HTML-Integrationspunkt", '<title><img src=x onerror=alert(1)/></title>'],
];

for (const [name, input] of XSS) {
  test(`Angriff entschaerft: ${name}`, () => {
    const out = sanitizeSvg(input);
    assert.doesNotMatch(out, /<(script|style|foreignObject|a|image|iframe|img|p|animate|set)\b/i);
    assert.doesNotMatch(out, /\son[a-z]+=/i);
    assert.doesNotMatch(out, /javascript:|evil\.example|data:/i);
    assert.doesNotMatch(out, /\sstyle=/i);
  });
}

test("Zeichen in Werten werden maskiert, nicht interpretiert", () => {
  assert.equal(
    sanitizeSvg('<path d="M0 0&quot; onload=&quot;alert(1)"/>'),
    '<path d="M0 0&amp;quot; onload=&amp;quot;alert(1)"/>',
  );
  assert.equal(sanitizeSvg("<path d='a\"b'/>"), '<path d="a&quot;b"/>');
  assert.equal(sanitizeSvg("<text>1 &gt; 0</text>"), "<text>1 &amp;gt; 0</text>");
});

test("Unlesbares ergibt leeren String (fail closed)", () => {
  for (const input of [
    "<![CDATA[<script>alert(1)</script>]]>",
    "<g><path d=\"x\"/></svg>",
    "</g>",
    "<g <script>",
    "a < b",
    "<!-- offen",
    '<!DOCTYPE svg [<!ENTITY x "<script>">]><text>&x;</text>',
    "<script>if (a<b) alert(1)</script>",
  ]) {
    assert.equal(sanitizeSvg(input), "", input);
  }
  assert.equal(sanitizeSvg(undefined), "");
  assert.equal(sanitizeSvg("x".repeat(200_000)), "");
});

test("doppelte Attribute: der erste Wert zaehlt", () => {
  assert.equal(sanitizeSvg('<path d="a" d="b"/>'), '<path d="a"/>');
});

test("sanitizeIconDataDeep: nur iconData, unveraenderte Teile bleiben dieselben Objekte", () => {
  type Block = { title?: string; icon: { iconName?: string; iconData?: string } };
  const clean: Block = { title: "<b>bleibt</b>", icon: { iconData: (icons as string[])[0] } };
  const input: { data: { blocks: Block[] } } = {
    data: {
      blocks: [
        clean,
        { icon: { iconName: "x", iconData: '<path d="M0 0" onload="alert(1)"/>' } },
      ],
    },
  };
  const out = sanitizeIconDataDeep(input);
  assert.equal(out.data.blocks[0], clean);
  assert.equal(out.data.blocks[1]!.icon.iconData, '<path d="M0 0"/>');
  assert.equal(out.data.blocks[1]!.icon.iconName, "x");
  // Eingabe nicht veraendert
  assert.equal(input.data.blocks[1]!.icon.iconData, '<path d="M0 0" onload="alert(1)"/>');
});
