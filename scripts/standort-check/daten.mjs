#!/usr/bin/env node
// Baut shared/standortCheckDaten.json: amtliche Werte für alle Orte ab 20.000
// Einwohnern plus Spannen und Gruppen der 30 größten Städte (shared/standortCheck.ts).
// Aufruf: node scripts/standort-check/daten.mjs            alles neu laden
//         node scripts/standort-check/daten.mjs --spannen  nur neu rechnen
//         (nach jeder Änderung an glowIndex/praxisdichte in studie2026.json)
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { zeilen, spannen } from "../../shared/standortCheck.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const ziel = join(root, "shared/standortCheckDaten.json");
const studie = JSON.parse(readFileSync(join(root, "shared/studie2026.json"), "utf8"));
const JAHR = 2024;
const API = "https://www.wegweiser-kommune.de/data-api/rest";
const IND = ["bevoelkerung", "durchschnittsalter", "arbeitslose-an-den-svb", "bevoelkerung-25-bis-44-jaehrige", "bevoelkerung-45-bis-64-jaehrige"];

async function hole(pfad) {
  for (let i = 0; i < 4; i++) {
    const a = await fetch(`${API}/${pfad}`).catch(() => null);
    if (a?.ok) return a.json();
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error(`Abruf fehlgeschlagen: ${pfad.slice(0, 80)}`);
}
async function werte(ind, regionen) {
  const out = new Map(regionen.map((r) => [r, {}]));
  for (let i = 0; i < regionen.length; i += 60) {
    const { data } = await hole(`statistics/data/${[...ind, ...regionen.slice(i, i + 60)].join("+")}+${JAHR}+tabelle`);
    for (const x of data.indicators) data.regions.forEach((r, j) => { out.get(r.friendlyUrl)[x.friendlyUrl] = x.regionYearValues[j][0]; });
  }
  return out;
}

/** "Esslingen, Landkreis" → "Kreis Esslingen", "Rhein-Erft-Kreis, Landkreis" → "Rhein-Erft-Kreis" */
function gebiet(n) {
  const kurz = n.replace(/, (Landeshauptstadt|Kreisfreie Stadt|Stadtkreis|Hansestadt|Universitätsstadt|documenta-Stadt|Wissenschaftsstadt)/g, "");
  const m = kurz.match(/^(.*), (Landkreis|Kreis|Region|Städteregion|Regionalverband)$/);
  if (!m) return kurz;
  if (/kreis/.test(m[2].toLowerCase())) return /kreis|region/i.test(m[1]) ? m[1] : `Kreis ${m[1]}`;
  return `${m[2]} ${m[1]}`;
}

async function ladeOrte() {
  const ek = new Map(readFileSync(join(root, "scripts/standort-check/einkommen-2024.csv"), "utf8").split("\n").slice(2).filter(Boolean)
    .map((z) => z.split(";")).map(([k, n, e]) => [k, { name: n, eur: Number(e) }]));
  const regionen = (await hole("region/list?max=5000")).filter((r) => ["GEMEINDE", "KREISFREIE_STADT"].includes(r.type));
  const ew = await werte(["bevoelkerung"], regionen.map((r) => r.friendlyUrl));
  const gross = regionen.filter((r) => ew.get(r.friendlyUrl).bevoelkerung >= 20000);
  const w = await werte(IND, gross.map((r) => r.friendlyUrl));
  return gross.map((r) => {
    const v = w.get(r.friendlyUrl);
    const e = ek.get(r.ags.slice(0, 5)) ?? ek.get(r.ags.slice(0, 2));
    if (!e || IND.some((k) => v[k] == null)) throw new Error(`Wert fehlt: ${r.title}`);
    return {
      slug: r.friendlyUrl, name: r.name.replace(/ \([A-ZÄÖÜ]{1,3}\)$/, ""), zusatz: gebiet(r.parent === "Deutschland" ? "" : r.parent),
      ew: v.bevoelkerung, alter: v.durchschnittsalter, arbeitslos: v["arbeitslose-an-den-svb"],
      alter2564: Math.round(((v["bevoelkerung-25-bis-44-jaehrige"] + v["bevoelkerung-45-bis-64-jaehrige"]) / v.bevoelkerung) * 1000) / 10,
      einkommen: e.eur, einkommenGebiet: gebiet(e.name),
    };
  }).sort((a, b) => b.ew - a.ew);
}

const orte = process.argv.includes("--spannen") ? JSON.parse(readFileSync(ziel, "utf8")).orte : await ladeOrte();
const daten = { jahr: JAHR, spannen: spannen(zeilen(studie, orte)), orte };
writeFileSync(ziel, `{"jahr":${JAHR},\n"spannen":[\n${daten.spannen.map((x) => JSON.stringify(x)).join(",\n")}],\n"orte":[\n${orte.map((x) => JSON.stringify(x)).join(",\n")}]}\n`);
console.log(`${orte.length} Orte, Gruppen:`, Object.groupBy(daten.spannen, (s) => s.gruppe).vorn?.map((s) => s.stadt).join(", "));
