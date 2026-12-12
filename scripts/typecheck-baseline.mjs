#!/usr/bin/env node
// Typpruefung mit Baseline (myhb-app/myhb-os#3861).
//
// Fuehrt `vue-tsc -b` ueber die von Nuxt erzeugten tsconfigs aus (.nuxt/
// tsconfig.{app,server,shared,node}.json, referenziert aus tsconfig.json) und
// vergleicht die Fehler je Datei mit scripts/typecheck-baseline.json.
//
//   npm run typecheck              pruefen (CI)
//   npm run typecheck -- --update  Baseline auf den Ist-Stand setzen
//
// Scheitert, wenn eine Datei mehr Fehler hat als in der Baseline oder eine
// Datei ohne Eintrag Fehler bekommt. Hat eine Datei weniger Fehler, gibt es
// nur einen Hinweis, die Baseline mit --update zu senken. Die Baseline darf
// also nur sinken.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const baselinePath = join(root, "scripts", "typecheck-baseline.json");
const update = process.argv.includes("--update");
const bin = (name) => join(root, "node_modules", ".bin", name);

if (!existsSync(join(root, ".nuxt", "tsconfig.app.json"))) {
  console.log("[typecheck] .nuxt fehlt, fuehre nuxt prepare aus ...");
  const prep = spawnSync(bin("nuxt"), ["prepare"], { cwd: root, stdio: "inherit" });
  if (prep.status !== 0) process.exit(prep.status ?? 1);
}

const started = Date.now();
// --force: tsbuildinfo-Cache ignorieren, damit immer alle Fehler gemeldet werden.
const run = spawnSync(bin("vue-tsc"), ["-b", "--force", "--noEmit", "--pretty", "false"], {
  cwd: root,
  encoding: "utf8",
  maxBuffer: 64 * 1024 * 1024,
});
const output = `${run.stdout ?? ""}${run.stderr ?? ""}`;
const seconds = ((Date.now() - started) / 1000).toFixed(1);

// Zeilen wie: app/x.vue(12,3): error TS2532: Object is possibly 'undefined'.
const lineRe = /^(.+?)\((\d+),(\d+)\): error (TS\d+): /;
const current = {};
const byCode = {};
let total = 0;
// Dateien aus shared/ werden von mehreren tsconfigs geprueft und melden dann
// denselben Fehler mehrfach. Jeder Fehler (Datei, Zeile, Spalte, Code) zaehlt einmal.
const seen = new Set();
for (const line of output.split("\n")) {
  const m = line.match(lineRe);
  if (!m || seen.has(line)) continue;
  seen.add(line);
  const file = relative(root, resolve(root, m[1])).split("\\").join("/");
  current[file] = (current[file] ?? 0) + 1;
  byCode[m[4]] = (byCode[m[4]] ?? 0) + 1;
  total++;
}

// vue-tsc ohne erkennbare Fehlerzeilen, aber mit Exit != 0: Konfig-/Absturzfehler.
if (run.status !== 0 && total === 0) {
  console.error(output || run.error?.message || "vue-tsc ist ohne Ausgabe gescheitert");
  process.exit(run.status ?? 1);
}

const sorted = (obj) =>
  Object.fromEntries(Object.entries(obj).sort(([a], [b]) => a.localeCompare(b)));

const codes = Object.entries(byCode)
  .sort((a, b) => b[1] - a[1])
  .map(([c, n]) => `${c}×${n}`)
  .join(", ");
console.log(`[typecheck] vue-tsc: ${total} Fehler in ${Object.keys(current).length} Dateien (${seconds}s)${codes ? ` – ${codes}` : ""}`);

if (update) {
  writeFileSync(baselinePath, `${JSON.stringify(sorted(current), null, 2)}\n`);
  console.log(`[typecheck] Baseline geschrieben: ${relative(root, baselinePath)} (${total} Fehler)`);
  process.exit(0);
}

if (!existsSync(baselinePath)) {
  console.error("[typecheck] Keine Baseline. Einmal `npm run typecheck -- --update` ausfuehren.");
  process.exit(1);
}
const baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
const baselineTotal = Object.values(baseline).reduce((a, b) => a + b, 0);

const worse = [];
const better = [];
for (const file of new Set([...Object.keys(baseline), ...Object.keys(current)])) {
  const was = baseline[file] ?? 0;
  const now = current[file] ?? 0;
  if (now > was) worse.push({ file, was, now });
  else if (now < was) better.push({ file, was, now });
}

if (worse.length) {
  console.error("\n[typecheck] Mehr Typfehler als in der Baseline:");
  for (const { file, was, now } of worse) console.error(`  ${file}: ${was} -> ${now}`);
  console.error("\nBetroffene Fehler:");
  const files = new Set(worse.map((w) => w.file));
  for (const line of output.split("\n")) {
    const m = line.match(lineRe);
    if (m && files.has(relative(root, resolve(root, m[1])).split("\\").join("/"))) console.error(`  ${line}`);
  }
  console.error("\nBitte die neuen Fehler beheben. Die Baseline (scripts/typecheck-baseline.json) darf nur sinken.");
  process.exit(1);
}

if (better.length) {
  console.log("\n[typecheck] Weniger Fehler als in der Baseline – bitte senken mit `npm run typecheck -- --update`:");
  for (const { file, was, now } of better) console.log(`  ${file}: ${was} -> ${now}`);
}
console.log(`[typecheck] OK (${total} von ${baselineTotal} erlaubten Fehlern).`);
