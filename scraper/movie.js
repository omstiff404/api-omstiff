import axios from "axios";
/** OMDb butuh key — fallback ke TVMaze search (no key) */
export async function searchMovie(q) {
  const { data } = await axios.get("https://api.tvmaze.com/search/shows", {
    params: { q },
    timeout: 15000,
  });
  return (data || []).slice(0, 8).map((x) => ({
    name: x.show?.name,
    status: x.show?.status,
    premiered: x.show?.premiered,
    rating: x.show?.rating?.average,
    genres: (x.show?.genres || []).join(", "),
    summary: String(x.show?.summary || "").replace(/<[^>]+>/g, "").slice(0, 200),
    url: x.show?.url,
    image: x.show?.image?.medium,
  }));
}
export default searchMovie;
