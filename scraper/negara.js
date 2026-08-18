import axios from "axios";

/** Info negara via countriesnow (+ fallback) */
export async function countryInfo(name) {
  const q = String(name || "").trim();
  if (!q) throw new Error("Nama negara kosong");

  // countriesnow list
  try {
    const { data } = await axios.get(
      "https://countriesnow.space/api/v0.1/countries/info?returns=currency,flag,unicodeFlag,dialCode,population",
      { timeout: 20000 }
    );
    const list = data?.data || [];
    const key = q.toLowerCase();
    let c =
      list.find((x) => String(x.name).toLowerCase() === key) ||
      list.find((x) => String(x.name).toLowerCase().includes(key));
    if (!c) {
      const aliases = {
        indo: "indonesia",
        ri: "indonesia",
        usa: "united states",
        us: "united states",
        uk: "united kingdom",
        inggris: "united kingdom",
        jepang: "japan",
        korea: "south korea",
        cina: "china",
      };
      const alt = aliases[key];
      if (alt) {
        c =
          list.find((x) => String(x.name).toLowerCase() === alt) ||
          list.find((x) => String(x.name).toLowerCase().includes(alt));
      }
    }
    if (c) {
      // capital via cities endpoint optional
      let capital = "-";
      try {
        const cap = await axios.post(
          "https://countriesnow.space/api/v0.1/countries/capital",
          { country: c.name },
          { timeout: 12000 }
        );
        capital = cap.data?.data?.capital || "-";
      } catch {}
      return {
        name: c.name,
        official: c.name,
        capital,
        region: "-",
        subregion: "-",
        population: c.population || "-",
        languages: "-",
        currencies: c.currency || "-",
        flag: c.flag || null,
        dialCode: c.dialCode || "",
        unicodeFlag: c.unicodeFlag || "",
      };
    }
  } catch (e) {
    // fallthrough
  }

  throw new Error(
    "Negara tidak ditemukan. Contoh: Indonesia, Japan, Germany"
  );
}

export default countryInfo;
