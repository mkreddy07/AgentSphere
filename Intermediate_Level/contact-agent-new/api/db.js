import { neon } from "@neondatabase/serverless";
import { userId, makeToken, hash, openrouter } from "./_auth.js";
const sql = neon(process.env.DATABASE_URL);
let ready;
const setup = () => ready ??= (async () => {
  await sql`CREATE EXTENSION IF NOT EXISTS vector`;
  await sql`CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL)`;
  await sql`CREATE TABLE IF NOT EXISTS contacts (id SERIAL PRIMARY KEY, user_id INT NOT NULL REFERENCES users, name TEXT NOT NULL, phone TEXT DEFAULT '', email TEXT DEFAULT '', notes TEXT DEFAULT '', embedding vector)`;
  await sql`CREATE TABLE IF NOT EXISTS documents (id SERIAL PRIMARY KEY, user_id INT NOT NULL REFERENCES users, title TEXT, body TEXT, embedding vector)`;
  await sql`CREATE TABLE IF NOT EXISTS messages (id SERIAL PRIMARY KEY, user_id INT NOT NULL REFERENCES users, role TEXT, content TEXT)`;
})().catch(e => { ready = null; throw e; });

async function embed(text) {
  try {
    const data = await openrouter("embeddings", { model: process.env.EMBED_MODEL || "nvidia/nemotron-3-embed-1b:free", input: text.slice(0, 6000) });
    return JSON.stringify(data.data[0].embedding);
  } catch (e) { console.error(e.message); return null; }
}

const actions = {
  async add_contact(uid, { name, phone = "", email = "", notes = "" }) {
    if (!name) throw new Error("Name is required");
    const v = await embed(`${name}. ${notes}`);
    return sql`INSERT INTO contacts (user_id,name,phone,email,notes,embedding) VALUES (${uid},${name},${phone},${email},${notes},${v}::vector) RETURNING id,name`;
  },
  find_contacts: (uid, { query = "" }) => { const q = `%${query}%`; return sql`SELECT id,name,phone,email,notes FROM contacts WHERE user_id=${uid} AND (name ILIKE ${q} OR phone ILIKE ${q} OR email ILIKE ${q}) ORDER BY name`; },
  async update_contact(uid, { id, name, phone, email, notes }) {
    const [c] = await sql`UPDATE contacts SET name=COALESCE(${name ?? null},name), phone=COALESCE(${phone ?? null},phone), email=COALESCE(${email ?? null},email), notes=COALESCE(${notes ?? null},notes) WHERE id=${id} AND user_id=${uid} RETURNING id,name,notes`;
    if (!c) throw new Error("Contact not found");
    const v = await embed(`${c.name}. ${c.notes}`);
    await sql`UPDATE contacts SET embedding=${v}::vector WHERE id=${c.id}`;
    return c;
  },
  delete_contact: (uid, { id }) => sql`DELETE FROM contacts WHERE id=${id} AND user_id=${uid} RETURNING id`,
  async save_document(uid, { title, text }) {
    if (!text) throw new Error("The document is empty");
    const body = text.slice(0, 6000), v = await embed(`${title}. ${body}`);
    return sql`INSERT INTO documents (user_id,title,body,embedding) VALUES (${uid},${title},${body},${v}::vector) RETURNING id,title`;
  },
  async search_by_meaning(uid, { query }) {
    const v = await embed(query);
    if (!v) throw new Error("Meaning search is unavailable right now");
    return {
      contacts: await sql`SELECT id,name,phone,email,notes FROM contacts WHERE user_id=${uid} AND embedding IS NOT NULL ORDER BY embedding <=> ${v}::vector LIMIT 3`,
      documents: await sql`SELECT title, left(body,1500) AS body FROM documents WHERE user_id=${uid} AND embedding IS NOT NULL ORDER BY embedding <=> ${v}::vector LIMIT 2`
    };
  },
  history: async uid => (await sql`SELECT role,content FROM messages WHERE user_id=${uid} ORDER BY id DESC LIMIT 20`).reverse(),
  save_messages: (uid, { user, assistant }) => sql`INSERT INTO messages (user_id,role,content) VALUES (${uid},'user',${user}),(${uid},'assistant',${assistant})`
};

export default async function handler(req, res) {
  const fail = (code, error) => res.status(code).json({ error });
  try {
    if (req.method !== "POST") return fail(405, "Use POST");
    await setup();
    const { action, ...args } = req.body;
    if (action === "signup" || action === "login") {
      const email = String(args.email || "").trim().toLowerCase(), password = String(args.password || "");
      if (!email || password.length < 8) return fail(400, "Enter an email and a password of 8+ characters");
      let [user] = await sql`SELECT * FROM users WHERE email=${email}`;
      if (action === "signup") {
        if (user) return fail(400, "That email already has an account");
        [user] = await sql`INSERT INTO users (email,password) VALUES (${email},${hash(password)}) RETURNING *`;
      } else if (!user || hash(password, user.password.split(":")[0]) !== user.password) return fail(401, "Wrong email or password");
      return res.status(200).json({ token: makeToken(user.id) });
    }
    const uid = userId(req);
    if (!uid) return fail(401, "Please log in");
    if (!Object.hasOwn(actions, action)) return fail(400, "Unknown action");
    res.status(200).json({ result: await actions[action](uid, args) });
  } catch (e) { fail(500, e.message); }
}
