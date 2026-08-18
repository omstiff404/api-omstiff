import axios from "axios";
export async function pokemon(name) {
  const q = String(name || "").toLowerCase().trim();
  const { data } = await axios.get(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(q)}`, {
    timeout: 15000,
  });
  return {
    id: data.id,
    name: data.name,
    height: data.height,
    weight: data.weight,
    types: (data.types || []).map((t) => t.type.name).join(", "),
    abilities: (data.abilities || []).map((a) => a.ability.name).join(", "),
    sprite: data.sprites?.other?.["official-artwork"]?.front_default || data.sprites?.front_default,
  };
}
export default pokemon;
