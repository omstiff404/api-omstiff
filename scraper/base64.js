export function b64encode(text) {
  return Buffer.from(String(text), "utf8").toString("base64");
}
export function b64decode(text) {
  return Buffer.from(String(text), "base64").toString("utf8");
}
export default { b64encode, b64decode };
