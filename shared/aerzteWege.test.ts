import { describe, expect, it } from "vitest";
import { AERZTE_WEGE, AERZTE_WEGE_SEO } from "./aerzteWege";

const alleTexte = () =>
  [AERZTE_WEGE_SEO.title, AERZTE_WEGE_SEO.description, ...AERZTE_WEGE.flatMap((w) => [w.titel, w.fuerWen, w.text, ...w.knoepfe.map((k) => k.text)])].join(" ");

describe("aerzteWege (#3250)", () => {
  it("hat genau drei Wege mit eindeutiger id und mindestens einem Knopf", () => {
    expect(AERZTE_WEGE).toHaveLength(3);
    expect(new Set(AERZTE_WEGE.map((w) => w.id)).size).toBe(3);
    for (const w of AERZTE_WEGE) expect(w.knoepfe.length).toBeGreaterThan(0);
  });

  it("verlinkt nur interne Seiten", () => {
    for (const w of AERZTE_WEGE) for (const k of w.knoepfe) expect(k.ziel.startsWith("/")).toBe(true);
  });

  it("nennt kein Franchise, keine Preise und gendert nicht", () => {
    const t = alleTexte();
    expect(t).not.toMatch(/franchise/i);
    expect(t).not.toMatch(/€|euro|gebühr/i);
    expect(t).not.toMatch(/Ärztinnen|Kundinnen|Beraterinnen/);
  });
});
