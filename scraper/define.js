import axios from "axios";
export async function urbanDefine(term) {
  const { data } = await axios.get(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(term)}`,
    { timeout: 15000, validateStatus: () => true }
  );
  if (Array.isArray(data) && data[0]) {
    const e = data[0];
    const m = e.meanings?.[0];
    return {
      word: e.word,
      phonetic: e.phonetic || e.phonetics?.[0]?.text,
      partOfSpeech: m?.partOfSpeech,
      definition: m?.definitions?.[0]?.definition,
      example: m?.definitions?.[0]?.example,
    };
  }
  throw new Error("Arti tidak ditemukan");
}
export default urbanDefine;
