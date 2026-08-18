import axios from "axios";

/** Simple public AI chat fallbacks (no key) */
export async function aiChat(prompt) {
  const q = String(prompt || "").trim();
  if (!q) throw new Error("Prompt kosong");

  // 1) blackbox-like free
  try {
    const { data } = await axios.post(
      "https://api.siputzx.my.id/api/ai/gpt3",
      null,
      {
        params: { prompt: q },
        timeout: 45000,
        validateStatus: () => true,
      }
    );
    const text = data?.result || data?.data || data?.message;
    if (text && typeof text === "string") return { text, model: "gpt3-public" };
  } catch {}

  try {
    const { data } = await axios.get(
      `https://api.vreden.my.id/api/ai/gptweb?prompt=${encodeURIComponent(q)}`,
      { timeout: 45000, validateStatus: () => true }
    );
    const text = data?.result || data?.data?.response || data?.message;
    if (text && typeof text === "string") return { text, model: "gptweb" };
  } catch {}

  throw new Error("AI publik sedang tidak tersedia. Coba lagi nanti.");
}
export default aiChat;
