#!/usr/bin/env node
// Baut die Mini-Marktanalyse (PDF) zum Standort-Check aus denselben Zahlen wie die
// Seite (shared/standortCheck.ts). Aufruf: node scripts/standort-check/pdf.mjs
// (braucht Google Chrome unter macOS oder CHROME=/pfad/zu/chrome).
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { aufzaehlung, bewerte, zeilen, zahl, staerkenSchwaechen, FAKTOREN, GRENZEN, GRUPPEN, QUELLEN } from "../../shared/standortCheck.ts";
import { FARBEN as F } from "../../shared/studieDiagramme.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const lies = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
const studie = lies("shared/studie2026.json");
const d = lies("shared/standortCheckDaten.json");
const sp = new Map(d.spannen.map((s) => [s.stadt, s]));
const alle = bewerte(zeilen(studie, d.orte)).map((e) => ({ ...e, ...sp.get(e.stadt) }));
const gruppe = (g) => alle.filter((e) => e.gruppe === g).sort((a, b) => b.gerundet - a.gerundet || a.stadt.localeCompare(b.stadt, "de"));
const vorn = gruppe("vorn");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const balken = (e) => `<tr><td>${esc(e.stadt)}</td><td class="sk"><div><i style="left:${e.von}%;width:${e.bis - e.von}%"></i><b style="left:${e.gerundet}%"></b></div></td><td>${e.gerundet}</td><td>${e.von}–${e.bis}</td></tr>`;

