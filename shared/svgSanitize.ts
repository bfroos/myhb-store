/**
 * SVG-Bereinigung fuer Icons aus dem CMS (myhb-os#3859).
 *
 * Die Bloecke rendern `icon.iconData` per v-html in ein <g>. Damit dort nur
 * Zeichnung ankommt, baut diese Funktion das SVG aus einer Allowlist neu auf:
 *  - eigener, strikter Tokenizer; was nicht in die erwartete Form passt
 *    (CDATA, ungueltige Tags, falsch verschachtelt), ergibt "" (fail closed),
 *  - nur bekannte Zeichen-Elemente; alles andere faellt samt Inhalt weg
 *    (script, style, foreignObject, a, image, animate, iframe ...),
 *  - nur bekannte Darstellungs-Attribute; on*, style, href auf fremde Ziele,
 *    url(...) ausser url(#id) fallen weg,
 *  - Ausgabe kanonisch: Werte in "..." mit &, <, >, " maskiert, Text
 *    maskiert. Was der Browser parst, ist genau das, was hier geprueft wurde.
 *
 * Bewusst ohne DOM (jsdom/DOMPurify): laeuft im Strapi-Proxy auf Vercel, die
 * Icons sind kleine Fragmente (<path .../>, <g>), und ein schlanker
 * Allowlist-Neuaufbau braucht weder Abhaengigkeit noch Kaltstartzeit.
 * Echte Icons (Iconify, fill/stroke/d) bleiben Byte fuer Byte gleich.
 */

const MAX_INPUT = 100_000;

const ELEMENTS = new Set([
  "svg", "g", "path", "circle", "ellipse", "line", "polyline", "polygon", "rect",
  "defs", "symbol", "use", "title", "desc", "text", "tspan",
  "linearGradient", "radialGradient", "stop", "clipPath", "mask", "pattern",
  "marker",
]);

const ATTRIBUTES = new Set([
  "id", "class", "d", "x", "y", "x1", "x2", "y1", "y2", "cx", "cy", "r", "rx", "ry",
  "width", "height", "points", "viewBox", "preserveAspectRatio", "transform",
  "fill", "fill-opacity", "fill-rule", "clip-rule", "clip-path", "clipPathUnits",
  "mask", "maskUnits", "maskContentUnits", "opacity",
  "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit",
  "stroke-dasharray", "stroke-dashoffset", "stroke-opacity", "vector-effect",
  "color", "display", "visibility", "overflow",
  "offset", "stop-color", "stop-opacity", "gradientUnits", "gradientTransform",
  "spreadMethod", "fx", "fy", "fr",
  "patternUnits", "patternContentUnits", "patternTransform",
  "markerWidth", "markerHeight", "markerUnits", "refX", "refY", "orient",
  "marker-start", "marker-mid", "marker-end",
  "font-family", "font-size", "font-weight", "font-style", "text-anchor",
  "dominant-baseline", "letter-spacing", "dx", "dy",
  "pathLength", "role", "aria-hidden", "aria-label", "focusable",
  "xmlns", "xmlns:xlink", "version",
  "href", "xlink:href",
]);

const TEXT_ONLY = new Set(["title", "desc"]);

