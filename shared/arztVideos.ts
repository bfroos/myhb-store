/**
 * Vorstellungsvideos der Ärzte auf /aerzte/<slug>.
 *
 * Neues Video: auf dem YouTube-Kanal hochladen, hier Slug und Short-Link
 * eintragen. Verlässt ein Arzt MYHB, muss nur sein Profil offline gehen.
 */
const ARZT_VIDEOS: Record<string, string> = {
  "dr-gero-ruppert": "https://www.youtube.com/shorts/gGbCpUey3EA",
  iqra: "https://www.youtube.com/shorts/Dej0bFk1B3Q",
  "arzt-masoud": "https://www.youtube.com/shorts/B2-UgOaMKZ4",
  ricarda: "https://www.youtube.com/shorts/F_7hLP54GdQ",
  ruben: "https://www.youtube.com/shorts/be9o-qrdCSY",
  burhan: "https://www.youtube.com/shorts/GSJopePdBiA",
};

export function arztVideo(slug: unknown): string | null {
  const key = String(slug ?? "");
  return Object.hasOwn(ARZT_VIDEOS, key) ? ARZT_VIDEOS[key]! : null;
}

export const arztVideoLinks = Object.values(ARZT_VIDEOS);
