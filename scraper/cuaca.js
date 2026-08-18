import axios from "axios";

/** Cuaca via wttr.in JSON */
export async function cuaca(kota = "Jakarta") {
  const q = String(kota || "Jakarta").trim();
  const { data } = await axios.get(
    `https://wttr.in/${encodeURIComponent(q)}?format=j1`,
    {
      timeout: 20000,
      headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" },
    }
  );
  const cur = data?.current_condition?.[0];
  const area = data?.nearest_area?.[0];
  if (!cur) throw new Error("Data cuaca tidak ditemukan");
  return {
    location:
      area?.areaName?.[0]?.value ||
      area?.country?.[0]?.value ||
      q,
    region: area?.region?.[0]?.value || "",
    country: area?.country?.[0]?.value || "",
    tempC: cur.temp_C,
    feelsC: cur.FeelsLikeC,
    humidity: cur.humidity,
    weather: cur.weatherDesc?.[0]?.value || "-",
    wind: `${cur.windspeedKmph} km/h`,
    visibility: cur.visibility,
  };
}

export default cuaca;
