import axios from "axios";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

function normalizeUrl(input) {
  let u = String(input || "").trim();
  if (!u) throw new Error("URL kosong");
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  try {
    // validate
    new URL(u);
  } catch {
    throw new Error("URL tidak valid");
  }
  return u;
}

async function fetchImage(url, timeout = 45000) {
  const { data, status, headers } = await axios.get(url, {
    responseType: "arraybuffer",
    timeout,
    headers: {
      "User-Agent": UA,
      Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
    },
    validateStatus: () => true,
    maxRedirects: 5,
  });
  if (status >= 400) return null;
  const buffer = Buffer.from(data);
  const ctype = String(headers["content-type"] || "");
  // skip html error pages
  if (ctype.includes("text/html")) return null;
  if (buffer.length < 3000) return null;
  // detect tiny placeholder png/gif
  if (buffer.length < 8000 && !ctype.includes("jpeg") && !ctype.includes("webp")) {
    // might still be valid small shot — allow if looks like image magic
    const isPng = buffer[0] === 0x89 && buffer[1] === 0x50;
    const isJpg = buffer[0] === 0xff && buffer[1] === 0xd8;
    const isWebp = buffer.toString("utf8", 0, 4) === "RIFF";
    if (!isPng && !isJpg && !isWebp) return null;
  }
  return buffer;
}

/** Screenshot website → { buffer, source, url } */
export async function ssweb(input, { full = false } = {}) {
  const target = normalizeUrl(input);
  const encoded = encodeURIComponent(target);
  const errors = [];

  // Provider list (ordered)
  const providers = [
    // thum.io — full page optional
    {
      name: "thum.io",
      urls: full
        ? [
            `https://image.thum.io/get/fullpage/width/1200/${target}`,
            `https://image.thum.io/get/fullpage/width/1200/noanimate/${target}`,
          ]
        : [
            `https://image.thum.io/get/width/1200/${target}`,
            `https://image.thum.io/get/width/1200/crop/900/${target}`,
            `https://image.thum.io/get/width/1200/noanimate/${target}`,
            `https://image.thum.io/get/width/1280/crop/720/${target}`,
          ],
    },
    // WordPress mshots
    {
      name: "mshots",
      urls: [
        `https://s0.wp.com/mshots/v1/${encoded}?w=1280`,
        `https://s.wordpress.com/mshots/v1/${encoded}?w=1280&h=900`,
      ],
    },
    // microlink
    {
      name: "microlink",
      async run() {
        const { data } = await axios.get("https://api.microlink.io", {
          params: {
            url: target,
            screenshot: true,
            meta: false,
            embed: "screenshot.url",
          },
          timeout: 40000,
          headers: { "User-Agent": UA },
          validateStatus: () => true,
        });
        const img =
          data?.data?.screenshot?.url ||
          data?.screenshot?.url ||
          data?.data?.image?.url;
        if (!img) throw new Error(data?.status || "no screenshot");
        const buffer = await fetchImage(img, 40000);
        if (!buffer) throw new Error("buffer kosong");
        return { buffer, source: img };
      },
    },
    // screenshotmachine-like free via image.thum alternative path
    {
      name: "thum-authless",
      urls: [
        `https://image.thum.io/get/maxAge/12/width/1200/${target}`,
        `https://image.thum.io/get/ogImage/${target}`,
      ],
    },
  ];

  for (const p of providers) {
    try {
      if (typeof p.run === "function") {
        const r = await p.run();
        if (r?.buffer) return { buffer: r.buffer, source: r.source, url: target };
        continue;
      }
      for (const shot of p.urls || []) {
        try {
          // mshots sometimes needs warm-up request
          if (p.name === "mshots") {
            await fetchImage(shot, 20000).catch(() => null);
            await new Promise((r) => setTimeout(r, 2500));
          }
          const buffer = await fetchImage(shot, 50000);
          if (buffer) return { buffer, source: shot, url: target };
        } catch (e) {
          errors.push(`${p.name}: ${e.message}`);
        }
      }
    } catch (e) {
      errors.push(`${p.name}: ${e.message}`);
    }
  }

  throw new Error(
    "Gagal ambil screenshot. Coba URL lain / pastikan situs bisa diakses publik.\n" +
      errors.slice(0, 2).join(" | ")
  );
}

export default ssweb;
