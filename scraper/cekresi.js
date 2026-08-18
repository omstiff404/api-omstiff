import axios from "axios";

export async function cekResi(resi, kurir = "auto") {
  const n = String(resi || "").trim();
  if (!n) throw new Error("Nomor resi kosong");
  // public tracker mirrors
  const endpoints = [
    `https://api.siputzx.my.id/api/tools/cekresi?resi=${encodeURIComponent(n)}&kurir=${encodeURIComponent(kurir)}`,
    `https://api.vreden.my.id/api/cekresi?resi=${encodeURIComponent(n)}`,
  ];
  for (const ep of endpoints) {
    try {
      const { data } = await axios.get(ep, {
        timeout: 25000,
        validateStatus: () => true,
      });
      const r = data?.result || data?.data || data;
      if (r && (r.status || r.history || r.summary || r.data)) {
        return {
          resi: n,
          kurir: r.kurir || r.courier || kurir,
          status: r.status || r.summary || "-",
          history: r.history || r.manifest || r.data || [],
          raw: r,
        };
      }
    } catch {}
  }
  throw new Error("Resi tidak ditemukan / API tracker down");
}
export default cekResi;
