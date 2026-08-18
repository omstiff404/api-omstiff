import axios from "axios";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

export function normalizeTikTokUsername(input) {
  let u = String(input || "").trim();
  if (!u) return "";
  // URL
  const m = u.match(/tiktok\.com\/@([^/?#\s]+)/i);
  if (m) u = m[1];
  u = u.replace(/^@+/, "").trim();
  return u;
}

/** Ambil profil TikTok publik */
export async function getTikTokProfile(username) {
  const uniqueId = normalizeTikTokUsername(username);
  if (!uniqueId) throw new Error("Username kosong");

  const { data } = await axios.get("https://www.tikwm.com/api/user/info", {
    params: { unique_id: uniqueId },
    timeout: 25000,
    headers: {
      "User-Agent": UA,
      Accept: "application/json",
      Referer: "https://www.tikwm.com/",
    },
    validateStatus: () => true,
  });

  if (data?.code !== 0 || !data?.data?.user) {
    throw new Error(data?.msg || "Profil TikTok tidak ditemukan");
  }

  const user = data.data.user;
  const stats = data.data.stats || {};

  return {
    username: user.uniqueId || uniqueId,
    nickname: user.nickname || user.uniqueId || uniqueId,
    avatar:
      user.avatarMedium || user.avatarLarger || user.avatarThumb || null,
    signature: user.signature || "",
    verified: !!user.verified,
    followers: Number(stats.followerCount || 0),
    following: Number(stats.followingCount || 0),
    hearts: Number(stats.heartCount || stats.heart || 0),
    videos: Number(stats.videoCount || 0), // = level
    profileUrl: `https://www.tiktok.com/@${user.uniqueId || uniqueId}`,
  };
}

export default getTikTokProfile;
