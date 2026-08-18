import axios from "axios";

export async function jadwalSholat(kota = "jakarta") {
  const q = String(kota || "jakarta").trim().toLowerCase();
  // api.myquran.com
  try {
    const { data: cities } = await axios.get(
      `https://api.myquran.com/v2/sholat/kota/cari/${encodeURIComponent(q)}`,
      { timeout: 15000 }
    );
    const id = cities?.data?.[0]?.id;
    if (!id) throw new Error("Kota tidak ditemukan");
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const { data } = await axios.get(
      `https://api.myquran.com/v2/sholat/jadwal/${id}/${y}/${m}/${d}`,
      { timeout: 15000 }
    );
    const j = data?.data?.jadwal;
    if (!j) throw new Error("Jadwal tidak ada");
    return {
      daerah: data?.data?.lokasi || q,
      tanggal: j.tanggal,
      imsak: j.imsak,
      subuh: j.subuh,
      terbit: j.terbit,
      dhuha: j.dhuha,
      dzuhur: j.dzuhur,
      ashar: j.ashar,
      maghrib: j.maghrib,
      isya: j.isya,
    };
  } catch (e) {
    // fallback aladhan
    const { data } = await axios.get(
      `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(q)}&country=Indonesia&method=20`,
      { timeout: 15000 }
    );
    const t = data?.data?.timings;
    if (!t) throw new Error(e.message || "Gagal ambil jadwal");
    return {
      daerah: q,
      tanggal: data?.data?.date?.readable,
      imsak: t.Imsak,
      subuh: t.Fajr,
      terbit: t.Sunrise,
      dhuha: "-",
      dzuhur: t.Dhuhr,
      ashar: t.Asr,
      maghrib: t.Maghrib,
      isya: t.Isha,
    };
  }
}

export default jadwalSholat;
