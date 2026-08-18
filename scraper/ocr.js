import axios from "axios";
import FormData from "form-data";

/** OCR via OCR.space free endpoint */
export async function ocrImage(buffer) {
  if (!buffer || !buffer.length) throw new Error("Gambar kosong");
  const form = new FormData();
  form.append("file", buffer, { filename: "image.jpg" });
  form.append("language", "eng");
  form.append("isOverlayRequired", "false");
  const { data } = await axios.post("https://api.ocr.space/parse/image", form, {
    timeout: 60000,
    headers: {
      ...form.getHeaders(),
      apikey: "K81724384988957", // public demo key often used; may rate-limit
    },
    maxBodyLength: Infinity,
  });
  const text = data?.ParsedResults?.[0]?.ParsedText || "";
  if (!text.trim()) throw new Error(data?.ErrorMessage?.[0] || "Teks tidak terbaca");
  return { text: text.trim() };
}
export default ocrImage;
