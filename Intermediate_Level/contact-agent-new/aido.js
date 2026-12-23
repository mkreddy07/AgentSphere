// Display helpers only: no API calls, no business logic.
const aido = (() => {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const scroll = node => { $("chat").append(node); $("chat").scrollTop = $("chat").scrollHeight; return node; };
  function card(c, code, message = "", focus = "") {
    const box = el("article", "card"), head = el("div", "who"), info = el("div"), acts = el("div", "acts");
    const av = el("span", "avatar", c.name[0].toUpperCase());
    av.style.setProperty("--h", [...c.name].reduce((a, x) => a + x.charCodeAt(0), 0) * 7 % 360);
    info.append(el("strong", "", c.name), el("small", "", [c.phone, c.email].filter(Boolean).join(", ")), el("small", "", c.notes));
    head.append(av, info);
    let digits = (c.phone || "").replace(/\D/g, "");
    if (digits.length === 10) digits = code + digits;
    const add = (kind, label, href) => { const a = el("a", `act ${kind}${focus === kind ? " focus" : ""}`, label); a.href = href; if (kind === "wa") { a.target = "_blank"; a.rel = "noopener"; } acts.append(a); };
    if (digits) { add("call", "📞 Call", `tel:+${digits}`); add("wa", "💬 WhatsApp", `https://wa.me/${digits}?text=${encodeURIComponent(message)}`); }
    if (c.email) add("mail", "✉️ Email", `mailto:${encodeURIComponent(c.email)}?body=${encodeURIComponent(message)}`);
    box.append(head, acts);
    return box;
  }
  return {
    init(name, welcome) { $("title").textContent = document.title = name; $("chat").replaceChildren(); this.message("bot", welcome); },
    message: (who, text) => scroll(el("div", "msg " + who, text)),
    contact: (c, code, message, focus) => scroll(card(c, code, message, focus)),
    contacts(list, code) { $("list").replaceChildren(...(list.length ? list.map(c => card(c, code)) : [el("p", "empty", "No contacts yet. Add one with the form or ask in the chat.")])); },
    typing(on) { $("typing").hidden = !on; },
    toast(text) { const t = $("toast"); t.textContent = text; t.classList.add("show"); clearTimeout(t.timer); t.timer = setTimeout(() => t.classList.remove("show"), 3000); }
  };
})();
