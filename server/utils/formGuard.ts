/**
 * Gemeinsamer Schutz fuer die oeffentlichen Formular-Routen
 * (myhb-app/myhb-os#3855, #3858).
 *
 * Bewusst ohne h3/Nitro-Importe, damit `npm run test:unit` die Datei direkt mit
 * Node pruefen kann. In den Routen ist alles per Nitro-Auto-Import da.
 *
 * Die Drossel zaehlt im Speicher der jeweiligen Instanz. Auf Vercel laufen
 * mehrere Instanzen nebeneinander, die Grenze ist also eine grobe Bremse und
 * kein exaktes Kontingent. Einen gemeinsamen Zaehler (KV/Upstash) gibt es im
 * Projekt nicht.
 */

export type DrosselOptionen = {
  /** Laenge des Zeitfensters in Millisekunden. */
  fensterMs: number;
  /** Erlaubte Aufrufe je Schluessel im Fenster. */
  max: number;
  /** Ab so vielen Schluesseln wird aufgeraeumt (Speicher begrenzen). */
  maxSchluessel?: number;
};

export type Drossel = {
  /**
   * Zaehlt einen Aufruf fuer `schluessel` und sagt, ob er ueber der Grenze
   * liegt (true = ablehnen).
   */
  gedrosselt(schluessel: string, jetzt?: number): boolean;
  /** Anzahl gemerkter Schluessel (fuer Tests). */
  groesse(): number;
};

export function erstelleDrossel(optionen: DrosselOptionen): Drossel {
  const { fensterMs, max } = optionen;
  const maxSchluessel = optionen.maxSchluessel ?? 5000;
  const zuletzt = new Map<string, number[]>();

  function aufraeumen(jetzt: number) {
    for (const [schluessel, liste] of zuletzt) {
      if (!liste.some((t) => jetzt - t < fensterMs)) zuletzt.delete(schluessel);
    }
    // Immer noch zu voll (Flut verschiedener Schluessel): ganz leeren, lieber
    // kurz zu grosszuegig als unbegrenzt Speicher.
    if (zuletzt.size >= maxSchluessel) zuletzt.clear();
  }

  return {
    gedrosselt(schluessel, jetzt = Date.now()) {
      if (!zuletzt.has(schluessel) && zuletzt.size >= maxSchluessel) aufraeumen(jetzt);
      const liste = (zuletzt.get(schluessel) ?? []).filter((t) => jetzt - t < fensterMs);
      liste.push(jetzt);
      zuletzt.set(schluessel, liste);
      return liste.length > max;
    },
    groesse() {
      return zuletzt.size;
    },
  };
}

// ---- Lebenslauf: Dateityp am Inhalt erkennen ------------------------------

export type DokumentTyp = "pdf" | "docx" | "doc";

const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d]; // "%PDF-"
const ZIP = [0x50, 0x4b, 0x03, 0x04]; // "PK\x03\x04" (DOCX ist ein ZIP)
const OLE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]; // altes Word (.doc)

function beginntMit(daten: Uint8Array, signatur: number[], ab = 0): boolean {
  if (daten.length < ab + signatur.length) return false;
  for (let i = 0; i < signatur.length; i++) {
    if (daten[ab + i] !== signatur[i]) return false;
  }
  return true;
}

/**
 * Erkennt PDF, DOCX und DOC an den ersten Bytes. Endung und MIME-Typ kommen
 * vom Browser und sind frei waehlbar, der Inhalt nicht.
 *
 * PDF: Leser akzeptieren `%PDF-` innerhalb der ersten 1024 Bytes, manche
 * Programme schreiben davor noch etwas. Das wird hier genauso toleriert.
 */
export function erkenneDokumentTyp(daten: Uint8Array): DokumentTyp | null {
  if (beginntMit(daten, ZIP)) return "docx";
  if (beginntMit(daten, OLE)) return "doc";
  const grenze = Math.min(daten.length - PDF.length, 1024 - PDF.length);
  for (let i = 0; i <= grenze; i++) {
    if (beginntMit(daten, PDF, i)) return "pdf";
  }
  return null;
}

/** MIME-Typen, die Browser fuer PDF/Word mitschicken (oder gar keinen). */
const LEBENSLAUF_MIME = new Set([
  "",
  "application/octet-stream",
  "application/pdf",
  "application/x-pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const LEBENSLAUF_ENDUNGEN = new Set([".pdf", ".doc", ".docx"]);

/**
 * Prueft einen hochgeladenen Lebenslauf: Endung, MIME-Angabe und - entscheidend -
 * die Magic Bytes. Ein fehlender MIME-Typ reicht nicht mehr aus, die Datei
 * muss am Inhalt als PDF oder Word erkennbar sein.
 *
 * Eine .doc-Datei, die in Wahrheit DOCX ist (oder umgekehrt), wird akzeptiert:
 * Word oeffnet beides, und Bewerberinnen benennen Dateien oft um.
 */
export function pruefeLebenslauf(datei: {
  data: Uint8Array;
  filename: string;
  type?: string | null;
}): { ok: true; typ: DokumentTyp } | { ok: false } {
  const name = datei.filename.toLowerCase();
  const punkt = name.lastIndexOf(".");
  const endung = punkt >= 0 ? name.slice(punkt) : "";
  if (!LEBENSLAUF_ENDUNGEN.has(endung)) return { ok: false };

  const mime = (datei.type ?? "").split(";")[0]!.trim().toLowerCase();
  if (!LEBENSLAUF_MIME.has(mime)) return { ok: false };

  const typ = erkenneDokumentTyp(datei.data);
  if (!typ) return { ok: false };
  if (endung === ".pdf" && typ !== "pdf") return { ok: false };
  if (endung !== ".pdf" && typ === "pdf") return { ok: false };
  return { ok: true, typ };
}
