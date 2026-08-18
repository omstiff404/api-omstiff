import axios from "axios";
import { aiodl } from "./aio.js";

export async function capcutDl(url) {
  const target = String(url || "").trim();
  if (!/capcut/i.test(target)) throw new Error("URL CapCut tidak valid");

  const apis = [
    `https://api.siputzx.my.id/api/d/capcut?url=${encodeURIComponent(target)}`,
    `https://api.vreden.my.id/api/capcut?url=${encodeURIComponent(target)}`,
  ];
  for (const api of apis) {
    try {
      const { data } = await axios.get(api, {
        timeout: 30000,
        headers: { "User-Agent": "Mozilla/5.0" },
        validateStatus: () => true,
      });
      if (!data || data.status === false) continue;
      const r = data?.result || data?.data || data;
      const dl = r?.video || r?.url || r?.download || r?.original || r?.source;
      if (dl && typeof dl === "string" && dl.startsWith("http")) {
        return {
          title: r.title || r.nama || "CapCut",
          cover: r.cover || r.thumbnail || null,
          download: dl,
          author: r.author || r.creator || "-",
        };
      }
    } catch {
      continue;
    }
  }

  // last resort: aio detector
  try {
    const res = await aiodl(target);
    const media = res?.media?.[0];
    const dl = media?.url || media;
    if (dl) {
      return {
        title: res.title || "CapCut",
        download: typeof dl === "string" ? dl : dl.url,
        author: "-",
        cover: null,
      };
    }
  } catch {}

  throw new Error(
    "CapCut template tidak bisa diambil (API publik down / link tidak support)"
  );
}

export default capcutDl;
