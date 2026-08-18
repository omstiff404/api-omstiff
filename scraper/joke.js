import axios from "axios";
import { translate } from "./translate.js";

const LAWAK_ID = [
  { setup: "Kenapa programmer selalu bawa kacamata?", punchline: "Biar bisa C#." },
  { setup: "Kenapa WiFi putus saat hujan?", punchline: "Karena dia juga butuh payung." },
  { setup: "Apa bedanya gado-gado sama koding?", punchline: "Kalau gado-gado bumbunya pelezat, kalau koding error-nya pelezat." },
  { setup: "Kenapa keyboard marah?", punchline: "Karena terus di-shift." },
  { setup: "Apa makanan favorit developer?", punchline: "Cookies — biar session-nya awet." },
  { setup: "Kenapa server suka libur?", punchline: "Biar bisa REST." },
  { setup: "Kenapa array mulai dari 0?", punchline: "Karena dia rendah hati." },
  { setup: "Apa kata lampu merah ke lampu hijau?", punchline: "Jangan iri, semua ada gilirannya." },
  { setup: "Kenapa kucing tidak pakai komputer?", punchline: "Takut ke-mouse-an." },
  { setup: "Kenapa buku matematika sedih?", punchline: "Karena banyak masalah." },
];

export async function randomJoke() {
  if (Math.random() < 0.7) {
    return LAWAK_ID[Math.floor(Math.random() * LAWAK_ID.length)];
  }
  try {
    const { data } = await axios.get(
      "https://official-joke-api.appspot.com/random_joke",
      { timeout: 10000 }
    );
    let setup = data.setup;
    let punchline = data.punchline;
    try {
      const a = await translate(setup, { to: "id" });
      const b = await translate(punchline, { to: "id" });
      setup = a.text || setup;
      punchline = b.text || punchline;
    } catch {}
    return { setup, punchline };
  } catch {
    return LAWAK_ID[Math.floor(Math.random() * LAWAK_ID.length)];
  }
}

export default randomJoke;
