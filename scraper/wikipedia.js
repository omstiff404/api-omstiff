import axios from "axios";

const UA = "Mozilla/5.0 (compatible; OmstiffBot/1.0; +https://github.com/)";

export async function wikiSearch(query, lang = "id") {
  const q = String(query || "").trim();
  if (!q) throw new Error("Query kosong");

  // 1) Search API (lebih stabil daripada REST summary langsung)
  try {
    const s = await axios.get(`https://${lang}.wikipedia.org/w/api.php`, {
      timeout: 20000,
      headers: { "User-Agent": UA, Accept: "application/json" },
      params: {
        action: "query",
        list: "search",
        srsearch: q,
        utf8: 1,
        format: "json",
        srlimit: 5,
      },
    });
    const hits = s.data?.query?.search || [];
    if (hits.length) {
      const title = hits[0].title;
      // ambil extract
      try {
        const sum = await axios.get(
          `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
          {
            timeout: 15000,
            headers: { "User-Agent": UA, Accept: "application/json" },
            validateStatus: () => true,
          }
        );
        if (sum.data?.title) {
          return {
            title: sum.data.title,
            description: sum.data.extract || hits[0].snippet?.replace(/<[^>]+>/g, ""),
            url: sum.data.content_urls?.desktop?.page ||
              `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title)}`,
            thumbnail: sum.data.thumbnail?.source,
            search: hits.map((h) => h.title),
          };
        }
      } catch {}
      return {
        title,
        description: String(hits[0].snippet || "").replace(/<[^>]+>/g, ""),
        url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title)}`,
        search: hits.map((h) => h.title),
      };
    }
  } catch (e) {
    // continue
  }

  // 2) fallback en
  if (lang !== "en") return wikiSearch(q, "en");
  throw new Error("Tidak ditemukan di Wikipedia");
}

export default wikiSearch;
