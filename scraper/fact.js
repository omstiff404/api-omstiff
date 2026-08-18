import axios from "axios";
import { translate } from "./translate.js";

const FAKTA_ID = [
  "Gurita punya tiga jantung.",
  "Madu tidak pernah basi.",
  "Pisang secara botani termasuk berry, sedangkan stroberi tidak.",
  "Cahaya matahari butuh sekitar 8 menit untuk sampai ke Bumi.",
  "Jantung paus biru begitu besar sampai manusia bisa berenang di pembuluhnya.",
  "Semut bisa mengangkat beban hingga 50 kali berat tubuhnya.",
  "Tulip pernah lebih mahal dari emas di Belanda abad ke-17.",
  "Otak manusia terdiri dari sekitar 75% air.",
  "Ada lebih banyak bintang di alam semesta daripada butir pasir di semua pantai Bumi.",
  "Kucing punya 32 otot di setiap telinga.",
  "Gunung Everest bertambah tinggi sekitar 4 mm setiap tahun.",
  "Satu sendok teh lubang hitam akan berbobot miliaran ton.",
  "Bahasa Indonesia ditetapkan sebagai bahasa persatuan pada Sumpah Pemuda 1928.",
  "Komodo hanya hidup alami di beberapa pulau Indonesia.",
  "Rafflesia arnoldii, bunga terbesar di dunia, berasal dari Sumatra.",
];

export async function randomFact() {
  // 60% pakai lokal ID biar konsisten bahasa
  if (Math.random() < 0.6) {
    return {
      fact: FAKTA_ID[Math.floor(Math.random() * FAKTA_ID.length)],
      source: "lokal",
    };
  }
  try {
    const { data } = await axios.get(
      "https://uselessfacts.jsph.pl/api/v2/facts/random?language=en",
      { timeout: 10000 }
    );
    let text = data?.text || "";
    if (text) {
      try {
        const tr = await translate(text, { to: "id" });
        text = tr.text || text;
      } catch {}
      return { fact: text, source: data.source || "uselessfacts" };
    }
  } catch {}
  return {
    fact: FAKTA_ID[Math.floor(Math.random() * FAKTA_ID.length)],
    source: "lokal",
  };
}

export default randomFact;
