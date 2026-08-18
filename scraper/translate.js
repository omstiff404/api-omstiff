import axios from "axios";

/**
 * Translate via Google translate unofficial
 * from: auto, to: id/en/...
 */
export async function translate(text, { from = "auto", to = "id" } = {}) {
  const q = String(text || "").trim();
  if (!q) throw new Error("Teks kosong");
  const url =
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(from)}` +
    `&tl=${encodeURIComponent(to)}&dt=t&q=${encodeURIComponent(q)}`;
  const { data } = await axios.get(url, { timeout: 20000 });
  const translated = (data?.[0] || []).map((r) => r[0]).join("");
  const detected = data?.[2] || from;
  if (!translated) throw new Error("Gagal translate");
  return { text: translated, from: detected, to, original: q };
}

export default translate;
