import { GoogleSearch } from "./google.js";

export async function search(query) {
  const q = String(query || "").trim();
  if (!q) throw new Error("Query kosong");
  const g = await GoogleSearch(`${q} specifications site:gsmarena.com`);
  const list = (g?.results || []).map((r) => ({
    name: r.resource_title || r.title || "-",
    url: r.resolved_endpoint || r.url || r.link || "",
    description: r.origin_node || r.description || "",
  }));
  if (!list.length) throw new Error("Spek tidak ditemukan");
  return list.slice(0, 10);
}
export async function detail() { return {}; }
export async function brands() { return []; }
export async function brandDevices() { return []; }
export default { search, detail, brands, brandDevices };
