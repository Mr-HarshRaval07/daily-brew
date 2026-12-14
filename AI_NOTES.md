# AI_NOTES

How I used and checked my AI coding tool (Claude Code) on this project. Every entry is a real
event; the full sessions are in `ai-logs/`. The AI drafted these notes from the session on my
request; I reviewed and approved them.

## 3 times the AI got something wrong or sub-optimal

### 1. Removing a product broke the page with a misleading error
- **What the AI did:** When a product was missing from `products/index.json`, the page threw an
  error telling the customer to "open it through a local server", which was wrong and confusing.
- **How I caught it:** I deliberately removed Hazelnut from `products/index.json` to check
  whether the template really is data-driven. The AI had not tested this case.
- **How I fixed it:** `products/index.json` is now treated as the catalogue. A product not listed
  shows "This product isn't available" with links to the listed products. I re-ran the same test
  after the React rebuild: still no crash, and a removed product left in the cart shows "No longer
  available".

### 2. The API retry missed dropped connections, and the crash was hidden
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

### 3. The cart offered BREW15 when the offer was over, and a typo'd test date hid the offer
- **What the AI did:** In the React version the banner followed the offer dates in
  `config/banner.json`, but the cart's "You can use code BREW15 at checkout" hint did not check
  them. So on a date after the offer, the banner was gone while the cart still promised the code.
  The `?today=` test date was also not validated: I typed `2026-14-12` (month 14), the page
  silently treated it as a broken date, and the offer disappeared with no explanation.
- **How I caught it:** I tested the banner with my own `?today=` dates in the browser and opened
  the cart. The page and the cart disagreed.
- **How I fixed it:**
  - The cart now uses the same `isBannerActive()` check as the banner. I also added a real coupon
    box: `src/lib/coupon.js` applies BREW15 (15% off above ₹999, only during the offer dates, as in
    the knowledge base), with Node tests and clear messages for a wrong, expired or too-small order.
  - `?today=` is validated (`toIsoDay()`, tested). An impossible date is ignored and today's real
    date is used. DD-MM-YYYY (14-12-2026) is accepted too.

## 1 decision I made against the AI's suggestion

- **AI suggested:** Part C (the "Where is my order?" support tool), because it connects to
  Part B's order-status questions (the sample `orders.csv` even contains our test order DB10231)
  and practises the data-structures questions from the live round.
- **I decided instead:** Part A (product page template + offer banner).
- **Why:** The deadline was the next night and the Part B baseline was blocked by the free-tier
  daily quota. Part A is self-contained and needs no API, so I could finish it while waiting.
  "A small thing done well beats a big thing half done."
