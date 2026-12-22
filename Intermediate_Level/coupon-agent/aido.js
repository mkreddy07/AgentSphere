// Display helpers only: no data access, no LLM calls.
const AIDO = {
  el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  },
  state(c) {
    if (c.status === "locked" || c.used >= c.max_uses) return "locked";
    if (c.expires_at && c.expires_at < new Date().toISOString().slice(0, 10)) return "expired";
    return "active";
  },
  ticket(c, on, rows) {
    const s = this.state(c), box = this.el("article", "ticket " + s);
    const stub = this.el("div", "stub");
    stub.append(this.el("span", "disc", c.discount || "Coupon"),
      this.el("span", "aud", c.audience === "user" ? "For " + c.assigned_to : "Everyone"));
    const body = this.el("div", "tbody"), top = this.el("div", "top");
    top.append(this.el("span", "code", c.code),
      this.el("span", "chip " + s, s === "locked" ? "Locked" : s === "expired" ? "Expired" : "Active"));
    const meter = this.el("div", "meter"), fill = this.el("i");
    fill.style.width = Math.min(100, (c.used / c.max_uses) * 100) + "%";
    meter.append(fill);
    const left = Math.max(0, c.max_uses - c.used);
    body.append(top);
    if (c.description) body.append(this.el("p", "desc", c.description));
    body.append(meter, this.el("p", "meta",
      `${c.used} of ${c.max_uses} used, ${left} left` + (c.expires_at ? ` · valid until ${c.expires_at}` : "")));
    if (on) {
      const acts = this.el("div", "acts");
      for (const [label, fn, cls] of [["Redeem", on.redeem, "primary"], ["Usage", c2 => on.usage(c2, box), ""],
        ["Copy code", on.copy, ""], ["Delete", on.remove, "quiet"]]) {
        const b = this.el("button", cls, label);
        b.onclick = () => fn(c);
        acts.append(b);
      }
      body.append(acts);
    }
    box.append(stub, body);
    if (rows) this.showUsage(box, rows);
    return box;
  },
  showUsage(box, rows) {
    box.querySelector(".log")?.remove();
    const log = this.el("ul", "log");
    if (!rows.length) log.append(this.el("li", "", "Not used yet."));
    rows.forEach(r => {
      const li = this.el("li", r.outcome);
      li.append(this.el("b", "", r.outcome === "accepted" ? "Accepted" : "Rejected"),
        document.createTextNode(` ${r.customer || "anyone"}${r.reason ? ", " + r.reason : ""} · ${new Date(r.created_at).toLocaleString()}`));
      log.append(li);
    });
    box.querySelector(".tbody").append(log);
  },
  list(node, items, on, empty) {
    node.replaceChildren(...items.map(c => this.ticket(c, on)));
    if (!items.length && empty) node.append(this.el("p", "empty", empty));
  },
  message(node, role, text) {
    const m = this.el("div", "msg " + role, text);
    node.append(m);
    node.scrollTop = node.scrollHeight;
    return m;
  },
  results(node, items, on, usages) {
    const wrap = this.el("div", "results");
    items.forEach(c => wrap.append(this.ticket(c, on, usages?.get(c.id))));
    node.append(wrap);
    node.scrollTop = node.scrollHeight;
  }
};
