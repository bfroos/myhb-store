/**
 * Videos der Ärzte auf /aerzte/<slug>: Vorstellung und Erklärvideos.
 *
 * Neues Video: auf dem YouTube-Kanal veröffentlichen, hier Slug und Short-Link
 * eintragen. Private Videos gehören nicht hierher, sie bleiben auf der Seite
 * schwarz. Verlässt ein Arzt MYHB, muss nur sein Profil offline gehen.
 */
const ARZT_VIDEOS: Record<string, string> = {
  "dr-gero-ruppert": "https://www.youtube.com/shorts/gGbCpUey3EA",
  iqra: "https://www.youtube.com/shorts/Dej0bFk1B3Q",
  "arzt-masoud": "https://www.youtube.com/shorts/B2-UgOaMKZ4",
  ricarda: "https://www.youtube.com/shorts/F_7hLP54GdQ",
  ruben: "https://www.youtube.com/shorts/be9o-qrdCSY",
  burhan: "https://www.youtube.com/shorts/GSJopePdBiA",
};

export interface ArztVideo {
  titel: string;
  link: string;
}

const ERKLAERVIDEOS: Record<string, ArztVideo[]> = {
  "dr-gero-ruppert": [
    {
      titel: "Wie läuft eine Oberlidstraffung ab?",
      link: "https://www.youtube.com/shorts/qTSweRdwUTY",
    },
    {
      titel: "Für wen ist eine Oberlidstraffung geeignet?",
      link: "https://www.youtube.com/shorts/jPdlNbmfUg0",
    },
    {
      titel: "Wie lange falle ich nach einer Brust-OP aus?",
      link: "https://www.youtube.com/shorts/12lxhyLT1fA",
    },
    {
      titel: "Welche Brustimplantate gibt es und welche Größe passt?",
      link: "https://www.youtube.com/shorts/NkhI68UcjHk",
    },
    {
      titel: "Brustimplantat über oder unter dem Muskel?",
      link: "https://www.youtube.com/shorts/25BCRpVIdGU",
    },
    {
      titel: "Bin ich für eine Fettabsaugung geeignet?",
      link: "https://www.youtube.com/shorts/yOD2XUHroY4",
    },
  ],
  burhan: [
    {
      titel: "Woran erkenne ich eine gute ästhetische Behandlung?",
      link: "https://www.youtube.com/shorts/bavuNJDeTbQ",
    },
    {
      titel: "Warum sollten nur Ärzte Botox und Hyaluron spritzen?",
      link: "https://www.youtube.com/shorts/nyzlBV1fTaE",
    },
  ],
  ricarda: [
    {
      titel: "Worauf sollte ich vor der Behandlung achten?",
      link: "https://www.youtube.com/shorts/8wI_0B2Qszc",
    },
  ],
  noura: [
    {
      titel: "Sehen Filler immer unnatürlich aus? 3 Mythen",
      link: "https://www.youtube.com/shorts/wf62OzMMw-k",
    },
  ],
};

/** Alle Videos eines Arztes, die Vorstellung zuerst. */
export function arztVideos(slug: unknown, name: string): ArztVideo[] {
  const key = String(slug ?? "");
  const vorstellung = Object.hasOwn(ARZT_VIDEOS, key)
    ? [{ titel: `${name} stellt sich vor`, link: ARZT_VIDEOS[key]! }]
    : [];
  const erklaerung = Object.hasOwn(ERKLAERVIDEOS, key)
    ? ERKLAERVIDEOS[key]!
    : [];
  return [...vorstellung, ...erklaerung];
}

export const arztVideoLinks = [
  ...Object.values(ARZT_VIDEOS),
  ...Object.values(ERKLAERVIDEOS).flatMap((videos) => videos.map((v) => v.link)),
];
