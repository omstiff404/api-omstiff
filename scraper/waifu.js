import axios from "axios";

/** SFW anime-style image multi-source */
export async function waifu(category = "waifu") {
  const sources = [
    // pic.re random anime
    async () => {
      const res = await axios.get("https://pic.re/image", {
        responseType: "arraybuffer",
        timeout: 20000,
        maxRedirects: 5,
        headers: { Accept: "image/*", "User-Agent": "Mozilla/5.0" },
        validateStatus: () => true,
      });
      // returns image binary — upload not available here; use redirect URL if any
      const finalUrl = res.request?.res?.responseUrl || res.request?.responseURL;
      if (finalUrl && /^https?:\/\//i.test(finalUrl)) return finalUrl;
      // some CDNs set location
      const loc = res.headers?.location;
      if (loc) return loc;
      throw new Error("pic.re no url");
    },
    async () => {
      const { data } = await axios.get("https://api.waifu.im/search", {
        params: { included_tags: category === "neko" ? "neko" : "waifu", is_nsfw: false },
        timeout: 15000,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" },
        validateStatus: () => true,
      });
      const url = data?.images?.[0]?.url;
      if (url) return url;
      throw new Error("waifu.im fail");
    },
    async () => {
      // anime-pictures style via lorem picsum as last visual fallback? no — use dog as never for waifu
      const { data } = await axios.get(
        "https://nekos.best/api/v2/" + (category === "neko" ? "neko" : "waifu"),
        {
          timeout: 15000,
          headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" },
          validateStatus: () => true,
        }
      );
      const url = data?.results?.[0]?.url;
      if (url) return url;
      throw new Error("nekos fail");
    },
  ];

  const errs = [];
  for (const fn of sources) {
    try {
      const url = await fn();
      if (url && /^https?:\/\//i.test(url)) return url;
    } catch (e) {
      errs.push(e.message);
    }
  }
  throw new Error("Gagal ambil gambar waifu: " + errs.join(" | "));
}

export default waifu;
