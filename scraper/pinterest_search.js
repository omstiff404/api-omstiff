import axios from "axios";

export async function pinterestSearch(query) {
  const q = String(query || "").trim();
  if (!q) throw new Error("Query kosong");
  const endpoints = [
    `https://api.siputzx.my.id/api/s/pinterest?query=${encodeURIComponent(q)}`,
    `https://api.vreden.my.id/api/pinterest?query=${encodeURIComponent(q)}`,
  ];
  for (const ep of endpoints) {
    try {
      const { data } = await axios.get(ep, {
        timeout: 25000,
        validateStatus: () => true,
      });
      const list = data?.result || data?.data || data?.images || [];
      if (Array.isArray(list) && list.length) {
        return list.slice(0, 12).map((x) => ({
          image: x.image || x.url || x.images_url || x,
          url: x.pin || x.link || x.image || x.url || x,
        }));
      }
    } catch {}
  }
  // fallback: bing images
  try {
    const { data: html } = await axios.get(
      `https://www.bing.com/images/search?q=${encodeURIComponent(q)}&qft=+filterui:photo-photo`,
      {
        timeout: 20000,
        headers: { "User-Agent": "Mozilla/5.0" },
      }
    );
    const results = [];
    const re = /murl&quot;:&quot;(https:[^&]+)&quot;/g;
    let m;
    while ((m = re.exec(html)) && results.length < 12) {
      const u = m[1].replace(/\\u0026/g, "&");
      results.push({ image: u, url: u });
    }
    if (results.length) return results;
  } catch {}
  throw new Error("Gambar tidak ditemukan");
}
export default pinterestSearch;
