import { multiInstagram } from "./multiDl.js";

export default async function instagramDownloader(url) {
  const r = await multiInstagram(url);
  return {
    title: r.title || "-",
    username: r.author || "-",
    thumbnail: r.thumbnail,
    media: r.media,
  };
}
