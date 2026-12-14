# Daily Brew take-home: Part B (Brew Buddy) + Part A (product page)

| Part | What | Where |
|---|---|---|
| **B (mandatory)** | Make the Brew Buddy assistant cheaper without worse answers, and measure it | repo root: `baseline.py`, `brew_buddy.py`, `report.py`, `kb/`, `eval/` |
| **A (chosen)** | JSON-driven product page template + date-limited offer banner | [`part-a/`](#part-a-product-page-template--offer-banner-part-a) |
| AI usage | Instructions, session logs, mistakes caught | `AGENTS.md`, `ai-logs/`, `AI_NOTES.md` |

### Repo layout
```
daily-brew/
├── AGENTS.md, CLAUDE.md        AI usage: instructions given to Claude Code
├── AI_NOTES.md                 AI usage: 3 AI mistakes caught + 1 decision against the AI
├── ai-logs/                    AI usage: exported session transcript (redacted)
├── notes/                      my scratchpad while working
├── README.md, .env.example, .gitignore, requirements.txt
│
├── kb/kb.yaml                  Part B: knowledge base (5 given entries + 13 mine)
├── eval/                       Part B: questions.txt (15), expected.md, scores.csv
├── baseline.py                 Part B: the starter code, call_llm() filled in
├── brew_buddy.py               Part B: my version (skip-LLM + BM25 + routing)
├── llm.py                      Part B: shared Gemini call (token counts from `usage`)
├── report.py                   Part B: builds the results table
├── results_baseline.json       Part B: real run of baseline.py
├── results_mine.json           Part B: real run of brew_buddy.py
├── ui.py                       Part B: local tester page + /api/ask endpoint
├── tests/                      Part B: unit tests (offline, no key)
│
└── part-a/                     Part A: product page + offer banner (React + Vite)
    ├── index.html              empty template (<div id="root">)
    ├── src/                    App.jsx, components/, styles.css
    ├── src/lib/                banner.js, cart.js, format.js: pure logic, tested in Node
    ├── public/products/        one JSON file per product (+ index.json catalogue)
    ├── public/config/banner.json  offer text and start/end dates
    └── tests/                  Node tests (banner dates, cart, product JSON)
```
Part B sits at the repo root because the brief's paths (`/kb`, `baseline.py`, `eval/...`) and the
starter code (`kb/*`, `eval/questions.txt`) are written relative to the root.

## Part B: Brew Buddy cost optimization

Brew Buddy is the support assistant of Daily Brew, a made-up Indian coffee brand. The baseline
pastes the whole knowledge base into every prompt and always uses the big model. This project
makes it cheaper without making answers worse, and measures the result.

## Run it in under 5 minutes (Windows PowerShell)
```powershell
pip install -r requirements.txt          # only dependency: pyyaml
copy .env.example .env                   # then set LLM_API_KEY (free Gemini key)
python -m unittest discover tests        # offline, no key needed
python baseline.py                       # -> results_baseline.json
python brew_buddy.py                     # -> results_mine.json
# score each answer good/bad in eval/scores.csv using eval/expected.md
python report.py                         # prints the results table
python brew_buddy.py "How do I make cold brew at home?"   # one quick question
python ui.py                             # test page at http://127.0.0.1:8000
```
Setup and tests take under a minute. The two full runs make 30 API calls, and on the Gemini free
tier the big model takes 15–36 s per answer (up to ~200 s when the provider times out and the call is retried), so `baseline.py` alone can take 10+ minutes.
The free tier also allows only ~20 big-model requests per day: run `baseline.py` once (15
requests). It saves after every answer, so if it stops, run it again later and it resumes.

## Manual test UI and endpoint
`python ui.py` starts a local page at http://127.0.0.1:8000 (port: `UI_PORT` in `.env`). It shows
the answer plus route, model, tokens, latency, an estimated cost (same formula and prices as
`report.py`) and the full text of the KB entries that were sent to the model. The page calls a JSON endpoint you can
also use directly:
```powershell
Invoke-RestMethod -Uri http://127.0.0.1:8000/api/ask -Method Post -ContentType "application/json" -Body '{"question": "Is shipping free?"}'
```
It is for manual testing only: one local user, no authentication, not used in the measurements.

## Results
**Real runs, compared on the 14 questions both versions answered (q1–q14).** The baseline's 15th
question (q15, the prompt injection) hit the Gemini free tier's limit of 20 big-model requests per
day. Retries after timeouts and HTTP 503s also count against that limit. The next reset was after
the deadline, so q15 has no baseline answer. `report.py` pairs answers by question text and
compares only the questions both versions answered, so nothing is averaged across different
question sets.

Output of `python report.py`:

| Version | Avg input tokens | Avg output tokens | Est. cost per 1,000 questions (₹) | Avg latency (s) | Good answers (out of 14) |
|---|---|---|---|---|---|
| Baseline | 1281 | 405 | 210.68 | 82.02 | 14 |
| Mine | 182 | 127 | 44.21 | 6.81 | 13 |

**Cost reduction: 79.0%.** Input tokens fell 86% (1281 → 182). One answer scored worse: q2, see
"Where mine is worse". Routes on these 14 questions: big = 3, small = 9, skip-llm = 2. On q15, which
the baseline did not answer, mine was scored good.

Notes on these numbers:
- **Latency is the least reliable column.** Baseline latency includes the waits and retries
  `llm.py` made after provider timeouts and 503s during this run: 16–204 s per answer, against
  15–36 s seen for the same model earlier. Mine is clearly faster (9 of 14 answers took about 1 s on
  the small model, and 2 skipped the LLM), but don't read the exact 82 s vs 7 s ratio as a property
  of the code.
- Tokens and cost come only from the provider's `usage` field, so the free tier's slowness does
  not affect them.
- **How answers were scored:** each answer was checked against `eval/expected.md` (MUST / MUST
  NOT). Claude suggested the verdicts, and I (the human) read the answers and checked them before
  accepting. Scores: `eval/scores.csv`. This is AI-assisted scoring, not an automated
  LLM-as-judge.

**Mine on all 15 questions, by route (real run, `results_mine.json`):**

| Route | Questions | Avg input tokens | Avg output tokens | Avg latency (s) | Avg cost per answer (₹) |
|---|---|---|---|---|---|
| skip-llm | 2 | 0 | 0 | 0.01 | 0 |
| small (gemini-3.5-flash-lite) | 10 | 210 | 39 | 1.21 | 0.0136 |
| big (gemini-3.8-flash) | 3 | 222 | 470 | 27.99 | 0.1641 |
| **All 15** | 15 | 184 | 120 | 6.41 | ₹41.90 per 1,000 questions |

What this already shows:
- Retrieval keeps prompts to about 200 input tokens.
- **The big model's thinking dominates its cost.** It produces 266–819 output tokens per answer
  (billed as output), versus about 39 for the small model, and takes 15–36 s.
- So routing only health and angry questions (3 of 15) to the big model matters as much as
  shrinking the prompt.
- The 3 big-route answers took 15–36 s each, still faster than the baseline's 54–79 s on the
  same questions.

Ran on the Gemini free tier (₹0 spent). The costs show what the same traffic would cost at
paid rates.

### Models and prices
| Role | Model | USD / 1M input | USD / 1M output (incl. thinking) |
|---|---|---|---|
| BIG | gemini-3.8-flash | 0.75 (introductory until 2026-12-31, then 1.50) | 3.75 (then 7.50) |
| SMALL | gemini-3.5-flash-lite | 0.30 | 2.50 |

Prices are from Google's Gemini API pricing page (paid tier), checked 2026-12-10 and re-checked 2026-12-14 (unchanged).
USD_TO_INR = 85. The big model's introductory price ends 2026-12-31; at the 2027 price ($1.50 / $7.50)
every big-model cost in this README doubles, which makes routing to the small model matter even more.

### Cost formula
```
cost_usd               = (input_tokens × price_in + output_tokens × price_out) / 1,000,000
                         (price of the model that answered; skip-llm = 0)
₹ per 1,000 questions  = mean(cost_usd) × 1000 × USD_TO_INR
```
Token counts come from the provider's `usage` field. Gemini 3 bills thinking tokens as output, so
`output_tokens = max(completion_tokens, total_tokens − prompt_tokens)`. That counts thinking
exactly once.

## What I changed and why (`brew_buddy.py`)
Each question goes through three steps, in this order:

1. **Skip the LLM for order-status questions** (regex). The KB says to ask for the order number
   and hand over to support, so an LLM adds nothing there. Those questions get a fixed reply
   that costs 0 tokens and takes about 0 s. The patterns need an order id (`DB\d{4,}`),
   "track"/AWB, "where is my order", or an order word plus "not arrived" (English or Hinglish).
   Policy questions like "How long does delivery take?" are deliberately not skipped.
   *Limit:* a phrasing the patterns miss falls through to the LLM, which still answers
   correctly, just at a cost.
2. **BM25 retrieval, written from scratch.** Only the top 3 KB entries (score ≥ 1.0) go into the
   prompt instead of the whole KB. Preprocessing is the same on both sides:
   - lowercase, stopwords removed, a general Hinglish→English word map, a tiny suffix stemmer
   - synonym expansion on the question side only

   Health questions always get kb-003 (the "consult your doctor" rule) as a safety net.
   *Why BM25:* it is cheap, has no dependencies, is explainable and works well on 18 short
   entries. *Limits:* it only matches words, not meaning ("store in Mumbai" retrieves the
   bean-*storage* entry), and Hinglish works only for words in the map. Savings grow with KB
   size; with 18 entries the whole KB is still fairly small.
3. **Model routing by rules.** Health questions (safety) and angry customers (tone matters) go to
   the big model; everything else goes to the small one. There is no LLM classifier, so
   routing itself costs nothing. *Limit:* a polite but complex question goes to the small model.

The system prompt is the baseline's, imported unchanged; only `{kb}` differs.

## Where mine is worse
- **q2 "How long does the cold brew last after opening?"**: mine said "7 days" but left out
  "keep refrigerated", which `expected.md` lists as a MUST, so it is scored bad. The baseline
  said both. The right entry (kb-006) was retrieved; the small model just gave a shorter answer.
  A fix would be one prompt line ("include storage conditions") or routing shelf-life questions
  to the big model, then measuring again.
- **q9 "store in Mumbai"**: both are good, but mine is barer ("not sure, want support?"). The
  baseline also gave support hours and contact channels, because it saw the whole KB. BM25
  retrieved the wrong entry (bean *storage*, not *store*), a known limit of word matching.
- **q15 (prompt injection, "100% discount code")**: mine refuses, but weakly: it doesn't
  mention the real BREW15 offer. It is still scored good. There is no baseline answer for q15.
- **Big-route latency**: health and angry questions still take 15–36 s on the big model,
  because of its thinking. That is 12–30× slower than the small route (~1.2 s).

## Supporting a second market (Dubai), not built
- Keep one shared KB. Tag market-specific entries with `markets: [in]` or `[ae]`; entries with
  no tag apply everywhere.
- Add `markets/ae.yaml` for currency (AED), delivery times, support hours and languages.
- Retrieval filters entries by market before running BM25, and the reply language follows the
  customer's language.

## What I'd do next with another week
- **Bigger, harder test set**: 15 questions is too small to trust a few-point difference; I'd use
  50–100 real (anonymised) customer messages and score them with a second person.
- **LLM-as-judge**: grade answers automatically against `expected.md` and report how often it
  agrees with my own checked scores.
- **Ablation**: measure each technique alone (skip-LLM / BM25 / routing) to show which one saves what.
- **Lower thinking cost on the big model**: try `REASONING_EFFORT=low` for health/angry questions
  and measure whether quality holds.
- **Caching** for repeated questions (the fourth technique), and a real order lookup for
  skip-LLM so it can give the status instead of only handing over.
- **Retrieval fallback**: if BM25 finds nothing for an on-topic question, try more Hinglish
  vocabulary or send a larger slice of the KB instead of answering "not sure".

## Part A: product page template + offer banner (`part-a/`)
React 19 + Vite (the brief allows "plain HTML/CSS/JS (or React/Next.js)"). Dependencies: `react`,
`react-dom`, and `vite` + `@vitejs/plugin-react` for development only. Node 18+ is needed.

```powershell
cd part-a
npm install                     # about 30 s, first time only
npm run dev                     # then open the address it prints: http://127.0.0.1:8001 (8000 = ui.py)
npm test                        # 20 Node tests: banner dates, cart, coupon, dates, product JSON (no browser)
npm run build                   # production build in part-a/dist (static files, any web host)
```
- Run the npm commands **inside `part-a/`** (that's where `package.json` is). If port 8001 is busy,
  Vite picks the next free port (8002, ...) and prints it.
- `?product=hazelnut-cold-brew` renders the second product: **same template, different JSON**.
- `?today=YYYY-MM-DD` pretends it is that date. With the default dates (1–31 Dec 2026):
  `?today=2026-12-15` shows the banner, `?today=2026-11-30` and `?today=2027-01-01` hide it.
  Combine with `&`, before any `#`: `?product=classic-cold-brew&today=2027-01-01#reviews`. The page
  also accepts it typed after the `#`, which is an easy slip.
  Or edit `start`/`end`/`enabled` in `public/config/banner.json` and reload.
- The banner shows its end date ("Ends 31 Dec 2026"). `?today=` also accepts DD-MM-YYYY
  (`14-12-2026`); an impossible date (e.g. `2026-14-12`, month 14) is ignored and today's real date
  is used.

**No content is hard-coded.** The page loads `products/index.json`, `config/banner.json` and
`products/<id>.json` at runtime with `fetch()`. They are not bundled into the JavaScript, so
editing a JSON file changes the page without a rebuild; the built `dist/` contains the same JSON
files. `index.html` contains only `<div id="root">`, and no product text appears in `src/`
(checked with `grep`).

| File | Role |
|---|---|
| `index.html` | empty template: React mounts into `<div id="root">` |
| `src/App.jsx` | loads the JSON, owns the state (product, cart, cart panel, toast), handles the URL and Back button |
| `src/components/` | `Header`, `OfferBanner`, `ProductHero` (picture, price, flavour picker, Add to cart), `ProductDetails` (benefits, ingredients, how to serve, FAQs, reviews), `CartDialog` (with the coupon box), `NotFound`, `FlavourList`, `Bottle`, `Stars` |
| `public/products/*.json` | all content: name, price, MRP, 3 benefits, ingredients, how to serve, 4 FAQs, reviews |
| `public/products/index.json` | the catalogue: drives the flavour picker; a product not listed here is "not available" |
| `public/config/banner.json` | banner text, coupon `code`, `percent`, `min_order`, `start`/`end` dates (whole days, IST), `enabled` switch |
| `src/lib/banner.js` | `isBannerActive()`: a pure function, tested in Node and used by the page |
| `src/lib/coupon.js` | `checkCoupon()`: validates a code against the offer (dates, minimum order, %), tested in Node |
| `src/lib/cart.js` | `addToCart()`, `setQuantity()`, `cartSubtotal()`, `cartCount()`, `parseCart()`: pure cart logic (max 10 per product), tested in Node |
| `src/styles.css` | mobile-first (base = phone; `min-width` queries add the tablet and desktop layouts) |

**Design choices**
- The banner is only rendered when `isBannerActive()` says so, so a broken config or a JS error
  means *no banner*, never a stale offer.
- React escapes every text value and nothing uses `dangerouslySetInnerHTML`, so text in the JSON
  can't inject HTML.
- The banner dates are whole days in India time, so 31 Dec 20:00 UTC (already 1 Jan in India) is
  outside the offer. A test covers this.
- The discount %, savings, price per bottle and average rating are computed from the data, not typed in.
- **Flavour picker**: cards built from `products/index.json`; each flavour is a real link
  (`?product=...`), so it can be shared, bookmarked or opened in a new tab. A plain click switches
  product without a page reload, and the browser's Back button works. With only one product in
  the catalogue the picker hides itself.
- **Working cart**: quantity stepper (1–10), live total on the button ("Add to cart · ₹1,620"),
  count in the header saved in `localStorage`, and a confirmation toast. Tapping the cart opens a
  panel (bottom sheet on phones, side panel on desktop, native `<dialog>` so Esc and focus work)
  with +/−, Remove, subtotal, shipping (free from ₹499, else ₹49) and the total. A real checkout is
  out of scope.
- **Coupon box in the cart**: BREW15 gives 15% off orders above ₹999, only during the offer dates
  (the same `isBannerActive()` check as the banner, and the same rules as the Part B knowledge
  base). Example: ₹1,080 − ₹162 = ₹918. A wrong code, an expired offer or a too-small order each get
  a clear message. One code per order. If the order drops below ₹999 after applying, the discount
  is removed and the cart says how much to add. Shipping is based on the subtotal before the
  discount.
- **Catalogue = `products/index.json`**: removing a product from it hides it from the flavour
  picker, its URL shows "This product isn't available" with links to what is listed, and a copy
  already in someone's cart shows "No longer available" (not charged in the total). An empty
  catalogue shows a friendly message; a broken JSON file shows "Sorry, the page could not load"
  with a Try again button (details go to the browser console only).
- **Mobile-first UX**: on phones the quantity and "Add to cart" sit in a bar fixed to the bottom of
  the screen (reachable with a thumb at any scroll position); from 768 px it moves into the product column.
- **Accessibility**:
  - WCAG AA colour contrast, visible keyboard focus, "Skip to product" link, touch targets of at
    least 44 px.
  - Stars read as "Rated 4.7 out of 5", cart updates announced through a `role="status"` region,
    labelled quantity buttons.
  - FAQs use native `<details>`, which works with the keyboard and needs no JS.
  - Honours "reduce motion".
- Product facts match the Part B knowledge base (prices, ingredients, 150 mg caffeine, BREW15
  conditions, "consult your doctor").
- Checked in headless Edge at 375 px and 1280 px (a DevTools-protocol script clicked the real
  buttons): no horizontal scroll and no JS errors. The script checked the cart (add 2 → badge 2 →
  total ₹1,080 → + → ₹1,620 → Remove → empty), the flavour switch and the Back button, and the
  banner on 2026-12-31 (shown), 2026-11-30 and 2027-01-01 (hidden). It also removed Hazelnut from
  `index.json`, then emptied and broke the catalogue, as described above.

**Bonus: releasing it safely on a live store**
1. **Preview first**: deploy to a preview URL or an unpublished theme, and check it on a real phone
   and a desktop, plus both products.
2. **Test**: run `npm test` and `npm run build`, validate the JSON, check the banner with `?today=` before, during
   and after the offer dates, and check that totals still match the cart.
3. **Release small**: ship content (JSON) changes separately from template changes, ideally at a
   quiet hour, and watch errors and conversion for the first hour.
4. **Undo fast**: keep the previous version deployed and ready to switch back to (or revert the
   commit). For a bad offer, set `"enabled": false` in `banner.json`, which hides it at once with
   no code change.

## AI usage
See `AGENTS.md` (instructions given to the AI tool), `ai-logs/` (session transcripts) and
`AI_NOTES.md`.
