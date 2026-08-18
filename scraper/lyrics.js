import axios from "axios";
/** Simple lyrics search via public APIs */
export async function searchLyrics(query) {
  const q = String(query || "").trim();
  if (!q) throw new Error("Query kosong");
  // lyrics.ovh suggest-like via some public
  try {
    const parts = q.split("-").map((s) => s.trim());
    let artist = parts[0];
    let title = parts.slice(1).join("-").trim() || parts[0];
    if (parts.length < 2) {
      title = q;
      artist = " ";
    }
    const { data } = await axios.get(
      `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`,
      { timeout: 15000, validateStatus: () => true }
    );
    if (data?.lyrics) {
      return { title, artist, lyrics: data.lyrics.slice(0, 3500) };
    }
  } catch {}
  // fallback lrclib
  const { data } = await axios.get("https://lrclib.net/api/search", {
    params: { q },
    timeout: 15000,
  });
  const hit = (data || [])[0];
  if (!hit) throw new Error("Lirik tidak ditemukan. Coba format: Artis - Judul");
  return {
    title: hit.trackName || hit.name,
    artist: hit.artistName || hit.artist,
    lyrics: (hit.plainLyrics || hit.syncedLyrics || "").slice(0, 3500),
  };
}
export default searchLyrics;
