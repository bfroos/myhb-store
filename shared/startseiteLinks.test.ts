import test from "node:test";
import assert from "node:assert/strict";
import { startseiteBloecke, textBuendeln } from "./startseiteLinks.ts";
import { zaehleOffeneStandorte } from "./offeneStandorte.ts";

const B = "https://www.myhealthandbeauty.com/behandlungen/";
const link = (ziel: string, text: string) => ({ type: "link", url: B + ziel, children: [{ type: "text", text }] });
const klartext = (k: any): string => k.text ?? (k.children ?? k).map(klartext).join("");

test("Fokuslinks bleiben, andere Behandlungslinks werden Text", () => {
  const vorher = [{ type: "paragraph", children: [link("botox", "Botox"), { type: "text", text: " und " }, link("skinbooster", "Skinbooster")] }];
  const nachher = textBuendeln(vorher);
  assert.equal(klartext(nachher), "Botox und Skinbooster");
  assert.deepEqual(nachher[0]!.children.map((k: any) => k.type), ["link", "text", "text"]);
});

test("Lippen aufspritzen im Text wird verlinkt, Full Face zeigt auf 3 Zonen", () => {
  const [p] = textBuendeln([{ type: "paragraph", children: [{ type: "text", text: "a, Lippen aufspritzen, " }, link("botox/full-face-botox", "Full Face")] }]) as any;
  assert.deepEqual(p.children.filter((k: any) => k.type === "link").map((k: any) => k.url), [
    B + "hyaluron/lippen-aufspritzen",
    B + "botox/3-zonen-botox-preise",
  ]);
});

test("schon verlinkte Lippen werden nicht doppelt verlinkt, fremde Links bleiben", () => {
  const p = [{ type: "paragraph", children: [link("hyaluron/lippen-aufspritzen", "Lippen aufspritzen"), { type: "link", url: "/aerzte", children: [] }] }];
  assert.deepEqual(textBuendeln(p), p);
});

test("Kacheln: Lippen zuerst, Randthemen raus, unbekannte Reihe unveraendert", () => {
  const seiten = (...k: string[]) => k.map((pathKey) => ({ pathKey }));
  const [a, b] = startseiteBloecke([
    { __component: "blocks.treatment-teasers", treatmentPages: seiten("botox", "hyaluron", "hyaluron/hylase", "botox/masseter", "hyaluron/lippen-aufspritzen") },
    { __component: "blocks.treatment-teasers", treatmentPages: seiten("x", "y") },
  ]) as any;
  assert.deepEqual(a.treatmentPages.map((s: any) => s.pathKey), ["hyaluron/lippen-aufspritzen", "botox", "hyaluron", "botox/masseter"]);
  assert.equal(b.treatmentPages.length, 2);
});

test("Arztbloecke stehen direkt hintereinander", () => {
  const r = startseiteBloecke(["hero", "employee", "trust-grid", "media-bento", "faq"].map((c) => ({ __component: `blocks.${c}` })));
  assert.deepEqual(r.map((b) => b.__component.slice(7)), ["hero", "employee", "media-bento", "trust-grid", "faq"]);
});

test("nur geoeffnete Standorte zaehlen", () => {
  const s = [
    { type: "lounge", newOpeningDate: "2026-12-15" },
    { type: "lounge", newOpeningDate: "2027-03-01" },
    { type: "lounge", newOpeningDate: null },
    { type: "clinic", newOpeningDate: "2026-01-01" },
  ];
  assert.deepEqual(zaehleOffeneStandorte(s, "2026-12-17"), { lounges: 1, kliniken: 1 });
});
