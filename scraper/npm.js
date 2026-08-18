import axios from "axios";

export async function npmSearch(query) {
  const { data } = await axios.get(
    `https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(query)}&size=8`,
    { timeout: 15000 }
  );
  return (data.objects || []).map((o) => ({
    name: o.package?.name,
    version: o.package?.version,
    description: o.package?.description,
    link: o.package?.links?.npm,
    publisher: o.package?.publisher?.username,
  }));
}

export async function npmInfo(name) {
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
    homepage: data.homepage || ver.homepage,
    repository: data.repository?.url || ver.repository?.url,
  };
}

export default { npmSearch, npmInfo };
