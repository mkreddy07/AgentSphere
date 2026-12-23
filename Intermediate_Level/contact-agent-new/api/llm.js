// Holds the API key. The agent loop runs in index.html.
import { userId, openrouter } from "./_auth.js";
export default async function handler(req, res) {
  try {
    if (req.method !== "POST" || !userId(req)) return res.status(401).json({ error: "Please log in" });
    const { model, messages, tools } = req.body;
    if (!model?.endsWith(":free")) return res.status(400).json({ error: "Only free models are allowed" });
    const data = await openrouter("chat/completions", { model, messages, tools, max_tokens: 2000 });
    res.status(200).json(data.choices[0].message);
  } catch (e) { res.status(500).json({ error: e.message }); }
}
