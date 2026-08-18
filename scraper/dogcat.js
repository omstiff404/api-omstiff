import axios from "axios";
export async function randomDog() {
  const { data } = await axios.get("https://dog.ceo/api/breeds/image/random", { timeout: 12000 });
  return data.message;
}
export async function randomCat() {
  const { data } = await axios.get("https://api.thecatapi.com/v1/images/search", { timeout: 12000 });
  return data?.[0]?.url;
}
export default { randomDog, randomCat };
