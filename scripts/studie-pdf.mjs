#!/usr/bin/env node
// Baut das PDF zum Ästhetik-Report 2026 (bfroos/myhb-store#389) aus
// shared/aesthetikReport2026.json, damit Seite und PDF dieselben Zahlen zeigen.
// Aufruf: node scripts/studie-pdf.mjs  (braucht Google Chrome unter macOS
// oder CHROME=/pfad/zu/chrome). Ergebnis: public/studie/myhb-aesthetik-report-2026.pdf
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const d = JSON.parse(readFileSync(join(root, "shared/aesthetikReport2026.json"), "utf8"));
const de = (x) => String(x).replace(".", ",");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const url = `https://www.myhealthandbeauty.com${d.pfad}`;

const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>${esc(d.titel)}</title>
<style>
@page{size:A4;margin:18mm 16mm 20mm}
body{font:10.5pt/1.5 -apple-system,"Helvetica Neue",Arial,sans-serif;color:#1d1d1f;margin:0}
.marke{font-weight:700;letter-spacing:.08em;font-size:9pt;color:#6b5a4e}
h1{font-size:28pt;line-height:1.1;margin:6mm 0 3mm}
h2{font-size:15pt;margin:9mm 0 3mm;break-after:avoid}
.lead{font-size:12pt;color:#444;margin:0 0 6mm}
.fakten{display:flex;gap:4mm;margin:0 0 6mm}
.fakten div{flex:1;background:#f4efe9;border-radius:3mm;padding:3mm 4mm}
.fakten b{display:block;font-size:16pt}
.ergebnis{display:flex;gap:4mm;border-top:1px solid #ddd;padding:3mm 0;break-inside:avoid}
.ergebnis b{font-size:18pt;min-width:24mm;color:#6b5a4e}
.ergebnis h3{margin:0 0 1mm;font-size:11pt}
.ergebnis p{margin:0}
table{width:100%;border-collapse:collapse;font-size:9.5pt;break-inside:avoid}
th,td{padding:1.6mm 2mm;border-bottom:1px solid #e3e3e3;text-align:right}
th:first-child,td:first-child{text-align:left}
th{background:#f4efe9;font-weight:600}
.klein{font-size:8.5pt;color:#666}
.quelle{background:#f4efe9;border-radius:3mm;padding:4mm;margin-top:6mm}
.seite{break-before:page}
table.text td{text-align:left;vertical-align:top}
table.text th{text-align:left}
</style></head><body>
<div class="marke">MY HEALTH &amp; BEAUTY</div>
<h1>${esc(d.titel)}</h1>
<p class="lead">${esc(d.untertitel)}. Stand: ${esc(d.stand)}.</p>
<div class="fakten">
<div><b>${d.kunden.toLocaleString("de-DE")}</b>Kunden ausgewertet</div>
<div><b>${d.staedte.length}</b>Städte</div>
<div><b>${de(d.gesamt.maenner)} %</b>Männer insgesamt</div>
<div><b>${d.gesamt.median}</b>Jahre Einstiegsalter (Median)</div>
</div>
<h2>Die wichtigsten Ergebnisse</h2>
${d.ergebnisse.map((e) => `<div class="ergebnis"><b>${esc(e.zahl)}</b><div><h3>${esc(e.titel)}</h3><p>${esc(e.text)}</p></div></div>`).join("")}
<h2>Tabelle 1: Kunden je Stadt</h2>
<table><thead><tr><th>Stadt</th><th>Kunden</th><th>Männer</th><th>Alter (Median)</th><th>unter 30</th><th>ab 50</th></tr></thead><tbody>
${d.staedte.map((s) => `<tr><td>${esc(s.stadt)}</td><td>${s.kunden.toLocaleString("de-DE")}</td><td>${de(s.maenner)} %</td><td>${de(s.median)}</td><td>${s.unter30} %</td><td>${s.ab50} %</td></tr>`).join("")}
<tr><th>Alle</th><th>${d.kunden.toLocaleString("de-DE")}</th><th>${de(d.gesamt.maenner)} %</th><th>${d.gesamt.median}</th><th>${d.gesamt.unter30} %</th><th>${d.gesamt.ab50} %</th></tr>
</tbody></table>
<div class="seite"></div>
<h2>Tabelle 2: Frauen und Männer im Vergleich</h2>
<table><thead><tr><th>Merkmal</th><th>Frauen</th><th>Männer</th></tr></thead><tbody>
${d.geschlecht.map((g) => `<tr><td>${esc(g.merkmal)}</td><td>${esc(g.frauen)}</td><td>${esc(g.maenner)}</td></tr>`).join("")}
</tbody></table>
<h2>Tabelle 3: Frauen (F) und Männer (M) je Stadt</h2>
<table><thead><tr><th>Stadt</th><th>Faltenbeh. F</th><th>M</th><th>Hyaluron F</th><th>M</th><th>Alter Faltenbeh. F</th><th>M</th></tr></thead><tbody>
${d.stadtGeschlecht.map((s) => { const k = s.klein ? "*" : ""; return `<tr><td>${esc(s.stadt)}</td><td>${s.faltenF} %</td><td>${s.faltenM} %${k}</td><td>${s.hyaF} %</td><td>${s.hyaM} %${k}</td><td>${de(s.alterF)}</td><td>${de(s.alterM)}${k}</td></tr>`; }).join("")}
</tbody></table>
<p class="klein">Anteile = Anteil an allen Terminen der Gruppe. * weniger als 40 Männer mit Termin in dieser Stadt, Wert schwankt stark.</p>
<h2>Tabelle 4: Die häufigsten Behandlungen</h2>
<table><thead><tr><th>Behandlung</th><th>alle</th><th>Frauen</th><th>Männer</th></tr></thead><tbody>
${d.behandlungen.zeilen.map((b) => `<tr><td>${esc(b.name)}</td><td>${esc(b.alle)}</td><td>${esc(b.frauen)}</td><td>${esc(b.maenner)}</td></tr>`).join("")}
</tbody></table>
<p class="klein">Anteil an ${d.behandlungen.termine.toLocaleString("de-DE")} abgeschlossenen Terminen. Ein Termin kann mehrere Behandlungen enthalten.</p>
<h2>Tabelle 5: Behandelte Zonen und Hyaluron-Bereiche</h2>
<table><thead><tr><th>Zone (Faltenbehandlung mit Muskelrelaxans)</th><th>alle</th><th>Frauen</th><th>Männer</th></tr></thead><tbody>
${d.zonen.zeilen.map((z) => `<tr><td>${esc(z.name)}</td><td>${esc(z.alle)}</td><td>${esc(z.frauen)}</td><td>${esc(z.maenner)}</td></tr>`).join("")}
</tbody></table>
<p class="klein">Anteil an ${d.zonen.termine.toLocaleString("de-DE")} Terminen mit dokumentierten Zonen. Häufigste Kombinationen: ${esc(d.zonen.kombis.map((k) => `${k.name} (${k.anteil})`).join(", "))}.</p>
<table><thead><tr><th>Hyaluron: Bereich</th><th>Anteil</th></tr></thead><tbody>
${d.hyaluronOrte.map((h) => `<tr><td>${esc(h.ort)}</td><td>${esc(h.anteil)}</td></tr>`).join("")}
</tbody></table>
<h2>Tabelle 6: Im Vergleich mit anderen Erhebungen</h2>
<p>${esc(d.einordnung.text)}</p>
<table class="text"><thead><tr><th>Thema</th><th>Andere Erhebungen</th><th>${esc(d.reihe.name)}</th></tr></thead><tbody>
${d.einordnung.zeilen.map((z) => `<tr><td><b>${esc(z.thema)}</b></td><td>${esc(z.andere)}</td><td>${esc(z.wir)}</td></tr>`).join("")}
</tbody></table>
<p class="klein"><b>Quellen:</b> ${d.einordnung.quellen.map((q, i) => `(${i + 1}) ${esc(q.name)}, ${esc(q.url)}`).join("<br>")}</p>
<h2>Methode</h2>
${d.methode.map((m) => `<p>${esc(m)}</p>`).join("")}
<div class="quelle"><b>So zitieren Sie die Studie:</b> ${esc(d.zitat)}, ${esc(url)}<br>
Pressekontakt: ${esc(d.kontakt.name)}, ${esc(d.kontakt.mail)}</div>
</body></html>`;

const tmp = mkdtempSync(join(tmpdir(), "studie-"));
const htmlPfad = join(tmp, "report.html");
writeFileSync(htmlPfad, html.replace(/ %/g, "&nbsp;%"));
mkdirSync(join(root, "public/studie"), { recursive: true });
const out = join(root, "public", d.pdf);
const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${out}`, `file://${htmlPfad}`], { stdio: "inherit" });
console.log("PDF geschrieben:", out);