const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Mini-Marktanalyse 2026</title><style>
@page{size:A4;margin:12mm 15mm 11mm}
*{-webkit-print-color-adjust:exact;print-color-adjust:exact;box-sizing:border-box}
body{font:10pt/1.5 -apple-system,"Helvetica Neue",Arial,sans-serif;color:${F.dunkel};margin:0}
.marke{font-weight:700;letter-spacing:.14em;font-size:8.5pt;margin:0 0 4mm}
h1{font-size:23pt;line-height:1.08;letter-spacing:-.8pt;margin:0 0 4mm}
h2{font-size:16pt;line-height:1.2;margin:0 0 3mm;break-after:avoid}
h3{font-size:11pt;margin:0 0 1.5mm}
p{margin:0 0 3mm;color:${F.text}}.lead{font-size:11.5pt}
.kasten{background:${F.hell};border-left:1.2mm solid ${F.akzent};padding:3mm 5mm;margin:4mm 0}.kasten p:last-child{margin:0}
.seite{break-before:page}
table{width:100%;border-collapse:collapse;font-size:8.5pt;line-height:1.3}
th,td{padding:.72mm 2mm;border-bottom:.2mm solid #e3dcd6;text-align:right}th:first-child,td:first-child{text-align:left}
th{background:${F.hell}}
tr.g td{background:${F.dunkel};color:#fff;font-weight:700;text-align:left}
.sk{width:50%}.sk div{position:relative;height:3mm;background:#f5f0ec;border-radius:2mm}
.sk i{position:absolute;top:0;bottom:0;background:${F.sanft};border-radius:2mm}
.sk b{position:absolute;top:-.4mm;width:3.8mm;height:3.8mm;margin-left:-1.9mm;border-radius:50%;background:${F.akzent}}
.karten{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.karte{border:.3mm solid #e6ddd5;border-top:1mm solid ${F.akzent};padding:3.5mm 4mm;break-inside:avoid;font-size:9pt}
.karte p{margin:0 0 1mm}.karte ul{margin:1mm 0 0;padding-left:4mm;color:${F.text}}
.klein{font-size:8pt;color:#6a6070;overflow-wrap:anywhere}li{margin-bottom:1mm}
</style></head><body>
<p class="marke">MY HEALTH &amp; BEAUTY</p>
<h1>Mini-Marktanalyse 2026:<br>30 Städte für ästhetische Praxen</h1>
<p class="lead">Wo treffen viele Google-Suchen auf wenige Praxen? Und wo haben die Menschen mehr Geld für Behandlungen, die sie selbst bezahlen?</p>
<div class="kasten"><p><b>Vorn liegen ${esc(aufzaehlung(vorn.map((e) => e.stadt)))}.</b></p><p>Diese ${vorn.length} Städte bleiben auch dann unter den ersten zehn, wenn wir mit anderen Annahmen rechnen. Im Mittelfeld sind die Abstände zu klein für eine genaue Reihenfolge.</p></div>
<table><thead><tr><th>Stadt</th><th style="text-align:left">Score und wahrscheinlicher Bereich (0 bis 100)</th><th>Score</th><th>Bereich</th></tr></thead><tbody>
${["vorn", "mitte", "hinten"].map((g) => `<tr class="g"><td colspan="4">${GRUPPEN[g].titel}</td></tr>${gruppe(g).map(balken).join("")}`).join("")}
</tbody></table>

<section class="seite"><h2>Die Städte, die vorn liegen</h2><div class="karten">
${vorn.map((e) => { const u = staerkenSchwaechen(e); return `<div class="karte"><h3>${esc(e.stadt)}: ${e.gerundet} Punkte (${e.von}–${e.bis})</h3><ul>
<li>${zahl(e.suchen)} Suchen im Monat, ${zahl(e.praxen)} gezählte Praxen</li><li>${zahl(e.jePraxis)} Suchen je Praxis</li><li>${zahl(e.einkommen)} € verfügbares Einkommen je Einwohner</li><li>${zahl(e.alter2564, 1)} % der Einwohner sind zwischen 25 und 64 Jahre alt</li></ul>
<p style="margin-top:2mm"><b>Stärken:</b> ${u.staerken.map((f) => f.name).join(", ") || "keine deutlichen"}</p><p><b>Schwächen:</b> ${u.schwaechen.map((f) => f.name).join(", ") || "keine deutlichen"}</p></div>`; }).join("")}
</div>
<div class="kasten"><p><b>Was der Vergleich nicht kann</b></p><ul>${GRENZEN.map((g) => `<li>${esc(g)}</li>`).join("")}</ul></div></section>

<section class="seite"><h2>Alle Werte</h2>
<table style="font-size:8pt"><thead><tr><th>Stadt</th><th>Einwohner</th><th>Suchen im Monat</th><th>Praxen</th><th>Suchen je Praxis</th><th>Suchen je 100.000</th><th>Einkommen €</th><th>25–64 %</th><th>Alter Ø</th><th>Arbeitslose %</th></tr></thead><tbody>
${alle.sort((a, b) => a.stadt.localeCompare(b.stadt, "de")).map((e) => `<tr><td>${esc(e.stadt)}</td><td>${zahl(e.einwohner)}</td><td>${zahl(e.suchen)}</td><td>${e.praxen}</td><td>${zahl(e.jePraxis)}</td><td>${zahl(e.je100k)}</td><td>${zahl(e.einkommen)}</td><td>${zahl(e.alter2564, 1)}</td><td>${zahl(e.ort.alter, 1)}</td><td>${zahl(e.ort.arbeitslos, 1)}</td></tr>`).join("")}
</tbody></table>
<p class="klein" style="margin-top:2mm">Das Einkommen gilt bei Aachen für die ganze Städteregion und bei Hannover für die ganze Region. Der Anteil der Arbeitslosen bezieht sich auf Beschäftigte und Arbeitslose am Wohnort zusammen und ist nicht die amtliche Arbeitslosenquote. Durchschnittsalter und Arbeitslose dienen der Einordnung und zählen nicht im Score.</p></section>

<section class="seite"><h2>So haben wir gerechnet</h2>
${FAKTOREN.map((f) => `<p><b>${f.name} (${f.gewicht} %):</b> ${esc(f.warum)}</p>`).join("")}
<p>Für jeden Faktor gibt es 0 bis 100 Punkte: 0 Punkte für die drei schwächsten der 30 Städte, 100 Punkte für die drei stärksten. Aus den Punkten und den Gewichten ergibt sich der Score. Die Gewichte haben wir selbst festgelegt.</p>
<p>Für den wahrscheinlichen Bereich rechnen wir 2.000-mal mit anderen Annahmen. Dabei nehmen wir für jede Stadt zufällig an, dass unsere Praxisliste 55 bis 85 % der Praxen enthält. Die Suchzahlen verändern wir um bis zu 15 %, jedes Gewicht um bis zu 50 %. Der Bereich enthält die mittleren 80 % der Ergebnisse. Vorn steht eine Stadt nur, wenn sie in mindestens 80 % der Durchläufe unter den ersten zehn liegt.</p>
<p>MY HEALTH &amp; BEAUTY betreibt selbst Praxen in ${aufzaehlung(studie.staedte.map((s) => s.stadt).sort((a, b) => a.localeCompare(b, "de")))}. Sie sind in den Praxiszahlen nicht enthalten. Unsere Kundenzahlen fließen nicht ein.</p>
<h2 style="margin-top:8mm">Quellen</h2><ul class="klein">${QUELLEN.map((q) => `<li>${esc(q.name)}. ${esc(q.url)}</li>`).join("")}</ul>
<div class="kasten"><p><b>Du planst eine eigene Praxis?</b></p><p>Unsere Praxissoftware bringt Termine, Fragebogen, Einwilligung, Fotos, Chargen und Rechnung in einer App zusammen. Wir arbeiten damit an unseren eigenen 9 Standorten.<br>www.myhealthandbeauty.com/praxissoftware-aesthetische-medizin</p></div></section>
</body></html>`;

const pfad = join(mkdtempSync(join(tmpdir(), "standort-")), "a.html");
writeFileSync(pfad, html.replace(/ %/g, "&nbsp;%").replace(/:50&nbsp;%/g, ":50%"));
mkdirSync(join(root, "public/standort-check"), { recursive: true });
const out = join(root, "public/standort-check/myhb-mini-marktanalyse-2026.pdf");
execFileSync(process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${out}`, `file://${pfad}`], { stdio: "ignore" });
console.log("PDF geschrieben:", out);
