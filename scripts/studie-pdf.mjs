#!/usr/bin/env node
// Baut das PDF zur Studie (bfroos/myhb-store#389) aus shared/studie2026.json,
// damit Seite und PDF dieselben Zahlen zeigen. Name und Dateiname stehen nur in
// der JSON (titel, reihe.name, pdf).
// Die Diagramme kommen aus shared/studieDiagramme.ts (dieselben wie auf
// der Seite; Node lädt die .ts-Datei per Type-Stripping, ab Node 23.6).
// Aufruf: node scripts/studie-pdf.mjs  (braucht Google Chrome unter macOS
// oder CHROME=/pfad/zu/chrome). Ergebnis: public + pdf aus der JSON
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { alleDiagramme, FARBEN } from "../shared/studieDiagramme.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const d = JSON.parse(readFileSync(join(root, "shared/studie2026.json"), "utf8"));
const G = alleDiagramme(d);
const de = (x) => String(x).replace(".", ",");
const komma = (x) => x.toFixed(1).replace(".", ",");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const url = `https://www.myhealthandbeauty.com${d.pfad}`;
const F = FARBEN;

const grafik = (g, note = "") =>
  `<figure class="grafik"><h3>${esc(g.titel)}</h3><p class="unter">${esc(g.unter)}</p>${g.svg}${note ? `<figcaption>${esc(note)}</figcaption>` : ""}</figure>`;
const kopf = (eyebrow, titel) => `<p class="eyebrow">${esc(eyebrow)}</p><h2>${esc(titel)}</h2>`;
const jp = d.suchenJePraxis;
const kombis = d.zonen.kombis.map((k) => `${k.name} (${k.anteil})`).join(", ");

