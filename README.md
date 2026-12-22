# AgentSphere

# Contact Agent: setup

1. Supabase: create a project, open SQL Editor, run `supabase.sql`.
2. Put the project URL and anon public key in `Configuration.js`.
3. Create an OpenRouter API key.
4. Push this folder to GitHub and import it in Vercel (no build command).
5. In Vercel, set environment variables `OPENROUTER_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, then redeploy.
6. In Supabase > Authentication > URL Configuration, set Site URL to your Vercel URL.

Local test: `npx vercel dev` (opening index.html as a file will not work).

Privacy: the free NVIDIA endpoints log what is sent to them. Use made-up contacts.


# Coupon Agent: setup

1. Supabase (new or existing project): SQL Editor > run `supabase.sql`.
2. Put the Project URL and publishable key in `Configuration.js`.
3. Push to GitHub, create a NEW Vercel project from the repo, set Root Directory to `Intermediate_Level/coupon-agent`, Framework "Other".
4. Environment variables (Production), values with no quotes or commas:
   SUPABASE_URL, SUPABASE_ANON_KEY, OPENROUTER_API_KEY
5. Deploy, then set Supabase Auth > URL Configuration > Site URL to the live link.
6. Add the live link to APPS in Configuration.js (here and in your other apps).

Free NVIDIA models log what is sent to them. Use made-up customers.
