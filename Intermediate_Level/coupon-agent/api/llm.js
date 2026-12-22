// The only server code: checks the login, adds the secret key, forwards to OpenRouter.
const clean = v => (v || "").replace(/^[\s"']+|[\s"',]+$/g, "");

export default async function handler(req, res) {
  try {
    if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
    const SUPABASE_URL = clean(process.env.SUPABASE_URL);
    const SUPABASE_ANON_KEY = clean(process.env.SUPABASE_ANON_KEY);
    const OPENROUTER_API_KEY = clean(process.env.OPENROUTER_API_KEY);
    const missing = Object.entries({ SUPABASE_URL, SUPABASE_ANON_KEY, OPENROUTER_API_KEY })
      .filter(([, v]) => !v).map(([k]) => k);
    if (missing.length) return res.status(500).json({ error: "Missing env vars: " + missing.join(", ") });

    const who = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: req.headers.authorization || "" }
    });
    if (!who.ok) return res.status(401).json({ error: "Please sign in again" });

    const { type, model, messages, tools, input } = req.body || {};
    if (!String(model).endsWith(":free")) return res.status(400).json({ error: "Only free models are allowed" });
    const embed = type === "embed";
    const r = await fetch(`https://openrouter.ai/api/v1/${embed ? "embeddings" : "chat/completions"}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(embed ? { model, input } : { model, messages, tools, max_tokens: 1500, reasoning: { enabled: false } })
    });
    const body = await r.text();
    let data;
    try { data = JSON.parse(body); } catch { data = { error: "OpenRouter replied (" + r.status + "): " + body.slice(0, 300) }; }
    res.status(r.status).json(data);
  } catch (e) {
    res.status(500).json({ error: "Server error: " + e.message });
  }
}
