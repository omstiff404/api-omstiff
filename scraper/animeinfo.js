import axios from "axios";

export async function animeInfo(query) {
  const q = String(query || "").trim();
  if (!q) throw new Error("Query kosong");
  const { data } = await axios.get("https://api.jikan.moe/v4/anime", {
    params: { q, limit: 5 },
    timeout: 20000,
  });
  const list = data?.data || [];
  if (!list.length) throw new Error("Anime tidak ditemukan");
  return list.map((a) => ({
    title: a.title || a.title_english,
    type: a.type,
    episodes: a.episodes,
    score: a.score,
    status: a.status,
    year: a.year,
    synopsis: String(a.synopsis || "").slice(0, 400),
    url: a.url,
    image: a.images?.jpg?.image_url || a.images?.jpg?.large_image_url,
  }));
}

export async function mangaInfo(query) {
  const q = String(query || "").trim();
  if (!q) throw new Error("Query kosong");
  const { data } = await axios.get("https://api.jikan.moe/v4/manga", {
    params: { q, limit: 5 },
    timeout: 20000,
  });
  const list = data?.data || [];
  if (!list.length) throw new Error("Manga tidak ditemukan");
  return list.map((a) => ({
    title: a.title,
    type: a.type,
    chapters: a.chapters,
    score: a.score,
    status: a.status,
    synopsis: String(a.synopsis || "").slice(0, 400),
    url: a.url,
    image: a.images?.jpg?.image_url,
  }));
}
export default { animeInfo, mangaInfo };
