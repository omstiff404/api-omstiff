import axios from "axios";

export async function ytSearch(query) {
  const q = String(query || "").trim();
  if (!q) throw new Error("Query kosong");
  // YouTube suggest + scrape via innertube-lite public
  try {
    const { data } = await axios.get(
      `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&hl=id`,
      {
        timeout: 20000,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          "Accept-Language": "id-ID,id;q=0.9",
        },
      }
    );
    const m = data.match(/var ytInitialData = (\{.+?\});/);
    if (!m) throw new Error("parse gagal");
    const json = JSON.parse(m[1]);
    const contents =
      json?.contents?.twoColumnSearchResultsRenderer?.primaryContents
        ?.sectionListRenderer?.contents || [];
    const items = [];
    for (const sec of contents) {
      const arr = sec?.itemSectionRenderer?.contents || [];
      for (const it of arr) {
        const v = it.videoRenderer;
        if (!v) continue;
        items.push({
          title: v.title?.runs?.[0]?.text || "",
          videoId: v.videoId,
          url: `https://www.youtube.com/watch?v=${v.videoId}`,
          views: v.viewCountText?.simpleText || "",
          duration: v.lengthText?.simpleText || "",
          channel: v.ownerText?.runs?.[0]?.text || "",
          thumbnail: v.thumbnail?.thumbnails?.slice(-1)?.[0]?.url || null,
        });
      }
    }
    if (items.length) return items.slice(0, 10);
  } catch {}

  // fallback API
  const { data } = await axios.get(
    `https://api.siputzx.my.id/api/s/youtube?query=${encodeURIComponent(q)}`,
    { timeout: 20000, validateStatus: () => true }
  );
  const list = data?.result || data?.data || [];
  if (!list.length) throw new Error("Video tidak ditemukan");
  return list.slice(0, 10).map((x) => ({
    title: x.title,
    url: x.url || x.link,
    views: x.views || "",
    duration: x.duration || "",
    channel: x.author || x.channel || "",
    thumbnail: x.thumbnail || x.thumb,
  }));
}
export default ytSearch;
