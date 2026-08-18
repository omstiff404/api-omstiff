import axios from "axios";
const LOKAL = [
  { activity: "Minum air putih dan regangkan badan sebentar.", type: "relaksasi" },
  { activity: "Bersihkan meja atau folder download yang penuh.", type: "produktivitas" },
  { activity: "Chat teman yang lama tidak dihubungi.", type: "sosial" },
  { activity: "Jalan kaki 10 menit di luar ruangan.", type: "kesehatan" },
  { activity: "Dengarkan satu lagu favorit tanpa scroll HP.", type: "relaksasi" },
  { activity: "Tulis 3 hal yang ingin diselesaikan hari ini.", type: "produktivitas" },
];
export async function bored() {
  try {
    const { data } = await axios.get("https://www.boredapi.com/api/activity", { timeout: 10000 });
    if (data?.activity) {
      // translate-ish simple: prefer local more often
      if (Math.random() < 0.5) return LOKAL[Math.floor(Math.random() * LOKAL.length)];
      return { activity: data.activity, type: data.type || "-" };
    }
  } catch {}
  return LOKAL[Math.floor(Math.random() * LOKAL.length)];
}
export default bored;
