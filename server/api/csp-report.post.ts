/**
 * Meldestelle fuer die Report-Only-CSP (myhb-os#3859).
 *
 * Browser schicken Verstoesse gegen `Content-Security-Policy-Report-Only`
 * hierher (altes Format `{"csp-report": {...}}` per report-uri und das
 * Reporting-API-Format `[{type: "csp-violation", body: {...}}]`). Es wird nur
 * eine knappe Zeile in die Vercel-Logs geschrieben: Direktive, Ursprung der
 * blockierten Quelle, Pfad der Seite - keine Query-Strings, keine Cookies.
 * Pro Instanz gedrosselt, damit eine laute Seite die Logs nicht flutet.
 */

const MAX_BODY = 16_384;
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 60;

let windowStart = 0;
let count = 0;

function originOf(value: unknown): string {
  const s = String(value ?? "");
  if (!s) return "-";
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) return s.slice(0, 40); // inline, eval, data ...
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:" || u.protocol === "wss:"
      ? u.origin
      : u.protocol;
  } catch {
    return s.slice(0, 40);
  }
}

function pathOf(value: unknown): string {
  try {
    return new URL(String(value)).pathname.slice(0, 200);
  } catch {
    return "-";
  }
}

export default defineEventHandler(async (event) => {
  setResponseStatus(event, 204);
  setHeader(event, "Cache-Control", "no-store");

  const length = Number(getRequestHeader(event, "content-length") || 0);
  if (length > MAX_BODY) return null;

  const now = Date.now();
  if (now - windowStart > WINDOW_MS) {
    windowStart = now;
    count = 0;
  }
  if (count >= MAX_PER_WINDOW) return null;

  let parsed: any;
  try {
    const raw = (await readRawBody(event, "utf8")) || "";
    if (raw.length > MAX_BODY) return null;
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  const reports: any[] = Array.isArray(parsed)
    ? parsed.filter((r) => r?.type === "csp-violation").map((r) => r.body)
    : parsed?.["csp-report"]
      ? [parsed["csp-report"]]
      : [];

  for (const r of reports.slice(0, 10)) {
    if (!r || typeof r !== "object" || count >= MAX_PER_WINDOW) continue;
    count++;
    const directive =
      r.effectiveDirective || r["effective-directive"] || r["violated-directive"] || "-";
    const blocked = originOf(r.blockedURL ?? r["blocked-uri"]);
    const page = pathOf(r.documentURL ?? r["document-uri"]);
    console.warn(
      `[csp-report] ${String(directive).slice(0, 40)} blocked=${blocked} page=${page}`,
    );
  }
  return null;
});
