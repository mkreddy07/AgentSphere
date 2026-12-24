// Display helpers only: no data access, no LLM calls.
const AIDO = {
  el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  },
  num(v) {
    const n = Number(v);
    return Number.isFinite(n) ? n.toLocaleString("en-IN", { maximumFractionDigits: 10 }) : v;
  },
  entry(c, on) {
    const box = this.el("article", "entry");
    const top = this.el("div", "top");
    top.append(this.el("span", "expr", c.expression), this.el("span", "when", new Date(c.created_at).toLocaleString()));
    box.append(top, this.el("div", "res", "= " + this.num(c.result)));
    if (c.note) box.append(this.el("p", "note", c.note));
    if (on) {
      const acts = this.el("div", "acts");
      for (const [label, fn, cls] of [["Copy result", on.copy, ""], ["Delete", on.remove, "quiet"]]) {
        const b = this.el("button", cls, label);
        b.onclick = () => fn(c);
        acts.append(b);
      }
      box.append(acts);
    }
    return box;
  },
  list(node, items, on, empty) {
    node.replaceChildren(...items.map(c => this.entry(c, on)));
    if (!items.length && empty) node.append(this.el("p", "empty", empty));
  },
  message(node, role, text) {
    const m = this.el("div", "msg " + role, text);
    node.append(m);
    node.scrollTop = node.scrollHeight;
    return m;
  },
  results(node, items, on) {
    const wrap = this.el("div", "results");
    items.forEach(c => wrap.append(this.entry(c, on)));
    node.append(wrap);
    node.scrollTop = node.scrollHeight;
  }
};
