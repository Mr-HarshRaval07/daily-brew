# AI_NOTES

How I used and checked my AI coding tool (Claude Code) on this project. Every entry is a real
event; the full sessions are in `ai-logs/`. The AI drafted these notes from the session on my
request; I reviewed and approved them.

## 3 times the AI got something wrong or sub-optimal

### 1. The "Add to cart" button did nothing
- **What the AI did:** It built the Part A product page with a big "Add to cart" button that had
  no behaviour at all: a placeholder on the most important control of a product page.
- **How I caught it:** I opened the page and clicked it. Nothing happened.
- **How I fixed it:** I asked for a working cart. Now there is a quantity stepper (1–10), a live
  total on the button, a cart count saved in the browser, and a cart panel with +/−, Remove,
  subtotal and shipping. The cart logic is in a pure module (`part-a/cart.js`) with Node tests.

### 2. Removing a product broke the page with a misleading error
- **What the AI did:** When a product was missing from `products/index.json`, the page threw an
  error telling the customer to "open it through a local server", which was wrong and confusing.
- **How I caught it:** I deliberately removed Hazelnut from `products/index.json` to check
  whether the template really is data-driven. The AI had not tested this case.
- **How I fixed it:** `products/index.json` is now treated as the catalogue. A product not listed
  shows "This product isn't available" with links to the listed products, and the "local server"
  hint only appears when the page really is opened from a file.

### 3. The API retry missed dropped connections, and the crash was hidden
- **What the AI did:** `llm.py` retried HTTP 429/5xx but not `http.client.RemoteDisconnected`
  (the server closing the connection), which is not a `URLError`. On the first real baseline run
  the Gemini free tier dropped a connection and the whole run crashed. Because the output was piped
  through a filter, the command still reported exit code 0. The baseline also only saved at
  the end, so the partial run was lost.
- **How I caught it:** The real run's output showed a traceback even though it "succeeded", and
  `results_baseline.json` did not exist.
- **How I fixed it:**
  - Dropped connections are retried, with a test that simulates the server hanging up.
  - Runs use `pipefail` so failures show.
  - The baseline saves after every answer and resumes where it stopped.
  - A 429 that says the *daily* quota is used up now fails at once instead of retrying.

## 1 decision I made against the AI's suggestion

- **AI suggested:** Part C (the "Where is my order?" support tool), because it connects to
  Part B's order-status questions (the sample `orders.csv` even contains our test order DB10231)
  and practises the data-structures questions from the live round.
- **I decided instead:** Part A (product page template + offer banner).
- **Why:** The deadline was the next night and the Part B baseline was blocked by the free-tier
  daily quota. Part A is self-contained and needs no API, so I could finish it while waiting.
  "A small thing done well beats a big thing half done."