// Attribute, die nur auf Elemente im selben Icon zeigen duerfen.
const FRAGMENT_ONLY = new Set(["href", "xlink:href"]);
const FRAGMENT = /^#[A-Za-z0-9_.:-]{1,100}$/;
const NAMESPACES: Record<string, string> = {
  xmlns: "http://www.w3.org/2000/svg",
  "xmlns:xlink": "http://www.w3.org/1999/xlink",
};
// url(...) nur als Verweis ins Icon (Verlauf, Maske, Clip).
const URL_REF = /url\(\s*(['"]?)([^)'"]*)\1\s*\)/gi;
const SCRIPTY = /(?:javascript|vbscript|data)\s*:/i;

// Sticky (y): ab lastIndex lesen, ohne den Rest der Eingabe zu kopieren.
const OPEN_NAME = /<([A-Za-z][A-Za-z0-9:_-]*)/y;
const CLOSE_TAG = /<\/([A-Za-z][A-Za-z0-9:_-]*)\s*>/y;
const ATTR = /\s+([A-Za-z_:][A-Za-z0-9_:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/y;
const TAG_END = /\s*(\/?)>/y;
const XML_DECL = /<\?xml[\s?]/iy;
const DOCTYPE = /<!DOCTYPE[\s>]/iy;

function at(re: RegExp, s: string, i: number): RegExpExecArray | null {
  re.lastIndex = i;
  return re.exec(s);
}

function escapeText(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function escapeAttr(s: string): string {
  return escapeText(s).replace(/"/g, "&quot;");
}

function allowedValue(name: string, value: string): boolean {
  if (FRAGMENT_ONLY.has(name)) return FRAGMENT.test(value);
  if (name in NAMESPACES) return value === NAMESPACES[name];
  if (SCRIPTY.test(value)) return false;
  for (const m of value.matchAll(URL_REF)) {
    if (!FRAGMENT.test(m[2]!.trim())) return false;
  }
  // Ein url( ohne passende Form (z. B. ohne Klammer zu) nicht durchlassen.
  const urls = value.match(/url\s*\(/gi)?.length ?? 0;
  const ok = [...value.matchAll(URL_REF)].length;
  return urls === ok;
}

interface Node {
  name: string;
  attrs: [string, string][];
  children: (Node | string)[];
  keep: boolean;
}

function serialize(nodes: (Node | string)[]): string {
  let out = "";
  for (const n of nodes) {
    if (typeof n === "string") {
      out += escapeText(n);
      continue;
    }
    if (!n.keep) continue;
    // title/desc sind im HTML-Parser Integrationspunkte (Inhalt wird als
    // HTML gelesen): dort nur Text.
    const children = TEXT_ONLY.has(n.name)
      ? n.children.filter((c) => typeof c === "string")
      : n.children;
    const attrs = n.attrs.map(([k, v]) => ` ${k}="${escapeAttr(v)}"`).join("");
    const inner = serialize(children);
    out += inner ? `<${n.name}${attrs}>${inner}</${n.name}>` : `<${n.name}${attrs}/>`;
  }
  return out;
}

/**
 * Gibt das bereinigte SVG(-Fragment) zurueck, bei unlesbarer Eingabe "".
 */
export function sanitizeSvg(input: unknown): string {
  if (typeof input !== "string" || input === "") return "";
  if (input.length > MAX_INPUT) return "";

  const root: Node = { name: "#root", attrs: [], children: [], keep: true };
  const stack: Node[] = [root];
  let i = 0;
  const s = input;

  while (i < s.length) {
    const lt = s.indexOf("<", i);
    if (lt === -1) {
      stack[stack.length - 1]!.children.push(s.slice(i));
      break;
    }
    if (lt > i) stack[stack.length - 1]!.children.push(s.slice(i, lt));
    i = lt;

    if (s.startsWith("<!--", i)) {
      const end = s.indexOf("-->", i + 4);
      if (end === -1) return "";
      i = end + 3;
      continue;
    }
    // XML-Deklaration und DOCTYPE einer ganzen SVG-Datei ueberspringen.
    if (at(XML_DECL, s, i)) {
      const end = s.indexOf("?>", i);
      if (end === -1) return "";
      i = end + 2;
      continue;
    }
    if (at(DOCTYPE, s, i)) {
      const end = s.indexOf(">", i);
      // Interne DTD-Teilmenge ([...], Entities) nicht zulassen.
      if (end === -1 || s.slice(i, end).includes("[")) return "";
      i = end + 1;
      continue;
    }

    const close = at(CLOSE_TAG, s, i);
    if (close) {
      const top = stack[stack.length - 1]!;
      if (stack.length === 1 || top.name !== close[1]) return "";
      stack.pop();
      i += close[0].length;
      continue;
    }

    const open = at(OPEN_NAME, s, i);
    if (!open) return ""; // "<" ohne gueltigen Tag, CDATA, "<?" ...
    const name = open[1]!;
    let j = i + open[0].length;
    const attrs: [string, string][] = [];
    const seen = new Set<string>();
    for (;;) {
      const end = at(TAG_END, s, j);
      if (end) {
        j += end[0].length;
        const parent = stack[stack.length - 1]!;
        const node: Node = {
          name,
          attrs,
          children: [],
          keep: parent.keep && ELEMENTS.has(name),
        };
        parent.children.push(node);
        if (!end[1]) stack.push(node);
        break;
      }
      const a = at(ATTR, s, j);
      if (!a) return "";
      j += a[0].length;
      const key = a[1]!;
      const value = a[2] ?? a[3] ?? a[4] ?? "";
      if (seen.has(key)) continue; // wie der Browser: der erste zaehlt
      seen.add(key);
      if (ATTRIBUTES.has(key) && allowedValue(key, value)) attrs.push([key, value]);
    }
    i = j;
  }

  // Nicht geschlossene Elemente: als geschlossen behandeln (Ausgabe ist
  // ohnehin vollstaendig neu aufgebaut).
  return serialize(root.children);
}

/**
 * Bereinigt jedes `iconData` in einer Strapi-Antwort (Icon-Hub-Feld der
 * Bloecke). Liefert eine Kopie nur dort, wo sich etwas aendert.
 */
export function sanitizeIconDataDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    let changed = false;
    const out = value.map((item) => {
      const next = sanitizeIconDataDeep(item);
      if (next !== item) changed = true;
      return next;
    });
    return (changed ? out : value) as T;
  }
  if (value === null || typeof value !== "object") return value;
  let out: Record<string, unknown> | null = null;
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    const next =
      key === "iconData" && typeof item === "string"
        ? sanitizeSvg(item)
        : sanitizeIconDataDeep(item);
    if (next !== item) {
      out ??= { ...(value as Record<string, unknown>) };
      out[key] = next;
    }
  }
  return (out ?? value) as T;
}
