import axios from "axios";
import * as cheerio from "cheerio";

export default async function wallpaperScraper(query) {
  const q = String(query || "").trim();
  if (!q) return { success: false, message: "Query kosong" };

  try {
    const { data } = await axios.get("https://wallhaven.cc/api/v1/search", {
      params: { q, categories: "111", purity: "100", sorting: "relevance" },
      timeout: 15000,
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    const list = data?.data || [];
    if (list.length) {
      return {
        success: true,
        total: list.length,
        results: list.slice(0, 15).map((w) => ({
          image: w.path || w.thumbs?.large,
          url: w.path,
          thumb: w.thumbs?.small,
        })),
      };
    }
  } catch {}

  try {
    const { data: html } = await axios.get(
      `https://www.bing.com/images/search?q=${encodeURIComponent(q + " wallpaper")}&form=HDRSC2`,
      {
        timeout: 15000,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      }
    );
    const $ = cheerio.load(html);
    const results = [];
    $("a.iusc").each((_, el) => {
      try {
        const m = JSON.parse($(el).attr("m") || "{}");
        if (m.murl) results.push({ image: m.murl, url: m.murl });
      } catch {}
    });
    if (results.length)
      return { success: true, total: results.length, results: results.slice(0, 15) };
  } catch {}

  return { success: false, message: "Wallpaper tidak ditemukan" };
}
