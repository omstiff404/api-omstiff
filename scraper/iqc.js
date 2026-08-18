/** Generate style text / fancy */
const MAPS = [
  { name: "bold", map: (c) => {
    const o = c.codePointAt(0);
    if (o >= 65 && o <= 90) return String.fromCodePoint(0x1d400 + (o - 65));
    if (o >= 97 && o <= 122) return String.fromCodePoint(0x1d41a + (o - 97));
    return c;
  }},
  { name: "italic", map: (c) => {
    const o = c.codePointAt(0);
    if (o >= 65 && o <= 90) return String.fromCodePoint(0x1d434 + (o - 65));
    if (o >= 97 && o <= 122) return String.fromCodePoint(0x1d44e + (o - 97));
    return c;
  }},
  { name: "monospace", map: (c) => {
    const o = c.codePointAt(0);
    if (o >= 65 && o <= 90) return String.fromCodePoint(0x1d670 + (o - 65));
    if (o >= 97 && o <= 122) return String.fromCodePoint(0x1d68a + (o - 97));
    return c;
  }},
  { name: "bubble", map: (c) => {
    const o = c.codePointAt(0);
    if (o >= 65 && o <= 90) return String.fromCodePoint(0x24b6 + (o - 65));
    if (o >= 97 && o <= 122) return String.fromCodePoint(0x24d0 + (o - 97));
    return c;
  }},
];

export function styletext(text) {
  const s = String(text || "");
  return MAPS.map((m) => ({
    name: m.name,
    result: [...s].map((c) => m.map(c)).join(""),
  }));
}

export default styletext;
