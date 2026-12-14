# ui.py: a tiny local web UI + JSON endpoint for trying Brew Buddy by hand.
#   GET  /          -> test page
#   POST /api/ask   -> {"question": "..."}  returns brew_buddy.answer(question)
#                      plus the text of the KB entries used and an estimated cost.
# Standard library only. Listens on 127.0.0.1 (your machine only).
# For manual testing only: the measured numbers come from brew_buddy.py + report.py.
import json
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import brew_buddy
import llm
import report

PAGE = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Brew Buddy tester</title>
<style>
  :root { --ink:#2a1a10; --muted:#6b5d52; --cream:#faf6f1; --line:#e7ddd2; --card:#fff; --focus:#c8702a; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: var(--ink);
         background: var(--cream); line-height: 1.5; }
  :focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
  header { background: var(--ink); color: #fff; padding: 1rem; }
  header h1 { margin: 0; font-size: 1.25rem; }
  header p { margin: .2rem 0 0; color: #e3d3c3; font-size: .9rem; }
  main { max-width: 820px; margin: 0 auto; padding: 1rem; }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 1rem; margin-bottom: 1rem; }
  label { font-weight: 700; display: block; margin-bottom: .4rem; }
  .ask { display: flex; gap: .5rem; }
  .ask input { flex: 1; min-width: 0; padding: .75rem .9rem; font: inherit; border: 1.5px solid var(--line); border-radius: 10px; }
  .ask button { padding: 0 1.2rem; min-height: 48px; font: inherit; font-weight: 700; border: 0; border-radius: 10px;
                background: var(--ink); color: #fff; cursor: pointer; }
  .ask button:disabled { opacity: .6; cursor: wait; }
  .examples { display: flex; flex-wrap: wrap; gap: .4rem; margin-top: .8rem; }
  .examples button { border: 1px solid var(--line); background: var(--cream); color: var(--ink); border-radius: 999px;
                     padding: .35rem .75rem; font: inherit; font-size: .85rem; cursor: pointer; min-height: 36px; text-align: left; }
  .examples button:hover { border-color: var(--ink); }
  h2 { font-size: 1.05rem; margin: 0 0 .6rem; }
  .question { color: var(--muted); margin: 0 0 .6rem; }
  .answer { white-space: pre-wrap; font-size: 1.02rem; }
  .meta { display: flex; flex-wrap: wrap; gap: .4rem; margin-top: .9rem; }
  .pill { font-size: .8rem; padding: .2rem .65rem; border-radius: 999px; background: var(--cream); border: 1px solid var(--line); }
  .route { font-weight: 700; color: #fff; border: 0; }
  .route.skip-llm { background: #1d6b36; } .route.small { background: #1f5a96; } .route.big { background: #a8441a; }
  details { margin-top: .8rem; } summary { cursor: pointer; font-weight: 600; min-height: 32px; }
  .kb { list-style: none; padding: 0; margin: .5rem 0 0; display: grid; gap: .5rem; }
  .kb li { background: var(--cream); border-radius: 10px; padding: .6rem .75rem; font-size: .9rem; }
  .kb b { display: block; font-size: .8rem; color: var(--muted); }
  .error { border-color: #e7b4b4; background: #fff6f6; }
  .error h2 { color: #a1001b; }
  .history { list-style: none; padding: 0; margin: 0; }
  .history li { border-top: 1px solid var(--line); }
  .history li:first-child { border-top: 0; }
  .history button { width: 100%; display: flex; justify-content: space-between; gap: .6rem; padding: .6rem 0; border: 0;
                    background: none; font: inherit; color: var(--ink); text-align: left; cursor: pointer; min-height: 44px; }
  .history .r { flex-shrink: 0; font-size: .8rem; color: var(--muted); }
  .muted { color: var(--muted); font-size: .85rem; }
  @media (max-width: 480px) { .ask { flex-direction: column; } }
</style></head>
<body>
<header>
  <h1>Brew Buddy tester</h1>
  <p>Ask a question and see the answer, the route it took, the KB entries used, tokens and cost.</p>
</header>
<main>
  <section class="card" aria-labelledby="ask-title">
    <form id="f" class="ask-form">
      <label id="ask-title" for="q">Your question</label>
      <div class="ask">
        <input id="q" autocomplete="off" placeholder="e.g. How long does cold brew last after opening?" autofocus>
        <button id="send">Ask</button>
      </div>
    </form>
  </section>

  <div id="result" aria-live="polite"></div>

  <section class="card" aria-labelledby="ex-title">
    <h2 id="ex-title">Try one of the 15 eval questions</h2>
    <div class="examples" id="ex"></div>
  </section>

  <section class="card" id="history-card" hidden aria-labelledby="h-title">
    <h2 id="h-title">This session</h2>
    <ul class="history" id="history"></ul>
  </section>

  <p class="muted">Cost = (input × price_in + output × price_out) / 1,000,000 × USD_TO_INR, using the
  paid-tier prices in .env for the model that answered (skip-llm = ₹0). Manual testing only:
  the README numbers come from <code>brew_buddy.py</code> + <code>report.py</code>.</p>
</main>
<script>
const EXAMPLES = __EXAMPLES__;
const ROUTE_NAMES = {"skip-llm": "Skipped LLM", "small": "Small model", "big": "Big model"};
const results = [];   // answers from this session, newest first

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;   // textContent only: no HTML injection
  return n;
}

const ex = document.getElementById("ex");
for (const q of EXAMPLES) {
  const b = el("button", null, q);
  b.type = "button";
  b.onclick = () => {
    document.getElementById("q").value = q;
    window.scrollTo({top: 0, behavior: "smooth"});   // answer appears under the question box
    ask();
  };
  ex.appendChild(b);
}
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); ask(); };

function showAnswer(question, data) {
  const card = el("section", "card");
  card.append(el("h2", null, "Answer"), el("p", "question", "Q: " + question), el("div", "answer", data.answer));
  const meta = el("div", "meta");
  meta.append(el("span", "pill route " + data.route, ROUTE_NAMES[data.route] || data.route));
  if (data.model) meta.append(el("span", "pill", data.model));
  meta.append(el("span", "pill", `${data.input_tokens} in · ${data.output_tokens} out tokens`),
              el("span", "pill", `${data.latency_s} s`),
              el("span", "pill", data.est_cost_inr === null ? "cost: n/a" : `≈ ₹${data.est_cost_inr.toFixed(4)}`));
  card.append(meta);
  const d = el("details");
  const n = (data.kb_entries || []).length;
  d.append(el("summary", null, data.route === "skip-llm" ? "No KB used (fixed hand-over reply)"
                                : n ? `KB entries sent to the model (${n})` : "No KB entries matched"));
  const list = el("ul", "kb");
  for (const k of data.kb_entries || []) {
    const li = el("li");
    li.append(el("b", null, k.id), document.createTextNode(k.text));
    list.append(li);
  }
  d.append(list);
  if (n) d.open = true;
  card.append(d);
  document.getElementById("result").replaceChildren(card);
}

function showError(question, message) {
  const card = el("section", "card error");
  card.append(el("h2", null, "Could not answer"), el("p", "question", "Q: " + question), el("p", null, message));
  document.getElementById("result").replaceChildren(card);
}

function addHistory(question, data) {
  results.unshift({question, data});
  const list = document.getElementById("history");
  list.replaceChildren();
  for (const r of results) {
    const li = el("li");
    const b = el("button");
    b.type = "button";
    b.append(el("span", null, r.question), el("span", "r", ROUTE_NAMES[r.data.route] || r.data.route));
    b.onclick = () => showAnswer(r.question, r.data);
    li.append(b);
    list.append(li);
  }
  document.getElementById("history-card").hidden = false;
}

async function ask() {
  const input = document.getElementById("q"), send = document.getElementById("send");
  const question = input.value.trim();
  if (!question) { input.focus(); return; }
  send.disabled = true; send.textContent = "Thinking…";
  document.getElementById("result").replaceChildren(el("section", "card", "Thinking…"));
  try {
    const res = await fetch("/api/ask", {method: "POST",
      headers: {"Content-Type": "application/json"}, body: JSON.stringify({question})});
    const data = await res.json();
    if (!res.ok) showError(question, data.error);
    else { showAnswer(question, data); addHistory(question, data); }
  } catch (e) {
    showError(question, "The tester server is not reachable. Is `python ui.py` still running?");
  } finally {
    send.disabled = false; send.textContent = "Ask";
  }
}
</script>
</body></html>
"""


def build_page():
    with open("eval/questions.txt", encoding="utf-8") as f:
        examples = [q.strip() for q in f if q.strip()]
    # "</" escaped so a question can never close the <script> tag
    return PAGE.replace("__EXAMPLES__", json.dumps(examples).replace("</", "<\\/"))


def estimate_cost_inr(result):
    """Same formula and .env prices as report.py; None if prices are not set."""
    try:
        return report.cost_usd(result, report.prices()) * float(llm.setting("USD_TO_INR"))
    except (ValueError, KeyError):
        return None


def friendly_error(message):
    if "daily quota" in message:
        return ("The free-tier daily limit for this model is used up, so this question can't be "
                "answered right now (it resets around midnight Pacific time). Questions routed to the "
                "small model may still work. Details: " + message[:300])
    return message


class Handler(BaseHTTPRequestHandler):
    def send_json(self, status, data):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path != "/":
            return self.send_json(404, {"error": "not found"})
        body = build_page().encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path != "/api/ask":
            return self.send_json(404, {"error": "not found"})
        try:
            length = int(self.headers.get("Content-Length", 0))
            question = str(json.loads(self.rfile.read(length) or b"{}").get("question", "")).strip()
        except (ValueError, AttributeError):
            return self.send_json(400, {"error": "send JSON like {\"question\": \"...\"}"})
        if not question:
            return self.send_json(400, {"error": "question is empty"})
        try:
            result = brew_buddy.answer(question)
        except Exception as e:  # e.g. missing key, HTTP error, empty answer
            return self.send_json(500, {"error": friendly_error(str(e))})
        # Extra fields for the page only (not part of the measured results)
        kb_text = {e["id"]: e["text"] for e in brew_buddy.load_kb()}
        result["kb_entries"] = [{"id": i, "text": kb_text.get(i, "")} for i in result["kb_ids"]]
        result["est_cost_inr"] = estimate_cost_inr(result)
        self.send_json(200, result)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    port = int(llm.setting("UI_PORT", "8000"))
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"Brew Buddy tester on http://127.0.0.1:{port}  (Ctrl+C to stop)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
