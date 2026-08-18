import axios from "axios";
import * as cheerio from "cheerio";

export async function kbbi(kata) {
  const q = String(kata || "").trim();
  if (!q) throw new Error("Kata kosong");
  const { data: html } = await axios.get(
    `https://kbbi.kemdikbud.go.id/entri/${encodeURIComponent(q)}`,
    {
      timeout: 20000,
      headers: {
        "User-Agent": "Mozilla/5.0",
        Accept: "text/html",
      },
      validateStatus: () => true,
    }
  );
  const $ = cheerio.load(html);
  const lema = $("h2").first().text().trim() || q;
  const arti = [];
  $("ol li, ul.adjusted-par li").each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t && t.length > 3) arti.push(t);
  });
  if (!arti.length) {
    $("p").each((_, el) => {
      const t = $(el).text().replace(/\s+/g, " ").trim();
      if (t && !/cari|pencarian/i.test(t) && t.length > 10) arti.push(t);
    });
  }
  if (!arti.length) throw new Error(`Arti "${q}" tidak ditemukan di KBBI`);
  return { kata: lema, arti: arti.slice(0, 8) };
}
export default kbbi;
