import { describe, expect, it } from "vitest";
import { AERZTE_WEGE, AERZTE_WEGE_SEO } from "./aerzteWege";

const alleTexte = () =>
  [AERZTE_WEGE_SEO.title, AERZTE_WEGE_SEO.description, ...AERZTE_WEGE.flatMap((w) => [w.titel, w.fuerWen, w.text, w.knopf])].join(" ");

describe("aerzteWege (#3250)", () => {
  it("hat genau vier Wege mit eindeutiger id", () => {
    expect(AERZTE_WEGE).toHaveLength(4);
    expect(new Set(AERZTE_WEGE.map((w) => w.id)).size).toBe(4);
  });

  it("verlinkt nur interne Seiten", () => {
    for (const w of AERZTE_WEGE) expect(w.ziel.startsWith("/")).toBe(true);
  });

  it("nennt kein Franchise, keine Preise und gendert nicht", () => {
    const t = alleTexte();
    expect(t).not.toMatch(/franchise/i);
    expect(t).not.toMatch(/€|euro|gebühr/i);
    expect(t).not.toMatch(/Ärztinnen|Kundinnen|Beraterinnen/);
  });
});
