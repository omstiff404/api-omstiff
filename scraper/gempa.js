import axios from "axios";

/** Gempa terbaru BMKG */
export async function gempaTerbaru() {
  const { data } = await axios.get(
    "https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json",
    { timeout: 15000 }
  );
  const g = data?.Infogempa?.gempa;
  if (!g) throw new Error("Data gempa tidak tersedia");
  return {
    tanggal: g.Tanggal,
    jam: g.Jam,
    magnitude: g.Magnitude,
    kedalaman: g.Kedalaman,
    wilayah: g.Wilayah,
    potensi: g.Potensi,
    dirasakan: g.Dirasakan,
    coordinates: g.Coordinates,
    lintang: g.Lintang,
    bujur: g.Bujur,
    shakemap: g.Shakemap
      ? `https://data.bmkg.go.id/DataMKG/TEWS/${g.Shakemap}`
      : null,
  };
}

export async function gempaDirasakan() {
  const { data } = await axios.get(
    "https://data.bmkg.go.id/DataMKG/TEWS/gempadirasakan.json",
    { timeout: 15000 }
  );
  const list = data?.Infogempa?.gempa || [];
  return list.slice(0, 10).map((g) => ({
    tanggal: g.Tanggal,
    jam: g.Jam,
    magnitude: g.Magnitude,
    kedalaman: g.Kedalaman,
    wilayah: g.Wilayah,
    dirasakan: g.Dirasakan,
  }));
}

export default { gempaTerbaru, gempaDirasakan };
