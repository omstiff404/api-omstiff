import axios from "axios";

export async function shortlink(url) {
  const target = String(url || "").trim();
  if (!/^https?:\/\//i.test(target)) throw new Error("URL tidak valid");
  // is.gd
  try {
    const { data } = await axios.get(
      `https://is.gd/create.php?format=json&url=${encodeURIComponent(target)}`,
      { timeout: 15000 }
    );
    if (data?.shorturl) return { short: data.shorturl, source: "is.gd" };
  } catch {}
  // vgd
  const { data } = await axios.get(
    `https://v.gd/create.php?format=json&url=${encodeURIComponent(target)}`,
    { timeout: 15000 }
  );
  if (!data?.shorturl) throw new Error("Gagal membuat shortlink");
  return { short: data.shorturl, source: "v.gd" };
}

export default shortlink;
