/**
 * "20 % Neukundenrabatt" in Strapi-Texten durch das Startguthaben ersetzen
 * (Benjamin 16.12.2026: "überall raus und durch 25 EUR startguthaben ersetzen").
 *
 * Laeuft zentral im Strapi-Proxy, www und go. So trifft es auch Texte, die
 * spaeter noch einmal mit 20 % gespeichert werden. Kundenbewertungen bleiben
 * Wort fuer Wort, dort nennt z. B. eine Kundin ihre 20 %.
 */
import { formatEuroCent, newCustomerPriceCent } from "./newCustomerOffer.ts";

const P = "(?:20[\\s\\u00a0\\u202f]*%|\\{\\{\\s*newsletterDiscountPercentage\\s*\\}\\}[\\s\\u00a0]*%?)";
const DE_NEU = "(?:Neukund(?:innen|en)(?:\\s+und\\s+Neukunden)?|neue\\s+Kunden)";
const re = (s: string) => new RegExp(s, "gi");

const REGELN: ReadonlyArray<readonly [RegExp, string]> = [
  [re(`dank\\s+${P}\\s*Neukunden-?\\s?rabatt`), "mit 25 € Startguthaben"],
  [re(`${P}\\s*(?:Willkommens-?)?Rabatt\\s+f(?:ü|ue)r\\s+${DE_NEU}`), "25 € Startguthaben für Neukunden"],
  [re(`${P}\\s*Neukunden-?\\s?(?:rabatt|aktion|vorteil)(?=\\s+(?:sichern|holen))`), "25 € Startguthaben"],
  [re(`${P}\\s*Neukunden-?\\s?(?:rabatt|aktion|vorteil)`), "25 € Startguthaben für Neukunden"],
  [re(`${P}\\s*Rabatt\\s+auf\\s+(dein|ihr|die\\s+erst)`), "25 € Startguthaben für $1"],
  [re(`${P}\\s*(?:Rabatt|Discount(?!\\s))`), "25 € Startguthaben"],
  [re(`${P}\\s*discount\\s+for\\s+(?:all\\s+)?new\\s+customers`), "€25 welcome credit for new customers"],
  [re(`${P}\\s*(?:new[- ]customer\\s+)?discount`), "€25 welcome credit"],
  [re(`${P}\\s*off\\s+your\\s+first\\s+treatment`), "€25 credit for your first treatment"],
  [re(`${P}\\s*off\\b`), "€25 welcome credit"],
  [re(`${P}\\s*(?:nieuwe-?klanten)?korting`), "€ 25 welkomsttegoed"],
  [re(`${P}\\s*de\\s+(?:réduction|remise|rabais)`), "25 € de crédit de bienvenue"],
  [/(?:%\s?20|20\s?%)(?:['’]?(?:lik|lık))?\s*(?:yeni müşteri\s+)?indirim(?:i(?!\p{L}))?/giu, "25 € hoş geldin bakiyesi"],
  [/خصم\s*(?:بنسبة\s*)?(?:20\s?[%٪]|[%٪]\s?20)|(?:20\s?[%٪]|[%٪]\s?20)\s*خصم/g, "رصيد ترحيبي 25 €"],
];

const HAT_PROZENT = re(`${P}|%\\s?20(?!\\d)|٪`);
const PREIS = /(\d{1,3}(?:\.\d{3})*),(\d{2})(?=[\s\u00a0]?€)/g;
const cent = (m: RegExpMatchArray) => Number(m[1]!.replace(/\./g, "")) * 100 + Number(m[2]);

/**
 * Nennt ein Text mit 20-%-Versprechen oder "Neukunde" auch den fertig gerechneten
 * 20-%-Preis ("regulär 399,99 €, als Neukunde nur 319,99 €"), wird er neu gerechnet.
 */
function preiseAnpassen(text: string): string {
  const alle = [...text.matchAll(PREIS)].map(cent);
  return text.replace(PREIS, (ganz, euro: string, ct: string) => {
    const c = Number(euro.replace(/\./g, "")) * 100 + Number(ct);
    const regulaer = alle.find((a) => a > c && Math.abs(a * 0.8 - c) <= 5);
    const neu = regulaer ? newCustomerPriceCent(regulaer) : null;
    return neu ? formatEuroCent(neu).replace(/[\s\u00a0]?€$/, "") : ganz;
  });
}

export function startguthabenText(text: string): string {
  HAT_PROZENT.lastIndex = 0;
  const prozent = HAT_PROZENT.test(text);
  if (!prozent && !/neukund/i.test(text)) return text;
  let out = preiseAnpassen(text);
  if (prozent) for (const [muster, neu] of REGELN) out = out.replace(muster, neu);
  return out;
}

const SKIP_KEY = /(?:url|href|slug|slugs|pathkey)$|^(?:id|documentid|hash|ext|mime|provider|key|locale)$/i;
/** Bewertungen (Google): Wortlaut der Kunden nie aendern. */
const SKIP_TREE = /reviews?$|testimonials?$/i;

export function startguthabenDeep<T>(input: T): T {
  const walk = (value: any, key?: string): any => {
    if (typeof value === "string") return key && SKIP_KEY.test(key) ? value : startguthabenText(value);
    if (key && SKIP_TREE.test(key)) return value;
    if (Array.isArray(value)) return value.map((v) => walk(v, key));
    if (value !== null && typeof value === "object") {
      if (typeof value.rating === "number" && ("author" in value || "authorName" in value || "text" in value)) return value;
      const out: Record<string, any> = {};
      for (const [k, v] of Object.entries(value)) out[k] = walk(v, k);
      return out;
    }
    return value;
  };
  return walk(input);
}
