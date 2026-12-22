# Contact Agent: setup

1. Supabase: create a project, open SQL Editor, run `supabase.sql`.
2. Put the project URL and anon public key in `Configuration.js`.
3. Create an OpenRouter API key.
4. Push this folder to GitHub and import it in Vercel (no build command).
5. In Vercel, set environment variables `OPENROUTER_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, then redeploy.
6. In Supabase > Authentication > URL Configuration, set Site URL to your Vercel URL.

Local test: `npx vercel dev` (opening index.html as a file will not work).

Privacy: the free NVIDIA endpoints log what is sent to them. Use made-up contacts.
