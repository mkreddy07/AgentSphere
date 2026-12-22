// Display helpers only: no data access, no LLM calls.
const AIDO = {
  el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  },
  dial(phone, cc) {
    let d = (phone || "").replace(/\D/g, "");
    if ((phone || "").trim().startsWith("+")) return d;
    d = d.replace(/^0+/, "");
    return d.length === 10 ? cc + d : d;
  },
  card(c, on) {
    const box = this.el("article", "card");
    box.append(this.el("span", "avatar h" + (c.name.charCodeAt(0) % 4), c.name[0].toUpperCase()));
    const info = this.el("div", "info");
    info.append(this.el("h3", "", c.name), this.el("p", "", [c.phone, c.email].filter(Boolean).join(", ")));
    if (c.notes) info.append(this.el("p", "note", c.notes));
    const acts = this.el("div", "acts");
    const link = (label, href, cls) => {
      const a = this.el("a", "act " + cls, label);
      a.href = href;
      if (href.startsWith("https")) { a.target = "_blank"; a.rel = "noopener"; }
      acts.append(a);
    };
    const d = this.dial(c.phone, CONFIG.COUNTRY_CODE);
    if (d) { link("Call", "tel:+" + d, "call"); link("WhatsApp", "https://wa.me/" + d, "wa"); }
    if (c.email) link("Email", "mailto:" + encodeURIComponent(c.email).replace("%40", "@"), "mail");
    if (on) for (const [label, fn] of [["Edit", on.edit], ["Delete", on.remove]]) {
      const b = this.el("button", "quiet", label);
      b.onclick = () => fn(c);
      acts.append(b);
    }
    box.append(info, acts);
    return box;
  },
  list(node, items, on, empty) {
    node.replaceChildren(...items.map(c => this.card(c, on)));
    if (!items.length && empty) node.append(this.el("p", "empty", empty));
  },
  message(node, role, text) {
    const m = this.el("div", "msg " + role, text);
    node.append(m);
    node.scrollTop = node.scrollHeight;
    return m;
  },
  results(node, items) {
    const wrap = this.el("div", "results");
    this.list(wrap, items);
    node.append(wrap);
    node.scrollTop = node.scrollHeight;
  }
};
