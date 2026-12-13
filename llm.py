# llm.py: one small client for any OpenAI-compatible chat endpoint (Gemini, Groq, OpenAI...).
# Standard library only. Settings come from .env (real environment variables win).
import json
import os
import sys
import time
import urllib.error
import urllib.request

ENV_FILE = ".env"


def load_env(path=ENV_FILE):
    """Tiny .env reader: KEY=value lines, '#' comments and blank lines ignored."""
    values = {}
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, value = line.split("=", 1)
                values[key.strip()] = value.strip().strip('"').strip("'")
    return values


def setting(name, default=""):
    """Real environment variable first, then .env, then the default."""
    if name in os.environ:
        return os.environ[name]
    return load_env().get(name, default)


def call_llm(system, user, model=None):
    """Send one chat request. Returns (answer_text, input_tokens, output_tokens).
    Token counts come from the provider's `usage` field, never estimated."""
    base_url = setting("LLM_BASE_URL").rstrip("/")
    api_key = setting("LLM_API_KEY")
    if not base_url or not api_key:
        raise RuntimeError("Set LLM_BASE_URL and LLM_API_KEY in .env")
    model = model or setting("BIG_MODEL")

    body = {
        "model": model,
        "messages": [{"role": "system", "content": system},
                     {"role": "user", "content": user}],
        # On Gemini 3.x thinking shares this budget, so it must be generous.
        "max_tokens": int(setting("MAX_TOKENS", "2048")),
    }
    # Optional settings: only sent when filled in (Google advises default temperature).
    if setting("TEMPERATURE"):
        body["temperature"] = float(setting("TEMPERATURE"))
    if setting("REASONING_EFFORT"):
        body["reasoning_effort"] = setting("REASONING_EFFORT")

    data = post_with_retries(base_url + "/chat/completions", api_key, body)

    choice = data["choices"][0]
    text = (choice.get("message", {}).get("content") or "").strip()
    if not text:
        raise RuntimeError(
            f"Empty answer from {model} (finish_reason={choice.get('finish_reason')}). "
            "Thinking may have used the whole budget: raise MAX_TOKENS.")

    usage = data.get("usage")
    if not usage:
        raise RuntimeError("Response has no 'usage' field; refusing to guess token counts.")
    input_tokens = usage["prompt_tokens"]
    completion = usage.get("completion_tokens", 0)
    total = usage.get("total_tokens", input_tokens + completion)
    # Thinking tokens are billed as output. Some providers leave them out of
    # completion_tokens but include them in total_tokens; taking the larger of the
    # two counts thinking exactly once.
    output_tokens = max(completion, total - input_tokens)
    return text, input_tokens, output_tokens


def post_with_retries(url, api_key, body):
    """POST JSON; on HTTP 429 / 5xx / network error, back off and retry."""
    max_retries = int(setting("MAX_RETRIES", "4"))
    payload = json.dumps(body).encode("utf-8")
    headers = {"Content-Type": "application/json", "Authorization": f"Bearer {api_key}"}

    for attempt in range(max_retries + 1):
        request = urllib.request.Request(url, data=payload, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(request, timeout=120) as response:
                return json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", errors="replace")
            # A per-minute 429 clears after a short wait; a per-DAY quota does not, so
            # retrying it only wastes time.
            daily_limit = e.code == 429 and ("per day" in detail.lower() or "perday" in detail.lower())
            retryable = (e.code == 429 or e.code >= 500) and not daily_limit
            if not retryable or attempt == max_retries:
                hint = " [daily quota used up: wait for the reset, retrying won't help]" if daily_limit else ""
                raise RuntimeError(f"HTTP {e.code} from provider{hint}: {detail[:500]}") from None
            reason = f"HTTP {e.code}"
        except (urllib.error.URLError, ConnectionError, TimeoutError) as e:
            # ConnectionError covers http.client.RemoteDisconnected (server hung up
            # without replying), which is NOT a URLError; seen on the Gemini free tier.
            if attempt == max_retries:
                raise RuntimeError(f"Network error: {e}") from None
            reason = f"network error ({type(e).__name__})"

        wait = 2 ** (attempt + 1)  # 2, 4, 8, 16 s
        print(f"WARNING: {reason}; retrying in {wait}s. This question's latency "
              f"includes the wait.", file=sys.stderr)
        time.sleep(wait)
