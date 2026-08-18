import axios from "axios";
import { translate } from "./translate.js";

const QUOTE_ID = [
  { content: "Belajarlah dari masa lalu, hiduplah untuk hari ini, berharaplah untuk masa depan.", author: "Albert Einstein" },
  { content: "Kesuksesan adalah hasil dari usaha kecil yang diulang setiap hari.", author: "Robert Collier" },
  { content: "Jangan takut gagal. Takutlah untuk tidak mencoba.", author: "Anon" },
  { content: "Orang bijak belajar saat mereka bisa. Orang bodoh belajar saat terpaksa.", author: "Arthur Wellesley" },
  { content: "Lebih baik menyalakan lilin daripada mengutuk kegelapan.", author: "Pepatah" },
  { content: "Waktu adalah uang. Jangan buang keduanya sia-sia.", author: "Anon" },
  { content: "Kedisiplinan adalah jembatan antara tujuan dan pencapaian.", author: "Jim Rohn" },
  { content: "Bermimpi besar, mulai dari langkah kecil.", author: "Anon" },
  { content: "Kegagalan adalah kesempatan untuk memulai lagi dengan lebih cerdas.", author: "Henry Ford" },
  { content: "Jangan bandingkan prosesmu dengan orang lain. Setiap bunga mekar di waktunya sendiri.", author: "Anon" },
];

const ANIME_ID = [
  { content: "Manusia lemah yang mengenal kelemahannya jauh lebih kuat daripada manusia kuat yang tidak tahu apa-apa.", author: "Pain", anime: "Naruto" },
  { content: "Kalau kau tidak suka takdirmu, lawanlah.", author: "Guts", anime: "Berserk" },
  { content: "Di dunia ini tidak ada yang namanya kebetulan.", author: "Houtarou Oreki", anime: "Hyouka" },
  { content: "Melindungi orang yang penting bagiku — itu tujuan yang kuperjuangkan.", author: "Erwin Smith", anime: "Attack on Titan" },
  { content: "Tidak apa-apa jika pelan, asal tidak berhenti.", author: "Anon", anime: "Motivasi Anime" },
];

export async function randomQuote() {
  if (Math.random() < 0.65) {
    return { ...QUOTE_ID[Math.floor(Math.random() * QUOTE_ID.length)], source: "lokal" };
  }
  try {
    const { data } = await axios.get("https://api.quotable.io/random", { timeout: 10000 });
    let content = data.content;
    try {
      const tr = await translate(content, { to: "id" });
      content = tr.text || content;
    } catch {}
    return { content, author: data.author, source: "quotable" };
  } catch {
    return { ...QUOTE_ID[Math.floor(Math.random() * QUOTE_ID.length)], source: "lokal" };
  }
}

export async function animeQuote() {
  if (Math.random() < 0.6) {
    return { ...ANIME_ID[Math.floor(Math.random() * ANIME_ID.length)], source: "lokal" };
  }
  try {
    const { data } = await axios.get("https://animechan.xyz/api/random", { timeout: 10000 });
    let content = data.quote || data.content;
    try {
      const tr = await translate(content, { to: "id" });
      content = tr.text || content;
    } catch {}
    return {
      content,
      author: data.character || data.author,
      anime: data.anime || "",
      source: "animechan",
    };
  } catch {
    return { ...ANIME_ID[Math.floor(Math.random() * ANIME_ID.length)], source: "lokal" };
  }
}

export default { randomQuote, animeQuote };
