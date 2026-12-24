# Arithmetic Agent: setup
1. Supabase: SQL Editor > run `supabase.sql` (same project as your other agents is fine).
2. Put the real Project URL and publishable key in `Configuration.js` BEFORE committing (the browser reads this file).
3. Branch: `git switch main && git pull && git switch -c feature/arithmetic-agent`, push, open a pull request, merge into main.
4. Vercel: new project from the repo, Root Directory `Intermediate_Level/arithmetic-agent`, Framework Other, turn on "Skip deployments when no changes".
5. Env vars (plain values, no quotes or commas): SUPABASE_URL, SUPABASE_ANON_KEY, OPENROUTER_API_KEY.
