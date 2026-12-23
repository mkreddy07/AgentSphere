import crypto from "node:crypto";
const sign = data => {
  if (!process.env.AUTH_SECRET) throw new Error("AUTH_SECRET is not set");
  return crypto.createHmac("sha256", process.env.AUTH_SECRET).update(data).digest("base64url");
};
export const makeToken = id => { const data = `${id}.${Date.now() + 864e5}`; return `${data}.${sign(data)}`; };
export function userId(req) {
  const [id, exp, sig = ""] = (req.headers.authorization || "").slice(7).split(".");
  if (!exp || Number(exp) < Date.now()) return null;
  const good = Buffer.from(sign(`${id}.${exp}`)), got = Buffer.from(sig);
  return good.length === got.length && crypto.timingSafeEqual(good, got) ? Number(id) : null;
}
export const hash = (password, salt = crypto.randomBytes(16).toString("hex")) => `${salt}:${crypto.scryptSync(password, salt, 32).toString("hex")}`;
export const openrouter = async (path, body) => {
  const res = await fetch("https://openrouter.ai/api/v1/" + path, { method: "POST", headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok || data.error) throw new Error(data.error?.message || "OpenRouter error " + res.status);
  return data;
};
