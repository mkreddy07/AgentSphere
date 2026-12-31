// Display helper only: no server calls, no calculations.
const AIDO = {
  message(log, role, text) {
    const bubble = document.createElement("div");
    bubble.className = "msg " + role;
    bubble.textContent = text;
    log.append(bubble);
    log.scrollTop = log.scrollHeight;
    return bubble;
  }
};