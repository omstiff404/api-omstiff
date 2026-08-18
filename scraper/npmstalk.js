import axios from "axios";

export async function npmStalk(pkg) {
  const name = String(pkg || "").trim();
  if (!name) throw new Error("Nama package kosong");
  const { data } = await axios.get(
    `https://registry.npmjs.org/${encodeURIComponent(name)}`,
    { timeout: 15000 }
  );
  const latest = data["dist-tags"]?.latest;
  const ver = data.versions?.[latest] || {};
  return {
    name: data.name,
    version: latest,
    description: data.description,
    license: ver.license || data.license,
    homepage: data.homepage,
    repository: data.repository?.url,
    maintainers: (data.maintainers || []).map((m) => m.name).join(", "),
    created: data.time?.created,
    modified: data.time?.modified,
  };
}
export default npmStalk;
