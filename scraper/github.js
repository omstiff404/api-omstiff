import axios from "axios";

export async function githubSearch(query) {
  const { data } = await axios.get(
    `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=8`,
    {
      timeout: 15000,
      headers: { Accept: "application/vnd.github+json", "User-Agent": "omstiff-bot" },
    }
  );
  return (data.items || []).map((r) => ({
    name: r.full_name,
    description: r.description,
    stars: r.stargazers_count,
    language: r.language,
    url: r.html_url,
  }));
}

export async function githubUser(username) {
  const { data } = await axios.get(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    timeout: 15000,
    headers: { Accept: "application/vnd.github+json", "User-Agent": "omstiff-bot" },
  });
  return {
    login: data.login,
    name: data.name,
    bio: data.bio,
    followers: data.followers,
    following: data.following,
    repos: data.public_repos,
    url: data.html_url,
    avatar: data.avatar_url,
  };
}

export default { githubSearch, githubUser };
