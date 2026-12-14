# AI mistakes scratchpad (working notes)

Quick notes whenever I catch the AI doing something wrong, or overrule it.
The best 3 + 1 went into AI_NOTES.md.

Format: date | area | what happened | how it was caught | fix

- 2026-12-13 | Part B llm.py | retry did not cover `RemoteDisconnected`; baseline crashed | real run traceback | retry ConnectionError + test
- 2026-12-13 | Part B runs | output piped through `sed` reported exit 0 on a crash | traceback in output | `set -o pipefail`
- 2026-12-13 | Part B baseline | saved only at the end; two partial runs lost to the daily quota | results file missing | resumable `__main__`
- 2026-12-13 | Part B llm.py | daily-quota 429 was retried 4 times with waits (useless) | read Google's error text | fail fast on "per day"
- 2026-12-13 | Part A tests | `node --test tests/` fails on Node 24 | test run failed | use `node --test`
- 2026-12-13 | Part A check | headless screenshots looked cut off (browser min width ~500 px), not a CSS bug | checked in a real 375 px iframe | DevTools emulation for checks
- 2026-12-13 | Part A UX | "Add to cart" did nothing | I clicked it | working cart + cart panel
- 2026-12-13 | Part A UX | I did not like the first design (small header links for flavours) | my review | redesign: flavour cards, sticky buy bar, accessibility
- 2026-12-13 | Part A data | removing a product showed a misleading "use a local server" error | I removed Hazelnut on purpose | catalogue-driven "not available" page
- 2026-12-14 | Part B report | report paired results by position, so a partial baseline would be mismatched | found while planning a 5-question run | pair by question text + tests
- Decision | I chose Part A over the AI's recommended Part C because of the deadline
- Decision | I decided against using a second free-tier key to get around the daily quota

## 2026-12-14 (afternoon): baseline run
- Ran the baseline after the quota reset; stopped it after 9 of 15 questions (the big model took
  15–98 s per answer and I had an exam). report.py compares only the 9 shared questions.
- Baseline 9/9 good, mine 8/9 (q2 missed "keep refrigerated"). I read the baseline answers myself;
  Claude suggested the verdicts.
- Later: resumed the baseline (q10–q15). Got q10–q14; q15 failed with the DAILY 429. Timeouts and
  503 retries had used up requests too (20 requests for 14 answers). Final comparison: 14 of 15,
  cost −79.0%, baseline 14/14 vs mine 13/14.

## 2026-12-14 (evening): Part A rebuilt in React
- I asked for a more modern UI in React (the brief allows React). Claude rebuilt Part A with
  React + Vite; content still only in JSON (now public/products, fetched at runtime).
- Re-ran my Hazelnut-removal test in the browser: the page still renders, the picker hides, the cart
  shows "No longer available", and the Hazelnut URL shows "not available". No crash.
- Asked for the date to be visible: the banner now shows "Ends 31 Dec 2026", the footer shows today's
  date + offer dates + banner shown/hidden, and ?today= adds a "Test date" strip under the header.
- AI MISTAKE (added to AI_NOTES as #4): after I typed a test date the banner hid, but the cart
  still said "use BREW15", because the cart hint ignored the offer dates. My typo 2026-14-12
  (month 14) also silently hid the offer. Fixed: the cart uses the same date check, there's a real
  coupon box (coupon.js + tests), and ?today= is validated. I asked to remove the date strip and
  footer box (they looked bad).
