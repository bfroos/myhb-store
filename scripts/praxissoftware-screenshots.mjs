#!/usr/bin/env node
/**
 * Screenshots aller Praxissoftware-Seiten zum Durchsehen „wie ein Mensch“
 * (Skill praxissoftware-texte). Je Seite Desktop (1440) und Handy (390),
 * ganze Seite; Vergleich und Preise zusätzlich mit größerem Team / Basis.
 *
 *   node scripts/praxissoftware-screenshots.mjs <basis-url> <ordner>
 *
 * Braucht Playwright (nicht im Store installiert): z. B. aus einem Ordner mit
 * playwright in node_modules starten oder vorher `npm i -D playwright` lokal.
 */
const [basis = "https://www.myhealthandbeauty.com", ordner = "./screenshots"] = process.argv.slice(2);
let chromium;
try { ({ chromium } = await import("playwright")); } catch { console.error("Playwright fehlt (siehe Kopf der Datei)."); process.exit(2); }
const fs = await import("node:fs");
fs.mkdirSync(ordner, { recursive: true });
const SEITEN = ["", "preise", "vergleich", "doctolib-alternative", "ki-telefonassistent", "kasse-goae-abrechnung", "chargendokumentation", "fotodokumentation", "einwilligung-fragebogen", "online-terminbuchung"];
const GERAETE = [{ name: "desktop", viewport: { width: 1440, height: 900 } }, { name: "handy", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }];
const browser = await chromium.launch();
for (const g of GERAETE) {
  const ctx = await browser.newContext({ viewport: g.viewport, isMobile: g.isMobile, hasTouch: g.hasTouch, deviceScaleFactor: 1, locale: "de-DE" });
  const page = await ctx.newPage();
  for (const s of SEITEN) {
    const name = s || "start";
    await page.goto(`${basis}/praxissoftware-aesthetische-medizin${s ? "/" + s : ""}`, { waitUntil: "load", timeout: 90000 }).catch((e) => console.log("langsam:", name, e.message.split("\n")[0]));
    await page.waitForTimeout(2500);
    // Cookie-Banner wegklicken, Lazy-Bilder laden
    await page.getByRole("button", { name: /nur notwendige|ablehnen|alle ablehnen/i }).first().click({ timeout: 3000 }).catch(() => {});
    await page.evaluate(async () => { for (const i of document.images) i.loading = "eager"; window.scrollTo(0, document.body.scrollHeight); await new Promise((r) => setTimeout(r, 1500)); window.scrollTo(0, 0); });
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${ordner}/${name}-${g.name}.png`, fullPage: true });
    const rechner = page.locator("#rechner");
    if (s === "vergleich" && (await rechner.count())) {
      for (let i = 0; i < 5; i++) await page.getByRole("button", { name: "Arzthelfer: eins mehr" }).click();
      await page.getByRole("button", { name: "Basis", exact: true }).click();
      await rechner.screenshot({ path: `${ordner}/${name}-${g.name}-grosses-team-basis.png` });
    }
    if (s === "preise" && (await rechner.count())) {
      await rechner.locator("input[type=checkbox]").first().check().catch(() => {});
      await rechner.screenshot({ path: `${ordner}/${name}-${g.name}-rechner-modul.png` });
    }
    console.log(name, g.name);
  }
  await ctx.close();
}
await browser.close();
