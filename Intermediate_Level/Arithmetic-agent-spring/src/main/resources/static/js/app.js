const log = document.getElementById("log");
const form = document.getElementById("ask");
const input = document.getElementById("q");

AIDO.message(log, "assistant", "Hi! Ask me one calculation, like 12 * 3 or square root of 144.");

form.addEventListener("submit", async event => {
  event.preventDefault();

  const prompt = input.value.trim();
  const button = form.querySelector("button");
  if (!prompt || button.disabled) return;

  input.value = "";
  button.disabled = true;
  AIDO.message(log, "user", prompt);
  const reply = AIDO.message(log, "assistant", "Calculating…");

  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt })
    });
    const data = await response.json();

    reply.textContent = data.message || "No reply received.";
    reply.classList.toggle("result", data.type === "RESULT");
    reply.classList.toggle("error", data.type === "ERROR");
  } catch (error) {
    reply.textContent = "Could not get a valid reply. Check that the server is running.";
    reply.classList.add("error");
  }

  button.disabled = false;
  input.focus();
});