const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>${esc(d.titel)}</title>
<style>
@page{size:A4;margin:16mm 15mm 18mm}
@page :first{margin:0}
*{-webkit-print-color-adjust:exact;print-color-adjust:exact;box-sizing:border-box}
body{font:10pt/1.5 -apple-system,"Helvetica Neue",Arial,sans-serif;color:${F.dunkel};margin:0}
svg text{font-family:-apple-system,"Helvetica Neue",Arial,sans-serif}
/* Titelseite */
.titel{height:297mm;background:${F.hell};padding:26mm 22mm 20mm;display:flex;flex-direction:column;break-after:page}
.marke{font-weight:700;letter-spacing:.14em;font-size:9pt}
.titel .eyebrow{margin-top:38mm}
.titel h1{font-size:44pt;line-height:1.02;letter-spacing:-1.5pt;margin:4mm 0 6mm;max-width:150mm}
.titel .lead{font-size:13pt;line-height:1.45;color:${F.text};max-width:140mm;margin:0}
.titel .luft{flex:1}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:7mm;margin-bottom:14mm}
.kpis div{border-top:1.2mm solid ${F.akzent};padding-top:4mm}
.kpis b{display:block;font-size:26pt;line-height:1;letter-spacing:-.8pt;margin-bottom:2mm}
.kpis span{font-size:9pt;color:${F.text};line-height:1.35;display:block}
.titel .klein{font-size:8.5pt;color:${F.text};border-top:.3mm solid ${F.sanft};padding-top:4mm;margin:0}
/* Inhalt */
.eyebrow{font-size:8pt;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:${F.akzent};margin:0 0 2mm}
h2{font-size:20pt;line-height:1.15;letter-spacing:-.4pt;margin:0 0 5mm;break-after:avoid}
.abschnitt{break-before:page}
.text{max-width:170mm;color:${F.text}}
.ergebnisse{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm 4mm}
.ergebnis{border-top:1mm solid ${F.akzent};background:#faf7f4;padding:2.5mm 3.5mm 2.5mm;break-inside:avoid}
.ergebnis b{display:block;font-size:17pt;line-height:1.05;color:${F.akzent};letter-spacing:-.4pt;margin-bottom:1.5mm}
.ergebnis h3{font-size:9.5pt;line-height:1.28;margin:0 0 1.2mm}
.ergebnis p{margin:0;font-size:8pt;line-height:1.36;color:${F.text}}
.raster{display:grid;grid-template-columns:1fr 1fr;gap:6mm;align-items:stretch}
.spalte{display:flex;flex-direction:column;gap:6mm}.spalte>.grafik{flex:1 0 auto}
.grafik{margin:0;border:.3mm solid #e6ddd5;border-radius:3mm;padding:4.5mm 4.5mm 4mm;break-inside:avoid;display:flex;flex-direction:column}
.grafik h3{font-size:11pt;margin:0 0 .5mm}
.grafik .unter{font-size:8pt;color:#7a7080;margin:0 0 3mm}
.grafik svg{display:block;width:100%;height:auto;overflow:visible}
figcaption{font-size:7.8pt;color:#7a7080;margin-top:auto;padding-top:2.5mm;line-height:1.4}
.mt{margin-top:6mm}
table{width:100%;border-collapse:collapse;font-size:8.6pt;break-inside:avoid;margin-bottom:2mm}
th,td{padding:1.4mm 2mm;border-bottom:.25mm solid #e3dcd6;text-align:right}
th:first-child,td:first-child{text-align:left}
thead th{background:${F.hell};font-weight:700}
.breit{max-width:none;font-size:8.6pt;line-height:1.4;margin:4mm 0 3mm}
table.eng{font-size:7.6pt;line-height:1.2}
table.eng td,table.eng th{padding:.3mm 2mm}
tr.summe td{font-weight:700;border-top:.4mm solid ${F.dunkel}}
table.text td,table.text th{text-align:left;vertical-align:top}
table.markt{font-size:7.1pt;line-height:1.25;max-width:none}
table.markt td{padding:.8mm 2mm}
.knapp{font-size:8.6pt;line-height:1.4;max-width:none;margin:4mm 0 3mm}.knapp p{margin:0 0 1.5mm}
.knapp~.klein{font-size:6.8pt;line-height:1.32;margin:1.6mm 0 0}
tr.gruppe td{font-weight:700;color:${F.akzent};padding-top:2.5mm}
h4{font-size:10.5pt;margin:6mm 0 2mm;break-after:avoid}
.klein{font-size:8pt;color:#6a6070}
.quelle{background:${F.hell};border-left:1.2mm solid ${F.akzent};padding:4mm 5mm;margin-top:6mm;break-inside:avoid}
.quellen{overflow-wrap:anywhere;line-height:1.45}
.methode p{margin:0 0 2mm;font-size:8.8pt;line-height:1.42;color:${F.text}}
</style></head><body>

<section class="titel">
<div class="marke">MY HEALTH &amp; BEAUTY</div>
<p class="eyebrow">Studienreihe · Ausgabe ${esc(d.stand)}</p>
<h1>${esc(d.titel)}</h1>
<p class="lead">${esc(d.untertitel)}.</p>
<div class="luft"></div>
<div class="kpis">
<div><b>${d.glowIndex.length}</b><span>Städte im Vergleich</span></div>
<div><b>${d.glowIndex.reduce((a, g) => a + g.suchen, 0).toLocaleString("de-DE")}</b><span>Google-Suchen im Monat</span></div>
<div><b>${d.praxenBundesweit.toLocaleString("de-DE")}</b><span>Praxen bundesweit gezählt</span></div>
<div><b>${d.kunden.toLocaleString("de-DE")}</b><span>Kunden in neun Städten</span></div>
</div>
<p class="klein">Grundlage: Google Keyword-Planer, Google Trends, Zahlen von Fachverbänden, eigene Zählung der Praxen und anonym ausgewertete Termine in den ärztlich geführten Praxen von MY HEALTH &amp; BEAUTY. ${esc(d.zitat)}, ${esc(url)}</p>
</section>

<section>
${kopf(`Ausgabe ${d.stand}`, "Die wichtigsten Ergebnisse 2026")}
<div class="ergebnisse">
${d.ergebnisse.map((e) => `<div class="ergebnis"><b>${esc(e.zahl)}</b><h3>${esc(e.titel)}</h3><p>${esc(e.text)}</p></div>`).join("")}
</div>
</section>

<section class="abschnitt">
${kopf("Nachfrage und Angebot", "Suchen und Praxen im Städtevergleich")}
<div class="raster">${grafik(G.glow)}${grafik(G.praxen)}</div>
<p class="text breit">Auf 100.000 Einwohner kommen in <b>${esc(d.glowIndex[0].stadt)}</b> ${d.glowIndex[0].wert} Google-Suchen im Monat nach Faltenbehandlung und aufgespritzten Lippen, so viele wie in keiner anderen der ${d.glowIndex.length} größten Städte. Gemessen an der Einwohnerzahl hat <b>${esc(d.praxisdichte[0].stadt)}</b> die meisten Praxen: ${komma(d.praxisdichte[0].wert)} je 100.000 Einwohner. Kleine Abstände sagen wenig aus, mehr dazu in der Methode.</p>
</section>

<section class="abschnitt">
${kopf("Nachfrage und Angebot", "Wo auf eine Praxis die meisten Suchen kommen")}
<div class="raster">${grafik(G.jePraxis)}<div class="text">
<p>Teilt man die Suchen durch die Zahl der Praxen, liegt <b>${esc(jp[0].stadt)}</b> vorn: Auf jede Praxis kommen ${komma(jp[0].wert)} Google-Suchen im Monat. Es folgen ${esc(jp[1].stadt)} (${komma(jp[1].wert)}) und ${esc(jp[2].stadt)} (${komma(jp[2].wert)}).</p>
<p>Am wenigsten Suchen je Praxis haben ${esc(jp.at(-3).stadt)} (${komma(jp.at(-3).wert)}), ${esc(jp.at(-2).stadt)} (${komma(jp.at(-2).wert)}) und ${esc(jp.at(-1).stadt)} (${komma(jp.at(-1).wert)}). Im Schnitt aller ${jp.length} Städte sind es ${komma(jp.reduce((a, p) => a + p.suchen, 0) / jp.reduce((a, p) => a + p.praxen, 0))}.</p>
<p>Das ist ein Hinweis, kein Urteil über eine Stadt: Nicht alle Praxen sind erfasst, unsere eigenen zählen nicht mit, und in Städten mit wenigen Praxen verändert schon eine weitere das Ergebnis deutlich.</p>
</div></div>
</section>

<section class="abschnitt">
${kopf("Suchtrend", "Wie sich das Interesse verändert")}
<div class="raster">${grafik(G.suchtrend)}${grafik(G.laender)}</div>
<div class="text mt">${d.suchtrend.text.map((x) => `<p>${esc(x)}</p>`).join("")}</div>
<table><thead><tr><th>Anteil an allen Google-Suchen, 2022 = 100</th>${d.suchtrend.jahre.map((j) => `<th>${j.jahr}</th>`).join("")}</tr></thead><tbody>
${[["Faltenbehandlung", "falten"], ["Lippen aufspritzen", "lippen"]].map(([n, k]) => `<tr><td>${n}</td>${d.suchtrend.jahre.map((j) => `<td>${Math.round((j[k] / d.suchtrend.jahre[0][k]) * 100)}</td>`).join("")}</tr>`).join("")}
</tbody></table>
<p class="klein">Quelle: Google Trends, Abruf 17.12.2026. Ein Jahr reicht von Dezember bis November. Die beiden Werte eines Jahres zeigen nicht, welcher Begriff häufiger gesucht wird.</p>
</section>

<section class="abschnitt">
${kopf("Markt", "Wie sich der Markt entwickelt")}
<div class="raster">${grafik(G.markt)}${grafik(G.marktWelt)}</div>
<div class="text knapp">${d.markt.text.map((x) => `<p>${esc(x)}</p>`).join("")}</div>
<table class="text markt"><thead><tr><th style="width:26%">Was gezählt wird</th><th style="width:17%">Art der Zahl</th><th style="width:26%">Wert</th><th>Veränderung</th><th>Quelle</th></tr></thead><tbody>
${[["Ästhetische Medizin", "Ästhetische Medizin"], ["Kosmetik", "Zum Vergleich: Kosmetik und Körperpflege, keine Medizin"]].map(([g, n]) => `<tr class="gruppe"><td colspan="5">${esc(n)}</td></tr>${d.markt.zeilen.filter((z) => z.gruppe === g).map((z) => `<tr><td>${esc(z.thema)}</td><td>${esc(z.art)}</td><td>${esc(z.wert)}</td><td>${esc(z.veraenderung)}</td><td>(${esc(z.quelle)})</td></tr>`).join("")}`).join("")}
</tbody></table>
<p class="klein">${esc(d.markt.widersprueche)}</p>
<p class="klein quellen"><b>Quellen:</b><br>${d.markt.quellen.map((q, i) => `(${i + 1}) ${esc(q.name)}, ${esc(q.url)}`).join("<br>")}</p>
</section>

<section class="abschnitt">
${kopf("Die Städte", "Männeranteil und Alter je Stadt")}
<div class="raster">${grafik(G.maenner)}${grafik(G.alter)}</div>
<div class="mt">${kopf("Frauen und Männer", "Frauen und Männer im Vergleich")}</div>
<div class="raster">${grafik(G.fm)}${grafik(G.alterBeh)}</div>
</section>

<section class="abschnitt">
${kopf("Behandlungen", "Was behandelt wird")}
<div class="raster">
${grafik(G.behandlungen, `Anteil an ${d.behandlungen.termine.toLocaleString("de-DE")} abgeschlossenen Terminen. Ein Termin kann mehrere Behandlungen enthalten.`)}
<div class="spalte">
${grafik(G.zonen, `Anteil an ${d.zonen.termine.toLocaleString("de-DE")} Terminen mit dokumentierten Zonen. Häufigste Kombinationen: ${kombis}.`)}
${grafik(G.hyaluron, "Aus dem verwendeten Präparat abgeleitet, daher eine Näherung.")}
</div>
</div>
</section>

<section class="abschnitt">
${kopf("Einordnung", "Im Vergleich mit anderen Erhebungen")}
<div class="raster">${grafik(G.vergleich)}<div><p class="text">${esc(d.einordnung.text)}</p>
<p class="klein quellen"><b>Quellen:</b><br>${d.einordnung.quellen.map((q, i) => `(${i + 1}) ${esc(q.name)}, ${esc(q.url)}`).join("<br>")}</p></div></div>
<table class="text mt"><thead><tr><th style="width:22%">Thema</th><th style="width:44%">Andere Erhebungen</th><th>${esc(d.reihe.name)}</th></tr></thead><tbody>
${d.einordnung.zeilen.map((z) => `<tr><td><b>${esc(z.thema)}</b></td><td>${esc(z.andere)}</td><td>${esc(z.wir)}</td></tr>`).join("")}
</tbody></table>
</section>

<section class="abschnitt">
${kopf("Anhang", "Alle Zahlen als Tabellen")}
<h4>Tabelle 1: Kunden je Stadt</h4>
<table><thead><tr><th>Stadt</th><th>Kunden</th><th>Männer</th><th>Alter (Median)</th><th>unter 30</th><th>ab 50</th></tr></thead><tbody>
${d.staedte.map((s) => `<tr><td>${esc(s.stadt)}</td><td>${s.kunden.toLocaleString("de-DE")}</td><td>${de(s.maenner)} %</td><td>${de(s.median)}</td><td>${s.unter30} %</td><td>${s.ab50} %</td></tr>`).join("")}
<tr class="summe"><td>Alle</td><td>${d.kunden.toLocaleString("de-DE")}</td><td>${de(d.gesamt.maenner)} %</td><td>${d.gesamt.median}</td><td>${d.gesamt.unter30} %</td><td>${d.gesamt.ab50} %</td></tr>
</tbody></table>
<h4>Tabelle 2: Frauen und Männer im Vergleich</h4>
<table><thead><tr><th>Merkmal</th><th>Frauen</th><th>Männer</th></tr></thead><tbody>
${d.geschlecht.map((g) => `<tr><td>${esc(g.merkmal)}</td><td>${esc(g.frauen)}</td><td>${esc(g.maenner)}</td></tr>`).join("")}
</tbody></table>
<h4>Tabelle 3: Frauen (F) und Männer (M) je Stadt</h4>
<table><thead><tr><th>Stadt</th><th>Faltenbeh. F</th><th>M</th><th>Hyaluron F</th><th>M</th><th>Alter Faltenbeh. F</th><th>M</th></tr></thead><tbody>
${d.stadtGeschlecht.map((s) => { const k = s.klein ? "*" : ""; return `<tr><td>${esc(s.stadt)}</td><td>${s.faltenF} %</td><td>${s.faltenM} %${k}</td><td>${s.hyaF} %</td><td>${s.hyaM} %${k}</td><td>${de(s.alterF)}</td><td>${de(s.alterM)}${k}</td></tr>`; }).join("")}
</tbody></table>
<p class="klein">Anteile = Anteil an allen Terminen der Gruppe. * weniger als 40 Männer mit Termin in dieser Stadt, Wert schwankt stark.</p>
<h4>Tabelle 4: Die häufigsten Behandlungen</h4>
<table><thead><tr><th>Behandlung</th><th>alle</th><th>Frauen</th><th>Männer</th></tr></thead><tbody>
${d.behandlungen.zeilen.map((b) => `<tr><td>${esc(b.name)}</td><td>${esc(b.alle)}</td><td>${esc(b.frauen)}</td><td>${esc(b.maenner)}</td></tr>`).join("")}
</tbody></table>
<p class="klein">Anteil an ${d.behandlungen.termine.toLocaleString("de-DE")} abgeschlossenen Terminen. Ein Termin kann mehrere Behandlungen enthalten.</p>
<h4>Tabelle 5: Behandelte Zonen und Hyaluron-Bereiche</h4>
<table><thead><tr><th>Zone (Faltenbehandlung mit Muskelrelaxans)</th><th>alle</th><th>Frauen</th><th>Männer</th></tr></thead><tbody>
${d.zonen.zeilen.map((z) => `<tr><td>${esc(z.name)}</td><td>${esc(z.alle)}</td><td>${esc(z.frauen)}</td><td>${esc(z.maenner)}</td></tr>`).join("")}
</tbody></table>
<p class="klein">Anteil an ${d.zonen.termine.toLocaleString("de-DE")} Terminen mit dokumentierten Zonen. Häufigste Kombinationen: ${esc(kombis)}.</p>
<table><thead><tr><th>Hyaluron: Bereich</th><th>Anteil</th></tr></thead><tbody>
${d.hyaluronOrte.map((h) => `<tr><td>${esc(h.ort)}</td><td>${esc(h.anteil)}</td></tr>`).join("")}
</tbody></table>
<h4>Suchen und Praxen in den ${d.glowIndex.length} größten Städten</h4>
<table class="eng"><thead><tr><th>Stadt</th><th>Einwohner</th><th>Suchen im Monat</th><th>je 100.000</th><th>Praxen</th><th>je 100.000</th><th>Suchen je Praxis</th></tr></thead><tbody>
${d.glowIndex.map((g) => { const p = d.praxisdichte.find((x) => x.stadt === g.stadt); return `<tr><td>${esc(g.stadt)}</td><td>${g.einwohner.toLocaleString("de-DE")}</td><td>${g.suchen.toLocaleString("de-DE")}</td><td>${g.wert}</td><td>${p.praxen}</td><td>${komma(p.wert)}</td><td>${komma(jp.find((x) => x.stadt === g.stadt).wert)}</td></tr>`; }).join("")}
</tbody></table>
</section>

<section class="abschnitt methode">
${kopf("Methode", "So haben wir gezählt")}
${d.methode.map((m) => `<p>${esc(m)}</p>`).join("")}
<div class="quelle"><b>So zitieren Sie die Studie:</b> ${esc(d.zitat)}, ${esc(url)}<br>
Alle Zahlen und Tabellen dürfen mit Quellenangabe frei verwendet werden.<br>
Pressekontakt: ${esc(d.kontakt.name)}, ${esc(d.kontakt.mail)}</div>
</section>
</body></html>`;

const tmp = mkdtempSync(join(tmpdir(), "studie-"));
const htmlPfad = join(tmp, "report.html");
writeFileSync(htmlPfad, html.replace(/ %/g, "&nbsp;%"));
mkdirSync(join(root, "public/studie"), { recursive: true });
const out = join(root, "public", d.pdf);
const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${out}`, `file://${htmlPfad}`], { stdio: "inherit" });
console.log("PDF geschrieben:", out, "| HTML:", htmlPfad);
