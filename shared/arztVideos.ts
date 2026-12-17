/**
 * Vorstellungsvideos der Ärzte auf /aerzte/<slug>.
 *
 * Neues Video: auf dem YouTube-Kanal hochladen, hier Slug und Short-Link
 * eintragen. Verlässt ein Arzt MYHB, muss nur sein Profil offline gehen.
 */
const ARZT_VIDEOS: Record<string, string> = {
  "dr-gero-ruppert": "https://www.youtube.com/shorts/gGbCpUey3EA",
};

export function arztVideo(slug: unknown): string | null {
  const key = String(slug ?? "");
  return Object.hasOwn(ARZT_VIDEOS, key) ? ARZT_VIDEOS[key]! : null;
}

export const arztVideoLinks = Object.values(ARZT_VIDEOS);
