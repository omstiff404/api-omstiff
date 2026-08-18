import axios from "axios";
export async function randomUser() {
  const { data } = await axios.get("https://randomuser.me/api/", { timeout: 12000 });
  const u = data.results?.[0];
  if (!u) throw new Error("Gagal");
  return {
    name: `${u.name.first} ${u.name.last}`,
    gender: u.gender,
    email: u.email,
    phone: u.phone,
    city: u.location?.city,
    country: u.location?.country,
    picture: u.picture?.large,
  };
}
export default randomUser;
