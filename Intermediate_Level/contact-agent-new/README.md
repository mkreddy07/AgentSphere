# Contact Agent

## Deploy
1. Push this folder to GitHub and import it in Vercel.
2. In Vercel, add a Neon Postgres database (Storage). It provides DATABASE_URL and supports pgvector.
3. Add environment variables OPENROUTER_API_KEY and AUTH_SECRET, then redeploy.
4. Open the live URL and create an account. Tables are created on first use.

## Run locally
`npm install`, copy .env.example to .env.local and fill it in, then `npx vercel dev`.

## Flow
index.html (agent loop and tools) -> /api/llm (key stays on server) -> OpenRouter
index.html -> /api/db -> Postgres + pgvector
aido.js only draws the screen.
