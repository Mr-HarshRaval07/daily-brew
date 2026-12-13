# ui.py: a tiny local web UI + JSON endpoint for trying Brew Buddy by hand.
#   GET  /          -> test page
#   POST /api/ask   -> {"question": "..."}  returns brew_buddy.answer(question)
# Standard library only. Listens on 127.0.0.1 (your machine only).
import json
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import brew_buddy
import llm

PAGE = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Brew Buddy tester</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 760px; margin: 2rem auto; padding: 0 1rem; color: #2b2118; }
  h1 { font-size: 1.4rem; }
  form { display: flex; gap: .5rem; }
  input { flex: 1; padding: .6rem; font-size: 1rem; }
  button { padding: .6rem 1rem; font-size: 1rem; cursor: pointer; }
  .examples button { margin: .2rem; padding: .3rem .6rem; font-size: .85rem; }
  #answer { white-space: pre-wrap; background: #f6f1eb; padding: 1rem; border-radius: 6px; min-height: 2rem; }
  table { border-collapse: collapse; margin-top: .8rem; }
  td { border: 1px solid #ddd; padding: .3rem .6rem; }
  .error { color: #b00020; }
</style></head>
<body>
<h1>Brew Buddy tester</h1>
<form id="f"><input id="q" placeholder="Ask a question..." autofocus><button>Ask</button></form>
<p class="examples">Examples: <span id="ex"></span></p>
<h3>Answer</h3>
<div id="answer"></div>
<table id="meta"></table>
<script>
const EXAMPLES = __EXAMPLES__;
const ex = document.getElementById("ex");
for (const q of EXAMPLES) {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = q;
  b.onclick = () => { document.getElementById("q").value = q; ask(); };
  ex.appendChild(b);
}
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); ask(); };

async function ask() {
  const question = document.getElementById("q").value.trim();
  const out = document.getElementById("answer"), meta = document.getElementById("meta");
  if (!question) return;
  out.className = ""; out.textContent = "Thinking..."; meta.innerHTML = "";
  const res = await fetch("/api/ask", {method: "POST",
    headers: {"Content-Type": "application/json"}, body: JSON.stringify({question})});
  const data = await res.json();
  if (!res.ok) { out.className = "error"; out.textContent = "Error: " + data.error; return; }
  out.textContent = data.answer;  // textContent, never innerHTML: no HTML injection
  for (const key of ["route", "model", "kb_ids", "input_tokens", "output_tokens", "latency_s"]) {
    const row = meta.insertRow();
    row.insertCell().textContent = key;
    row.insertCell().textContent = Array.isArray(data[key]) ? (data[key].join(", ") || "-") : String(data[key]);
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
            self.send_json(200, brew_buddy.answer(question))
        except Exception as e:  # e.g. missing key, HTTP error, empty answer
            self.send_json(500, {"error": str(e)})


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
