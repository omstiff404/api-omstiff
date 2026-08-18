import axios from "axios";

export async function surat(nomor = 1) {
  const n = Number(nomor) || 1;
  const { data } = await axios.get(
    `https://equran.id/api/v2/surat/${n}`,
    { timeout: 20000 }
  );
  const s = data?.data;
  if (!s) throw new Error("Surat tidak ditemukan (1-114)");
  return {
    nomor: s.nomor,
    nama: s.nama,
    namaLatin: s.namaLatin,
    jumlahAyat: s.jumlahAyat,
    tempatTurun: s.tempatTurun,
    arti: s.arti,
    deskripsi: s.deskripsi,
    audio: s.audioFull?.[Object.keys(s.audioFull || {})[0]] || null,
    ayat: (s.ayat || []).slice(0, 10).map((a) => ({
      nomor: a.nomorAyat,
      arab: a.teksArab,
      latin: a.teksLatin,
      indo: a.teksIndonesia,
    })),
  };
}

export async function searchSurat(q) {
  const { data } = await axios.get("https://equran.id/api/v2/surat", {
    timeout: 20000,
  });
  const list = data?.data || [];
  const key = String(q || "").toLowerCase();
  return list
    .filter(
      (s) =>
        String(s.namaLatin).toLowerCase().includes(key) ||
        String(s.nama).includes(q) ||
        String(s.nomor) === key
    )
    .slice(0, 10);
}

export default { surat, searchSurat };
