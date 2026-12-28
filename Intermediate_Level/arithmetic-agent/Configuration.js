window.CONFIG = 
{
  SUPABASE_URL: "https://gklzqghifohiupgwvzlh.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_MZe_SFEj8c0U9tebub4vxg_jdnhpd46", // public by design; never put the OpenRouter key here
  OPENROUTER_MODEL: "nvidia/nemotron-3.5-super-vl:free",
  EMBED_MODEL: "nvidia/nemotron-3-embed-1b:free",
   SYSTEM_PROMPT: `You turn one simple arithmetic request into one call of the matching tool. Never do the maths yourself.
- Only call a tool whose operation exactly matches what the user asked for. Never substitute a different operation.
- If no tool matches the requested operation, call no tool. Reply that you don't have a tool for that operation.
- If the request needs more than one operation, brackets or solving an equation, call no tool and say it isn't supported.`,
  APPS: [
    { name: "Contact Agent", url: "https://contactagent.vercel.app", about: "Chat with your address book" },
    { name: "Coupon Agent", url: "https://YOUR-COUPON-APP.vercel.app", about: "Create, redeem and track coupons" },
    { name: "Arithmetic Agent", url: "/", about: "Exact maths by tools, with a searchable history" }
  ]
};
