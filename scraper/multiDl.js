import axios from "axios";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

function normalize(raw, platform) {
  if (!raw) return null;
  if (raw.result && (raw.result.play || raw.result.media || raw.result.video || raw.result.url))
    return normalize(raw.result, platform);
  if (raw.data && (raw.data.play || raw.data.media || raw.data.video || raw.data.hdplay))
    return normalize(raw.data, platform);

  const media = [];
  const push = (url, type = "video") => {
    if (!url || typeof url !== "string") return;
    if (!/^https?:\/\//i.test(url)) return;
    media.push({ type, url });
  };

  if (Array.isArray(raw.media))
    raw.media.forEach((m) => push(m.url || m, m.type || "video"));
  if (Array.isArray(raw.downloads))
    raw.downloads.forEach((m) =>
      push(
        m.url || m.link,
        m.type === "audio" || m.type === "mp3" ? "audio" : m.type || "video"
      )
    );
  if (Array.isArray(raw.images)) raw.images.forEach((u) => push(u, "image"));
  if (Array.isArray(raw.video)) raw.video.forEach((u) => push(u, "video"));
  if (Array.isArray(raw.audio)) raw.audio.forEach((u) => push(u, "audio"));
  if (raw.video && typeof raw.video === "string") push(raw.video, "video");
  if (raw.video?.url) push(raw.video.url, "video");
  if (raw.play) push(raw.play, "video");
  if (raw.hdplay) push(raw.hdplay, "video");
  if (raw.wmplay) push(raw.wmplay, "video");
  if (raw.audio && typeof raw.audio === "string") push(raw.audio, "audio");
  if (raw.music && typeof raw.music === "string") push(raw.music, "audio");
  if (raw.url && typeof raw.url === "string") push(raw.url, "video");
  if (Array.isArray(raw.url))
    raw.url.forEach((u) => push(u.url || u, u.type || "video"));
  if (typeof raw.download === "string") push(raw.download);

  if (!media.length) return null;
  const seen = new Set();
  const unique = media.filter((m) => {
    if (seen.has(m.url)) return false;
    seen.add(m.url);
    return true;
  });
  return {
    platform,
    title: raw.title || raw.desc || raw.description || "",
    author:
      raw.author?.nickname ||
      raw.author?.username ||
      raw.author?.unique_id ||
      (typeof raw.author === "string" ? raw.author : "") ||
      raw.nickname ||
      "",
    thumbnail: raw.cover || raw.thumbnail || raw.thumb || raw.origin_cover || null,
    media: unique,
  };
}

async function getJson(url) {
  const { data } = await axios.get(url, {
    timeout: 30000,
    headers: { "User-Agent": UA, Accept: "application/json" },
    validateStatus: () => true,
  });
  return data;
}

async function postForm(url, body) {
  const { data } = await axios.post(url, new URLSearchParams(body).toString(), {
    timeout: 30000,
    headers: {
      "User-Agent": UA,
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      Origin: "https://www.tikwm.com",
      Referer: "https://www.tikwm.com/",
    },
  });
  return data;
}

export async function multiTiktok(url) {
  const errors = [];
  try {
    const data = await postForm("https://www.tikwm.com/api/", {
      url,
      hd: "1",
      web: "1",
      count: "12",
    });
    const n = normalize(data?.data || data, "tiktok");
    if (n) return n;
    errors.push(data?.msg || "tikwm kosong");
  } catch (e) {
    errors.push("tikwm: " + e.message);
  }
  for (const ep of [
    `https://api.siputzx.my.id/api/d/tiktok?url=${encodeURIComponent(url)}`,
    `https://api.vreden.my.id/api/tiktok?url=${encodeURIComponent(url)}`,
  ]) {
    try {
      const data = await getJson(ep);
      const n = normalize(data, "tiktok");
      if (n) return n;
    } catch (e) {
      errors.push(e.message);
    }
  }
  try {
    const { ttdl } = await import("btch-downloader");
    const raw = await ttdl(url);
    const n = normalize(raw, "tiktok");
    if (n) return n;
    if (raw?.video?.[0] || raw?.audio?.[0]) {
      const media = [];
      (raw.video || []).forEach((u) => media.push({ type: "video", url: u }));
      (raw.audio || []).forEach((u) => media.push({ type: "audio", url: u }));
      if (media.length)
        return {
          platform: "tiktok",
          title: raw.title || "",
          author: raw.author || "",
          media,
          thumbnail: raw.thumbnail,
        };
    }
  } catch (e) {
    errors.push("btch: " + e.message);
  }
  throw new Error("TikTok gagal — " + errors.slice(0, 3).join(" | "));
}

export async function multiInstagram(url) {
  const errors = [];
  for (const ep of [
    `https://api.siputzx.my.id/api/d/igdl?url=${encodeURIComponent(url)}`,
    `https://api.vreden.my.id/api/igdownload?url=${encodeURIComponent(url)}`,
  ]) {
    try {
      const data = await getJson(ep);
      const n = normalize(data, "instagram");
      if (n) return n;
    } catch (e) {
      errors.push(e.message);
    }
  }
  try {
    const { igdl } = await import("btch-downloader");
    const raw = await igdl(url);
    const n = normalize(raw, "instagram");
    if (n) return n;
    if (Array.isArray(raw) && raw[0]?.url) {
      return {
        platform: "instagram",
        title: "Instagram",
        media: raw.map((x) => ({
          type: /mp4|video/i.test(String(x.url)) ? "video" : "image",
          url: x.url,
        })),
      };
    }
  } catch (e) {
    errors.push("btch: " + e.message);
  }
  throw new Error("Instagram gagal — " + errors.slice(0, 3).join(" | "));
}

export async function multiTwitter(url) {
  const m = String(url).match(/status\/(\d+)/);
  if (!m) throw new Error("URL X/Twitter harus berisi /status/ID");
  const id = m[1];
  for (const base of [
    `https://api.fxtwitter.com/status/${id}`,
    `https://api.vxtwitter.com/status/${id}`,
  ]) {
    try {
      const data = await getJson(base);
      const tweet = data?.tweet || data;
      if (!tweet || data?.code === 404) continue;
      const media = [];
      (tweet.media?.all || tweet.media?.videos || []).forEach((v) => {
        if (v?.url) media.push({ type: "video", url: v.url });
      });
      (tweet.media?.photos || []).forEach((p) => {
        const u = p.url || p;
        if (u) media.push({ type: "image", url: u });
      });
      if (tweet.video?.url) media.push({ type: "video", url: tweet.video.url });
      if (media.length) {
        return {
          platform: "twitter",
          title: tweet.text || "",
          author: tweet.author?.screen_name || "",
          media,
          thumbnail: media[0]?.url,
        };
      }
    } catch {
      continue;
    }
  }
  try {
    const { twitter } = await import("btch-downloader");
    const raw = await twitter(url);
    const n = normalize(raw, "twitter");
    if (n) return n;
  } catch {}
  throw new Error("Twitter/X gagal — media tidak ditemukan / privat");
}

export default { multiTiktok, multiInstagram, multiTwitter };
