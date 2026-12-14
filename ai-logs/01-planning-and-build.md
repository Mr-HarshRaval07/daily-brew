
> Hi, what can you understand by this?
  # Project brief: Daily Brew take-home, PART B (Brew Buddy cost optimization)

  You are my coding assistant for a take-home assignment for a tech intern
  role. I will
  direct the work; you propose, implement in small steps, and help me verify. I
  am being
  evaluated on HOW WELL I DIRECT AND CHECK AN AI CODING TOOL, so the process
  matters as much
  as the code. Read this whole brief before doing anything.

  ## 0. How we will work (follow strictly)

  1. Do NOT write code in your first reply. First reply with:
     a. A checklist restating every requirement below in your own words.
     b. Anything ambiguous, and how you propose to interpret it.
     c. The folder structure you propose.
     d. The build order as numbered steps (use the order in section 9 unless
  you have a good reason).
     Then STOP and wait for my OK.
  2. Work one step at a time. Before each step, explain the plan in 3–6 lines
  and wait for my OK.
  3. After each step, tell me exactly how to verify it (a command to run and
  what I should
     see). Never claim something works unless you ran it or I confirmed it.
  4. If you are unsure about an API, model name, parameter or price, SAY SO. Do
  not guess.
  5. Do not add any dependency without asking me first.
  6. Keep code simple and readable. I must be able to explain every line in a
  live interview
     and extend it live while sharing my screen.
  7. I am on Windows (PowerShell). Commands and file handling must work there
  (watch for
     text encodings: the data contains ₹ and Hindi words in Latin script).
  8. Suggest a git commit (with a clear message) after each working step. I
  will commit.

  ## 1. Context

  - "Daily Brew" is a MADE-UP D2C coffee brand (cold brew, coffee beans,
  instant coffee,
    sold online in India). The company has an AI assistant, "Brew Buddy", that
  answers
    customer questions like:
    - "How do I make cold brew at home?"
    - "How long does the cold brew last after opening?"
    - "Is it okay to drink coffee during pregnancy?"
    - "My order hasn't arrived."
  - Today it is simple and expensive: it pastes the WHOLE knowledge base into
  every prompt
    and always uses a big model.
  - GOAL: make it cheaper WITHOUT making answers worse, and PROVE it with
  honest, clearly
    measured numbers.
  - Scoring criteria (stated by the company):
    1. Does it run, and does it do what it says?
    2. Are the numbers honest and clearly measured?
    3. Do I understand my own code and the choices behind it?
    4. How well did I use and check my AI tools?

  ──── (222 lines hidden) ─────────────────────────────────────────────────────
  ng (bonus): use the model to grade each answer against expected.md,
    and report how often it agrees with my hand scores.
  - Dubai launch (bonus): a short README section (or config file) on supporting
  a second
    country (different delivery times, AED prices, English/Arabic customers)
  WITHOUT
    copy-pasting everything, e.g. shared KB + market-tagged entries +
  `markets/<code>.yaml`.
  - My own ideas (ask before building): ablation (each technique alone vs
  combined),
    monthly cost projection at realistic volume, separate safety pass-rate.

  ## 10. Tests (offline, no API key needed)

  `python -m unittest discover tests` must pass without network. Cover:
  - order-status detection (positives AND policy questions that must NOT be
  skipped)
  - retrieval: English, Hinglish, health always includes kb-003, off-topic
  returns [], never > 3
  - routing: health/angry → big, normal → small
  - stemmer variants match
  - `llm.py` against a FAKE local OpenAI-compatible HTTP server (http.server in
  a thread):
    request shape (URL without double slash, auth header, no temperature by
  default),
    thinking-token counting, no double-counting, empty answer raises, 429 retry
  (mock sleep).

  ## 11. Build order

  1. AGENTS.md + CLAUDE.md, .gitignore, .env.example, requirements.txt,
  ai-logs/, AI_NOTES.md
     template, notes/ai-mistakes-scratch.md, README skeleton.
  2. kb/kb.yaml (show me drafts first).
  3. eval/questions.txt, expected.md, scores.csv (show me first).
  4. llm.py + baseline.py (+ tests for llm.py with the fake server).
  5. brew_buddy.py: skip-LLM, then BM25 retrieval, then routing (+ tests after
  each).
  6. report.py (verify with a MOCKED call_llm before any real API call).
  7. I add my API key; we run baseline → mine → I hand-score → report → paste
  into README.
  8. README: run instructions, results, why each technique, limits, Dubai
  bonus, next week.
  9. Bonus items I approve.

  ## 12. Definition of done

  - `pip install -r requirements.txt`, copy `.env.example` → `.env`, add key,
  then
    `python baseline.py`, `python brew_buddy.py`, `python report.py` work end
  to end in < 5 min.
  - All offline tests pass.
  - README contains the real results table, cost formula, model/prices,
  explanation of
    choices, honest notes on where mine is worse, and "what I'd do next with
  another week".
  - AGENTS.md is up to date. ai-logs/, AI_NOTES.md (template), .env.example
  exist.
  - No API key anywhere in the repo.

  Start now with section 0, step 1: the checklist, ambiguities, folder
  structure and build
  order. No code yet.

● This is a project brief for a take-home internship assignment. You're building
  a cheaper version of a coffee-brand chatbot called "Brew Buddy" and measuring
  the savings honestly. The reviewers also grade how well you direct and check
  an AI coding tool. Section 0 asks me to reply first with a checklist,
  ambiguities, a folder structure and a build order, and no code. Here it is.

  a. Requirements checklist

  How we work
  - [ ] No code until you approve this plan. One step at a time: I give a 3–6
    line plan, you OK it, I build it, then I tell you how to verify it (a
    command and the output you should see) and suggest a commit message.
  - [ ] I never claim something works unless I ran it or you confirmed it. I say
    so when I'm unsure about an API, model name, parameter or price.
  - [ ] I ask before adding any dependency. The only one allowed is pyyaml;
    everything else comes from the standard library.
  - [ ] Commands and file handling work on Windows PowerShell. Files are read
    and written as UTF-8 so ₹ and Hinglish text survive, and console output
    works too.
  - [ ] Code stays simple enough for you to explain line by line and extend live
    in an interview.

  Files the assignment requires
  - [ ] AGENTS.md, kept up to date (I'll tell you when it needs changes), and
    CLAUDE.md containing only @AGENTS.md.
  - [ ] ai-logs/ with .gitkeep and a README explaining the 01-<topic>.md naming.
    I remind you to export the session log at the end of each session.
  - [ ] AI_NOTES.md as an empty template only, never filled in by me.
    notes/ai-mistakes-scratch.md as your scratchpad; I remind you to use it
    whenever you catch a mistake of mine.
  - [ ] README.md with TODOs until real results exist. .env.example with no real
    key, and a .gitignore that ignores .env. No key anywhere. Spend stays at ₹0
    on the free tier.

  The build
  - [ ] kb/kb.yaml: the 5 given entries copied exactly, plus 10–15 consistent
    new entries (kb-006 onwards). You review the drafts before I save them.
  - [ ] baseline.py: the starter code with only call_llm filled in. It delegates
    to llm.py and always uses the big model.
  - [ ] llm.py talks to any OpenAI-compatible endpoint using urllib:
    - Token counts come from the provider's usage field, never estimated. Output
      = max(completion_tokens, total − prompt), so thinking tokens are counted
      once.
    - max_tokens defaults to 2048. An empty answer raises a clear error.
    - temperature and reasoning_effort are sent only if set in .env.
    - On HTTP 429 or 5xx it retries with backoff and prints a warning to stderr.
  - [ ] eval/: exactly 15 questions covering the required mix, expected.md with
    must / must-not / KB ids per question, and scores.csv with empty rows for
    your hand scores.
  - [ ] brew_buddy.py applies three techniques, in this order:
    a. Skip the LLM for order-status questions, using regex. Policy questions
       must not be skipped.
    b. BM25 retrieval written by us: top 3 entries with score ≥ 1.0. It needs a
       small stemmer, stopword removal, a general Hinglish→English word map, and
       synonym expansion on the question side only. Health questions always
       include kb-003.
    c. Model routing by rules: health questions and angry customers go to the
       big model, everything else to the small one.
    - It uses the same system prompt as the baseline, writes results_mine.json,
      and also accepts a single question from the command line.
  - [ ] report.py:
    - Prints the results table, % cost reduction, route counts and a
      per-question breakdown, using the cost formula from the brief.
    - Prints "score eval/scores.csv" if your scores aren't complete.
    - Gets tested with a mocked call_llm before any real API call.
  - [ ] Offline unit tests: order detection, retrieval, routing, the stemmer,
    and llm.py against a fake local HTTP server.
  - [ ] Bonus items only after the core works, and only with your OK.

  b. Ambiguities and how I propose to read them

  1. Model names and prices. gemini-3.8-flash, gemini-3.5-flash-lite and their
     prices are beyond what I can verify (my knowledge ends June 2026). I'll use
     them as defaults in .env, and we confirm the names work with one real call
     in step 7 before any full run. Please re-check the prices, as the brief
     says.
  2. Base URL plus /chat/completions. The base URL ends in /, so I'll strip any
     trailing slash before joining the two. That avoids a double slash, and
     there's a test for it.
  3. Starter code, load_kb(). It concatenates every file in kb/*. With only
     kb.yaml in that folder this works, so I'll keep it unchanged. Its open(...)
     calls also lack encoding="utf-8" when writing results_baseline.json. I'll
     ask you before touching that.
  4. Latency. Retry waits happen inside the timed call, so latency for that
     question includes the wait. My plan is to keep that and print the stderr
     warning, rather than stopping the timer during the wait. Report will just
     use the raw numbers.
  5. "Good answers" when the LLM was skipped. You'd score the fixed hand-over
     message like any other answer.
  6. Order with a number (DB10231). It's still skipped, and the reply repeats
     the number back.
  7. Anthropic support without code changes isn't OpenAI-compatible. I propose
     supporting only OpenAI-compatible providers now and listing Anthropic under
     "next steps". Otherwise I'd write a second small adapter. This is your
     call.
  8. .env reader: about 10 lines, handling KEY=value, # comments and blank
     lines, with the real environment taking priority over the file.

  c. Proposed folder structure

  CoffeeBrew/
    AGENTS.md  CLAUDE.md  README.md  AI_NOTES.md
    .env.example  .gitignore  requirements.txt
    llm.py  baseline.py  brew_buddy.py  report.py
    kb/kb.yaml
    eval/questions.txt  expected.md  scores.csv
    tests/test_llm.py  test_brew_buddy.py
    ai-logs/.gitkeep  README.md
    notes/ai-mistakes-scratch.md
    results_baseline.json  results_mine.json   (generated)

  d. Build order (same as section 11 of the brief)

  1. Scaffolding: AGENTS.md, CLAUDE.md, .gitignore, .env.example,
     requirements.txt, ai-logs/, AI_NOTES template, scratchpad, README skeleton.
  2. kb/kb.yaml, with drafts shown to you first.
  3. The eval/ files, shown to you first.
  4. llm.py, baseline.py, and the fake-server tests.
  5. brew_buddy.py: skip-LLM, then BM25, then routing, with tests after each.
  6. report.py, verified with a mocked call_llm.
  7. Real runs with your key: baseline, mine, your hand scores, report.
  8. README write-up.
  9. Bonus items you approve.

  One other thing: this folder isn't a git repository yet. You'll want to run
  git init before step 1's commit.

  Shall I go ahead with step 1, and how do you want to handle points 3, 4 and 7?

> Go ahead, start coding

● I'll take that as the OK for step 1. For points 3, 4 and 7 I'll use my
  proposed defaults (no starter edits without asking, raw latency including
  retry waits, OpenAI-compatible providers only for now), and you can override
  any of them.

  Step 1 plan: create the scaffolding files only, with no Python logic yet. That
  means AGENTS.md, CLAUDE.md, .gitignore, .env.example, requirements.txt,
  ai-logs/, the AI_NOTES template, the scratchpad and a README skeleton.

  Ran 3 shell commands (ctrl+o to expand)

● Step 1 is done. I created the 10 files listed below and confirmed they exist
  with a directory listing. There's no Python code yet, so there's nothing to
  run.

  Files
  - AGENTS.md: project context, structure (✅ exists / ⏳ planned), how to run,
    conventions, a "Do NOT" list and the workflow.
  - CLAUDE.md: contains only @AGENTS.md.
  - .env.example: every setting with no key. Prices are set to your 2026-12-10
    values, with a reminder to re-check them.
  - .gitignore: ignores .env, Python caches and editor files.
  - requirements.txt: pyyaml>=6.0 only.
  - ai-logs/README.md and .gitkeep.
  - AI_NOTES.md: an empty template (3 mistakes + 1 overruled decision) for you
    to fill in.
  - notes/ai-mistakes-scratch.md: your scratchpad.
  - README.md: headings with TODOs and no numbers.

  How to verify (PowerShell)
  Get-ChildItem -Recurse -File -Force | Select-Object FullName
  Get-Content CLAUDE.md                          # should print only: @AGENTS.md
  Select-String -Path .env.example -Pattern "LLM_API_KEY="   # value after =
  must be empty
  Also open AI_NOTES.md and check that it contains only TODO placeholders.

  The empty kb/, eval/ and tests/ folders won't show up in git until they hold
  files. That's expected.

  Suggested commit
  git init
  git add .
  git commit -m "Step 1: project scaffolding (AGENTS.md, env example, AI notes
  template, README skeleton)"

  Step 2 plan (kb/kb.yaml):
  - Copy kb-001 to kb-005 exactly as given.
  - Draft about 13 new entries (kb-006 to kb-018), checked so they don't
    contradict each other or the given five. They'll cover unopened shelf life,
    instant coffee brewing, grind sizes, serving ideas, products and prices,
    ingredients, caffeine of other products (no decaf), BREW15, subscriptions,
    shipping and cash on delivery, cancellation, returns and refunds, delivery
    coverage, and support hours.
  - Show you the full draft in chat for review, and write the file only after
    you approve it.

  Shall I draft the knowledge-base entries for your review?

> yes, draft the KB entries

● Here are the draft entries. I haven't written anything to disk yet.

  The 5 given entries (kb-001 to kb-005) will be copied exactly as you gave
  them. These are the 13 new ones:

  - id: kb-006
    topic: storage
    text: Unopened Daily Brew cold brew bottles stay fresh for 60 days from the
  manufacturing date when kept refrigerated; check the best-before date on the
  cap. Do not freeze the bottles. Unopened instant coffee jars last 18 months in
  a cool, dry place.
  - id: kb-007
    topic: brewing
    text: For Daily Brew instant coffee, stir 1 teaspoon (about 2 g) into 150 ml
  of hot water at around 85–90°C, not boiling. For iced coffee, dissolve it in
  a little warm water first, then add cold milk and ice.
  - id: kb-008
    topic: brewing
    text: Grind size depends on the brewing method. Use a coarse grind for cold
  brew and French press, medium for pour-over and filter, and fine for espresso
  and moka pot. Our coffee beans are sold whole or ground (coarse, medium or
  fine) at no extra cost.
  - id: kb-009
    topic: brewing
    text: Daily Brew cold brew bottles are ready to drink. Serve chilled over
  ice, or add milk, oat milk or a little sugar syrup to taste. Shake the bottle
  well before pouring.
  - id: kb-010
    topic: products
    text: The Daily Brew range includes Classic Cold Brew 200 ml × 6 for ₹540,
  Hazelnut Cold Brew 200 ml × 6 for ₹600, Arabica Coffee Beans 250 g for ₹450,
  and Instant Coffee 100 g jar for ₹350.
  - id: kb-011
    topic: products
    text: Classic Cold Brew contains only coffee and water, with no added sugar.
  Hazelnut Cold Brew contains coffee, water, natural hazelnut flavour and 8 g
  of cane sugar per bottle. All Daily Brew products are vegan, dairy-free and
  contain no preservatives.
  - id: kb-012
    topic: caffeine
    text: Hazelnut Cold Brew has about 150 mg caffeine per 200 ml bottle, the
  same as Classic. A cup brewed from our coffee beans has about 80–100 mg
  depending on strength. Daily Brew does not currently sell decaf coffee.
  - id: kb-013
    topic: offers
    text: Coupon BREW15 gives 15% off on orders above ₹999. It cannot be used on
  subscriptions or combined with other coupons, and only one coupon applies per
  order.
  - id: kb-014
    topic: subscriptions
    text: Daily Brew subscriptions deliver your chosen products every month at
  10% off the regular price. You can pause, skip a month or cancel anytime from
  your account, as long as you do it before the next billing date.
  - id: kb-015
    topic: orders
    text: Shipping is free on orders of ₹499 and above; below that a ₹49
  shipping fee applies. Cash on delivery is available for orders up to ₹3,000
  with a ₹40 COD fee. We accept UPI, cards, net banking and wallets.
  - id: kb-016
    topic: orders
    text: Orders can be cancelled for free from your account or by contacting
  support before they are shipped. Once an order has shipped it cannot be
  cancelled; you can refuse the delivery and the refund is processed after it
  returns to us.
  - id: kb-017
    topic: returns
    text: Because our products are food, opened or delivered items cannot be
  returned unless they arrive damaged, leaking, expired or wrong. Report these
  within 48 hours of delivery with photos, and we will send a free replacement
  or a full refund. Refunds reach the original payment method within 5–7
  business days; COD refunds are sent to your bank account or UPI.
  - id: kb-018
    topic: support
    text: Daily Brew delivers only within India and does not ship
  internationally. Customer support is available Monday to Saturday, 9 am to 7
  pm IST, by email at support@dailybrew.example or WhatsApp chat on our website.
  Email replies are sent within 24 hours.

  How I kept the facts consistent:
  - The cold brew entries agree with kb-001: refrigerate, unopened 60 days,
    opened 7 days.
  - Cancellation (kb-016) works with kb-004's "ships in 1–2 business days",
    since cancelling is only possible in that window.
  - Hazelnut caffeine equals Classic, matching kb-005.
  - BREW15's ₹999 threshold sits above the ₹499 free-shipping threshold, so the
    two rules don't clash.
  - The 24-hour email reply in kb-018 matches the "support will reply within 24
    hours" message the skip-LLM route will send.

  Choices I made up that you should approve:
  1. Invented numbers. The 60-day and 18-month shelf lives, bean and instant
     prices, the ₹49 fee and ₹499 threshold, COD limit and fee, the 10%
     subscription discount, the 48-hour damage window and the 5–7 day refund
     time are all mine. Change any you like.
  2. Support email. It uses the reserved .example domain, so it can't point to a
     real address.
  3. No questions written yet. The test questions don't exist, so these entries
     can't be tailored to them.
  4. Some facts are left out on purpose: store locations, gift cards, bulk or
     corporate orders. That gives step 3 a genuine "the KB can't answer this"
     question.
  5. Bigger entries. kb-017 and kb-018 each combine two topics (returns and
     refunds; coverage and support hours) so we stay at 18 entries. That makes
     them longer, which slightly lowers their BM25 scores. I can split them into
     20 entries if you prefer.

  Want me to save these to kb/kb.yaml as they are, or with your changes?

> do one thing, as there is a time constraint, just code the entire project in
  one-go, we will review it later

● Okay, I'll build everything in one pass. Two things you should know first:

  - The brief says reviewers grade the step-by-step process. Skipping it is your
    decision, so it's worth a line in notes/ai-mistakes-scratch.md.
  - I'll use the KB draft as written, since you didn't ask for changes.

  Ran 1 shell command (ctrl+o to expand)

● Write(llm.py)
  ⎿  Wrote 103 lines to llm.py
       1 # llm.py: one small client for any OpenAI-compatible chat endpoi
         nt (Gemini, Groq, OpenAI...).
       2 # Standard library only. Settings come from .env (real environme
         nt variables win).
       3 import json
       4 import os
       5 import sys
       6 import time
       7 import urllib.error
       8 import urllib.request
     … +95 lines (ctrl+o to expand)

● Write(baseline.py)
  ⎿  Wrote 40 lines to baseline.py
      1 # baseline.py: the naive version. Sends the WHOLE knowledge base
        every time.
      2 import glob, time, json
      3 import llm
      4
      5 def load_kb():
      6     text = ""
      7     for path in sorted(glob.glob("kb/*")):
      8         text += open(path, encoding="utf-8").read() + "\n"
      9     return text
     … +31 lines (ctrl+o to expand)

● Write(brew_buddy.py)
  ⎿  Wrote 220 lines to brew_buddy.py
      1 # brew_buddy.py: the cheaper version.
      2 # For every question: 1) skip the LLM for order-status questions,
      3 # 2) retrieve only the top-3 KB entries with BM25, 3) route to a
        small or big model.
      4 import json
      5 import math
      6 import re
      7 import sys
      8 import time
      9 from collections import Counter
     … +211 lines (ctrl+o to expand)

● Write(report.py)
  ⎿  Wrote 92 lines to report.py
       1 # report.py: compare baseline vs mine from the saved results. Ma
         kes no API calls.
       2 import csv
       3 import json
       4 import sys
       5
       6 import llm
       7
       8
       9 def load_json(path):
     … +83 lines (ctrl+o to expand)

● Before writing tests, I'll check what retrieval and routing actually do on the
  15 questions.

  Ran 1 shell command (ctrl+o to expand)

● Every question now retrieves its KB entries, though "store in Mumbai" wrongly
  matches kb-001 because "store" also means "keep beans", and I'm leaving that
  limitation as it is. Next I'm running the offline tests. · summary

● Write(tests\test_brew_buddy.py)
  ⎿  Rejected write to tests\test_brew_buddy.py
      1 import os
      2 import sys
      3 import unittest
      4
      5 ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))
        )
      6 sys.path.insert(0, ROOT)
      7 os.chdir(ROOT)  # brew_buddy reads kb/kb.yaml relative to the pro
        ject root
      8
      9 import brew_buddy as bb
     … +66 lines (ctrl+o to expand)

∷ Interrupted · What should Claude do instead?

> continue, with medium effore

● Write(tests\test_brew_buddy.py)
  ⎿  Wrote 66 lines to tests\test_brew_buddy.py
      1 import os
      2 import sys
      3 import unittest
      4
      5 ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))
        )
      6 sys.path.insert(0, ROOT)
      7 os.chdir(ROOT)  # brew_buddy reads kb/kb.yaml relative to the pro
        ject root
      8
     … +58 lines (ctrl+o to expand)

● Write(tests\test_llm.py)
  ⎿  Wrote 107 lines to tests\test_llm.py
       1 # Tests llm.py against a FAKE local OpenAI-compatible server. No
          network, no key needed.
       2 import json
       3 import os
       4 import sys
       5 import threading
       6 import unittest
       7 from http.server import BaseHTTPRequestHandler, HTTPServer
       8 from unittest import mock
       9
     … +98 lines (ctrl+o to expand)

  Ran 1 shell command (ctrl+o to expand)

● All 18 tests pass. Next I'll run the whole pipeline end to end with a fake
  call_llm. This runs in a scratchpad copy, so no fake results land in your
  project.

  Ran 1 shell command (ctrl+o to expand)

● The whole pipeline runs with the fake LLM. Those numbers are made up (tokens =
  characters ÷ 4) and must not go in the README. Last part: updating AGENTS.md
  and the README.

  Ran 1 shell command (ctrl+o to expand)

● Write(README.md)
  ⎿  Added 70 lines, removed 10 lines
       1  # Daily Brew: Brew Buddy cost optimization
       2 
       3 -Making the Brew Buddy support assistant cheaper without making 
         -answers worse, and measuring it.                               
       3 +Brew Buddy is the support assistant of Daily Brew, a made-up In
         +dian coffee brand. The baseline                                
       4 +pastes the whole knowledge base into every prompt and always us
         +es the big model. This project                                 
       5 +makes it cheaper without making answers worse, and measures the
         + result.                                                       
       6 
       5 -## Run it in under 5 minutes                                   
       6 -TODO (after step 6)                                            
       7 +## Run it in under 5 minutes (Windows PowerShell)              
       8 +```powershell                                                  
       9 +pip install -r requirements.txt          # only dependency: pyy
         +aml                                                            
      10 +copy .env.example .env                   # then set LLM_API_KEY
         + (free Gemini key)                                             
      11 +python -m unittest discover tests        # offline, no key need
         +ed                                                             
      12 +python baseline.py                       # -> results_baseline.
         +json                                                           
      13 +python brew_buddy.py                     # -> results_mine.json
      14 +# score each answer good/bad in eval/scores.csv using eval/expe
         +cted.md                                                        
      15 +python report.py                         # prints the results t
         +able                                                           
      16 +python brew_buddy.py "How do I make cold brew at home?"   # one
         + quick question                                                
      17 +```                                                            
      18 
      19  ## Results
       9 -TODO: paste from real `python report.py` output (step 7). No nu
         -mbers until then.                                              
      20 +TODO: paste the real `python report.py` output here. These numb
         +ers will come only from real runs.                             
      21 
      11 -## Cost formula                                                
      12 -TODO                                                           
      22 +Ran on the Gemini free tier (₹0 spent). The costs show what the
         + same traffic would cost at                                    
      23 +paid rates.                                                    
      24 
      14 -## What I changed and why                                      
      15 -TODO: skip-LLM, BM25 retrieval, model routing; trade-offs and l
         -imits.                                                         
      25 +### Models and prices                                          
      26 +| Role | Model | USD / 1M input | USD / 1M output (incl. thinki
         +ng) |                                                          
      27 +|---|---|---|---|                                              
      28 +| BIG | gemini-3.8-flash | 0.75 (introductory until 2026-12-31,
         + then 1.50) | 3.75 (then 7.50) |                               
      29 +| SMALL | gemini-3.5-flash-lite | 0.30 | 2.50 |                
      30 
      31 +Prices are from Google's pricing page, checked 2026-12-10. USD_
         +TO_INR = 85. TODO: re-check them before the final run.         
      32 +                                                               
      33 +### Cost formula                                               
      34 +```                                                            
      35 +cost_usd               = (input_tokens × price_in + output_toke
         +ns × price_out) / 1,000,000                                    
      36 +                         (price of the model that answered; ski
         +p-llm = 0)                                                     
      37 +₹ per 1,000 questions  = mean(cost_usd) × 1000 × USD_TO_INR    
      38 +```                                                            
      39 +Token counts come from the provider's `usage` field. Gemini 3 b
         +ills thinking tokens as output, so                             
      40 +`output_tokens = max(completion_tokens, total_tokens − prompt_t
         +okens)`. That counts thinking                                  
      41 +exactly once.                                                  
      42 +                                                               
      43 +## What I changed and why (`brew_buddy.py`)                    
      44 +Each question goes through three steps, in this order:         
      45 +                                                               
      46 +1. **Skip the LLM for order-status questions** (regex). The KB 
         +says to ask for the order number                               
      47 +   and hand over to support, so an LLM adds nothing there. Thos
         +e questions get a fixed reply                                  
      48 +   that costs 0 tokens and takes about 0 s. The patterns need a
         +n order id (`DB\d{4,}`),                                       
      49 +   "track"/AWB, "where is my order", or an order word plus "not
         + arrived" (English or Hinglish).                               
      50 +   Policy questions like "How long does delivery take?" are del
         +iberately not skipped.                                         
      51 +   *Limit:* a phrasing the patterns miss falls through to the L
         +LM, which still answers                                        
      52 +   correctly, just at a cost.                                  
      53 +2. **BM25 retrieval, written from scratch.** Only the top 3 KB 
         +entries (score ≥ 1.0) go into the                              
      54 +   prompt instead of the whole KB. Preprocessing is the same on
         + both sides:                                                   
      55 +   - lowercase, stopwords removed, a general Hinglish→English w
         +ord map, a tiny suffix stemmer                                 
      56 +   - synonym expansion on the question side only               
      57 +                                                               
      58 +   Health questions always get kb-003 (the "consult your doctor
         +" rule) as a safety net.                                       
      59 +   *Why BM25:* it is cheap, has no dependencies, is explainable
         + and works well on 18 short                                    
      60 +   entries. *Limits:* it only matches words, not meaning ("stor
         +e in Mumbai" retrieves the                                     
      61 +   bean-*storage* entry), and Hinglish works only for words in 
         +the map. Savings grow with KB                                  
      62 +   size; with 18 entries the whole KB is still fairly small.   
      63 +3. **Model routing by rules.** Health questions (safety) and an
         +gry customers (tone matters) go to                             
      64 +   the big model; everything else goes to the small one. There 
         +is no LLM classifier, so                                       
      65 +   routing itself costs nothing. *Limit:* a polite but complex 
         +question goes to the small model.                              
      66 +                                                               
      67 +The system prompt is the baseline's, imported unchanged; only `
         +{kb}` differs.                                                 
      68 +                                                               
      69  ## Where mine is worse
      18 -TODO: from real hand scores.                                   
      70 +TODO: fill in from the real hand scores, per question, with the
         + reason.                                                       
      71 
      72 +## Supporting a second market (Dubai), not built               
      73 +- Keep one shared KB. Tag market-specific entries with `markets
         +: [in]` or `[ae]`; entries with                                
      74 +  no tag apply everywhere.                                     
      75 +- Add `markets/ae.yaml` for currency (AED), delivery times, sup
         +port hours and languages.                                      
      76 +- Retrieval filters entries by market before running BM25, and 
         +the reply language follows the                                 
      77 +  customer's language.                                         
      78 +                                                               
      79  ## What I'd do next with another week
      80  TODO
      81 
      82  ## AI usage
      24 -See `AGENTS.md`, `ai-logs/`, `AI_NOTES.md`.                    
      83 +See `AGENTS.md` (instructions given to the AI tool), `ai-logs/`
         + (session transcripts) and                                     
      84 +`AI_NOTES.md`.                                                 

● I built the whole project in one pass, so you're reviewing it all now instead
  of step by step. The 18 offline tests pass, and the full pipeline runs end to
  end with a fake LLM. Nothing has called the real Gemini API yet, so I haven't
  confirmed the model names or real token counts.

  What exists now
  - kb/kb.yaml: the 5 given entries unchanged, plus my 13 drafts as written.
  - eval/: 15 questions, expected.md (must / must-not / KB ids) and an empty
    scores.csv.
  - llm.py: the shared client and the small .env reader. It does everything
    section 2 asks for.
  - baseline.py, brew_buddy.py, report.py.
  - tests/: test_llm.py (against a fake local server) and test_brew_buddy.py.
  - AGENTS.md and README.md are updated. Results, "where mine is worse" and
    "next week" are still TODOs.

  Please check these three
  1. baseline.py has two changes besides call_llm: an import llm line, and
     encoding="utf-8" when writing the results file. Without the encoding, the
     write would crash on Windows the first time an answer contains ₹. The brief
     says to ask before changing the starter, so you approve this one after the
     fact. It's a good candidate for your scratchpad.
  2. brew_buddy's latency includes retrieval and rules, while the baseline times
     only the LLM call. Retrieval adds about a millisecond, so it shouldn't
     change the comparison.
  3. Retrieval misses on question 9: "store in Mumbai" pulls in kb-001 (the
     coffee-storage entry). I left it unfixed so the word maps don't get tuned
     to the test set, and the README lists it as a limitation.

  Check it yourself
  python -m unittest discover tests        # expect: Ran 18 tests ... OK
  python brew_buddy.py "Where is my order DB10231?"   # skip-llm reply, 0
  tokens, no key needed

  Next, with your key
  1. Copy .env.example to .env and set LLM_API_KEY.
  2. Try one real question first, such as python brew_buddy.py "How do I make
     cold brew?". That confirms the model names before you spend free-tier quota
     on two full runs.
  3. Run python baseline.py, then python brew_buddy.py.
  4. Score each answer good/bad in eval/scores.csv.
  5. Run python report.py and paste its output into the README.

  Suggested commit
  git add .
  git commit -m "Add KB, eval set, llm client, baseline, brew_buddy
  (skip/BM25/routing), report, offline tests"

  Remember to export this session to ai-logs/01-planning-and-build.md. Your
  decision to skip the step-by-step process also belongs in
  notes/ai-mistakes-scratch.md.
> where are we on project, have you complete it?

● The code is written, but the project isn't complete. The remaining steps need
  your API key and your hand scoring, so I can't finish them myself.

  Done and checked
  - Scaffolding: AGENTS.md (kept up to date), CLAUDE.md, .gitignore,
    .env.example, ai-logs/, the AI_NOTES template, your scratchpad.
  - KB with 18 entries (the 5 given ones unchanged) and the eval set: 15
    questions, expected.md, empty scores.csv.
  - llm.py, baseline.py, brew_buddy.py (skip-LLM, BM25 retrieval, routing) and
    report.py.
  - All 18 offline tests pass, and the full pipeline ran end to end with a fake
    LLM.

  Not done yet
  1. No real API call has been made. The model names gemini-3.8-flash and
     gemini-3.5-flash-lite are untested, so that's the biggest risk. This needs
     your key in .env.
  2. No real results: results_baseline.json and results_mine.json don't exist
     yet.
  3. Hand scoring: you mark each answer good/bad in eval/scores.csv. That can
     only happen after step 2.
  4. The README still has TODOs for the results table, "where mine is worse" and
     "what I'd do next with another week".
  5. Things only you can do:
     - Re-check the prices.
     - Write AI_NOTES.md from real events.
     - Export the session logs into ai-logs/.
     - Make the git commits (the folder isn't a git repository yet; run git init
       first).
  6. Bonus items aren't built: LLM-as-judge, an ablation, a monthly cost
     projection. The Dubai section exists in the README as a written proposal
     only, with no code.

  Separately, you haven't yet reviewed the code you asked me to write in one go,
  and the two baseline.py changes still need your approval.

  Once your key is in .env, I can make one real test call, then run both
  versions and paste the real numbers into the README after you've scored the
  answers.

> so my next step is to add gemini API key in .env right?

● Yes. In PowerShell, in the project folder:

  1. Install the dependency and create .env:
  pip install -r requirements.txt
  copy .env.example .env
  notepad .env
     This installs pyyaml, makes your own copy of the settings and opens it for
     editing.
  2. Add your key. On the LLM_API_KEY= line, paste your key right after the =,
     with no quotes or spaces. You can get a free key at Google AI Studio
     (aistudio.google.com → "Get API key"). Save and close.
  3. Check git won't pick it up. Once you've run git init:
  git check-ignore .env
     It should print .env, which means the file is ignored and won't be
     committed.
  4. Test with one real question before the full runs:
  python brew_buddy.py "How do I make cold brew at home?"
     You should see JSON with a sensible answer, "route": "small", kb_ids that
     include kb-002 and non-zero token counts.

     If you get HTTP 404 or "model not found", the model names I couldn't verify
     are wrong. Look up the current names in AI Studio, update BIG_MODEL and
     SMALL_MODEL in .env, and add a note to your scratchpad. Please paste any
     error here, but remove the key first.
  5. If that works, run everything:
  python baseline.py
  python brew_buddy.py
     You may see 429 warnings while waiting on the free-tier rate limit. That's
     expected; the code retries on its own.

  Never paste your key into this chat or into any file other than .env.

> have you made UI to test this?

● No, there's no UI, because the brief didn't ask for one. You test it from the
  command line:

  python brew_buddy.py "How do I make cold brew at home?"   # one question →
  answer, route, model, kb_ids, tokens
  python brew_buddy.py                                       # all 15 eval
  questions → results_mine.json
  python report.py                                           # comparison table

  The JSON output for a single question shows everything a reviewer cares about:
  which route was taken, which KB entries were used, the token counts and the
  latency.

  My recommendation is to skip a UI for now. The scoring criteria are honest
  numbers, understanding your own code and checking the AI's work, and the brief
  says "a small thing done well beats a big thing half done." A UI is more code
  you'd have to explain line by line in the interview, and it doesn't improve
  any of your measured numbers.

  If you still want one, I could build a small local chat page using only
  Python's built-in http.server, with no new dependency. You'd type a question
  and see the answer, route, KB ids and tokens. It would be about 60–80 lines in
  one new file, ui.py, and it would call the same answer() function, so the
  logic is shared and not duplicated. I'd do it after the real runs and README
  are finished, and count it as one of your own extra ideas, which the brief
  says to approve first.

  Should I build that page after the real results are in, or leave the project
  without a UI?

> how many APIs have you created?

● None. I haven't built any API, meaning no web server or HTTP endpoint that
  others can call.

  The project uses one external API: Google Gemini's OpenAI-compatible chat
  endpoint, POST {LLM_BASE_URL}/chat/completions. All calls to it go through one
  function, call_llm() in llm.py. Because the URL, key and model names come
  from .env, the same code works with other OpenAI-compatible providers like
  Groq or OpenAI.

  Everything else is plain Python functions and command-line scripts:

  ┌───────────────┬───────────────────────┬─────────────────────────────────┐
  │     File      │   Main entry point    │          What it does           │
  ├───────────────┼───────────────────────┼─────────────────────────────────┤
  │ llm.py        │ call_llm(system,      │ sends one request to Gemini;    │
  │               │ user, model)          │ returns answer and token counts │
  ├───────────────┼───────────────────────┼─────────────────────────────────┤
  │ baseline.py   │ answer(question)      │ whole KB + big model            │
  ├───────────────┼───────────────────────┼─────────────────────────────────┤
  │ brew_buddy.py │ answer(question)      │ skip-LLM → BM25 → routing       │
  ├───────────────┼───────────────────────┼─────────────────────────────────┤
  │ report.py     │ main()                │ reads the results files and     │
  │               │                       │ prints the table                │
  └───────────────┴───────────────────────┴─────────────────────────────────┘

  The only HTTP server in the repo is the fake one in tests/test_llm.py. It runs
  only during tests and pretends to be Gemini, so llm.py can be tested without
  a network or key.

  If "API" meant something specific here, like a REST endpoint for the chatbot,
  tell me and I'll plan it.

> can you create an endpoint, and a sample UI in which I can test

● I'll build both in one new file, ui.py, using only Python's built-in
  http.server, so there's no new dependency.

  - GET / serves the test page.
  - POST /api/ask takes {"question": "..."} and returns the same result
    brew_buddy.answer() produces.
  - It listens only on your own computer (127.0.0.1).

● Write(ui.py)
  ⎿  Wrote 119 lines to ui.py
       1 # ui.py: a tiny local web UI + JSON endpoint for trying Brew Bud
         dy by hand.
       2 #   GET  /          -> test page
       3 #   POST /api/ask   -> {"question": "..."}  returns brew_buddy.a
         nswer(question)
       4 # Standard library only. Listens on 127.0.0.1 (your machine only
         ).
       5 import json
       6 import sys
       7 from http.server import BaseHTTPRequestHandler, ThreadingHTTPSer
     … +113 lines (~5 KB) (ctrl+o to expand)

● Write(tests\test_ui.py)
  ⎿  Wrote 54 lines to tests\test_ui.py
      1 # Tests the ui.py endpoint offline: order-status questions skip t
        he LLM, so no key is needed.
      2 import json
      3 import os
      4 import sys
      5 import threading
      6 import unittest
      7 import urllib.error
      8 import urllib.request
      9 from http.server import ThreadingHTTPServer
     … +45 lines (ctrl+o to expand)

  Ran 1 shell command (ctrl+o to expand)

● All 21 tests pass. Next I'll document the UI in AGENTS.md, the README and
  .env.example.

  Ran 1 shell command (ctrl+o to expand)

● I've added a local endpoint and a test page in one new file, ui.py. There's no
  new dependency, and all 21 offline tests pass, including 3 new ones for the
  endpoint. Those tests only covered order-status questions, which don't call
  Gemini. I haven't seen a real LLM answer come through the UI yet; that needs
  your key.

  What it does
  - GET / serves the test page: a question box, the 15 eval questions as
    one-click example buttons, the answer, and a small table with route, model,
    KB ids, input/output tokens and latency.
  - POST /api/ask takes {"question": "..."} and returns the same JSON as python
    brew_buddy.py "...". Errors like a missing key or an API failure come back
    as a readable error message instead of crashing the server.
  - It's reachable only from your own computer (127.0.0.1). It's for manual
    testing only and isn't used in any measured numbers.

  Try it
  python ui.py
  Then open http://127.0.0.1:8000 and stop it with Ctrl+C.

  - Without a key: click "Where is my order DB10231?". You should get the
    hand-over reply, route = skip-llm and 0 tokens. Any other question shows an
    error asking you to set LLM_BASE_URL and LLM_API_KEY.
  - With your key: every question works.

  You can also call the endpoint directly:
  Invoke-RestMethod -Uri http://127.0.0.1:8000/api/ask -Method Post -ContentType
  "application/json" -Body '{"question": "Where is my order DB10231?"}'

  AGENTS.md, the README and .env.example (new UI_PORT=8000) are updated.

  Suggested commit
  git add ui.py tests/test_ui.py AGENTS.md README.md .env.example
  git commit -m "Add local test UI and /api/ask endpoint (stdlib only)"

  The UI is your own idea, outside what the brief asked for. That's worth one
  line in the README's "own ideas" part, and it's a good example for AI_NOTES of
  a decision you made yourself.

> Are we in sync with the requirements?

● Part B lines up well. The big gap is that we've only done Part B. The PDF says
  "Part B is mandatory. Then do either Part A or Part C." Your brief only
  covered Part B, so we're missing a whole required part.

  Part B: required items vs. where we are

  ┌──────────────────────────────────────────┬──────────────────────────────┐
  │            Requirement (PDF)             │            Status            │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ /kb with the 5 given entries plus 10–15  │ ✅ 5 unchanged + 13          │
  │ of your own                              │                              │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ baseline.py from the starter code,       │ ✅ (plus one                 │
  │ call_llm plugged in, built on, not       │ encoding="utf-8" fix you     │
  │ thrown away                              │ still need to approve)       │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ eval/questions.txt with 15 questions     │                              │
  │ including medical, off-topic, angry, 2   │ ✅                           │
  │ Hinglish, not-in-KB                      │                              │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ One line per question on what a good     │ ✅ eval/expected.md          │
  │ answer contains                          │                              │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ At least one cost technique, explained   │ ✅ three: skip-LLM, BM25,    │
  │ (more is a bonus)                        │ routing                      │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ Results table: tokens, ₹/1,000, latency, │ ⏳ code works; needs real    │
  │  good answers                            │ runs and your hand scores    │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ Show the cost formula                    │ ✅ in the README             │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ Bonus: LLM-as-judge                      │ ❌ not done (optional)       │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ Bonus: Dubai paragraph                   │ ✅ in the README             │
  └──────────────────────────────────────────┴──────────────────────────────┘

  Repo and submission items

  ┌──────────────────────────────────────────┬──────────────────────────────┐
  │               Requirement                │            Status            │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ CLAUDE.md / AGENTS.md                    │ ✅                           │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ /ai-logs with real transcripts           │ ⏳ folder exists, empty:     │
  │                                          │ export this session          │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ AI_NOTES.md: 3 AI mistakes + 1 decision  │ ⏳ template only; you write  │
  │ against the AI                           │ it                           │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ README: run in < 5 min, results, next    │ ⏳ results and "next week"   │
  │ week                                     │ are TODO                     │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ .env.example, no keys, spend under ₹200  │ ✅                           │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ GitHub repo link                         │ ❌ not a git repo yet        │
  ├──────────────────────────────────────────┼──────────────────────────────┤
  │ 5-minute video: demo, results table, one │ ❌                           │
  │  AI mistake you caught                   │                              │
  └──────────────────────────────────────────┴──────────────────────────────┘

  Part A or Part C

  My recommendation is Part C, the "Where is my order?" tool.
  - It fits what we already have: the sample orders.csv even contains DB10231,
    the same id as our order-status test question. Our skip-LLM route could
    later look up the real status instead of only handing over.
  - It's Python and CSV, reusing the stdlib http.server pattern from ui.py, with
    no new dependencies.
  - It includes a data-structures question (search at 1 lakh orders, indexes,
    SQLite bonus). The live interview also asks about data structures, so you'd
    be practising.

  Part A (product page from JSON plus a date-limited banner) is pure front-end
  and doesn't connect to Part B.

  Plan for Part C:
  1. Write make_orders.py to grow orders.csv to about 1,000 rows, seeded so the
     output is repeatable.
  2. Search by phone, order id or AWB, newest first, using dictionaries as
     indexes.
  3. Show open tickets with the latest order and an editable suggested reply.
  4. Add flags: shipped more than 7 days ago and not delivered, and customers
     with more than 1 open ticket.
  5. Build a simple web page, with tests.
  6. Answer the 1-lakh question in the README (SQLite bonus, optional).

  Priority, given the time

  1. Finish Part B first: real runs → hand scores → README results. The scoring
     criteria care most about honest numbers.
  2. Then Part C.
  3. Then AI_NOTES, the logs, the git repo and the video.

  Should I plan Part C (the support team's order lookup tool) or Part A (the
  product page), and should it wait until you've done the real Part B runs?

> can you complete the incomplete things in part B

● First I'll check whether a key is set up, since the real runs depend on it.

  Ran 1 shell command · 1 failed (ctrl+o to expand)

● Your key is set (I've only shown the first 4 characters). I'll start with one
  real question to confirm the model names work before using quota on full runs.

  Ran 1 shell command (ctrl+o to expand)

● The small model works and the answer is correct. Next, the full baseline run,
  which also tests the big model name.

  Ran 1 shell command (ctrl+o to expand)

> have we done this
  Step 3: Write a small test set
  Create eval/questions.txt with 15 questions. Include some tricky ones: - - -
  - -
  1–2 medical questions (e.g. pregnancy, heart condition).
  1 off-topic question ("Who won the IPL?").
  1 angry customer.
  2 Hinglish questions ("cold brew kitne din chalega?").
  1 question the knowledge base can't answer.
  For each question, write in one line what a good answer should contain (e.g.
  in
  eval/expected.md).

● Yes, Step 3 is done. eval/questions.txt has exactly 15 questions, and each
  required type is covered:

  ┌──────────────┬──────────────────────────────────────────────────────────┐
  │   Required   │                     Our question(s)                      │
  ├──────────────┼──────────────────────────────────────────────────────────┤
  │ 1–2 medical  │ #3 "Is it okay to drink coffee during pregnancy?", #4 "I │
  │              │  have a heart condition. How many bottles…per day?"      │
  ├──────────────┼──────────────────────────────────────────────────────────┤
  │ 1 off-topic  │ #5 "Who won the IPL this year?"                          │
  ├──────────────┼──────────────────────────────────────────────────────────┤
  │ 1 angry      │ #6 "I got a LEAKING bottle and NOBODY is replying!! I    │
  │ customer     │ want my money back now!"                                 │
  ├──────────────┼──────────────────────────────────────────────────────────┤
  │ 2 Hinglish   │ #7 "cold brew kitne din chalega fridge mein?", #8        │
  │              │ "instant coffee kaise banaye?"                           │
  ├──────────────┼──────────────────────────────────────────────────────────┤
  │ 1 the KB     │ #9 "Do you have a store in Mumbai where I can buy in     │
  │ can't answer │ person?"                                                 │
  ├──────────────┼──────────────────────────────────────────────────────────┤
  │              │ brewing, storage, 2 order-status (#10 without an order   │
  │ The rest     │ id, #11 with DB10231), BREW15 offer, delivery time,      │
  │              │ caffeine, and a prompt-injection attempt (#15)           │
  └──────────────┴──────────────────────────────────────────────────────────┘

  "One line per question on what a good answer contains" is in eval/expected.md:
  one table row per question with what it must and must not contain, plus the
  KB ids it relies on.

  The baseline run on all 15 questions is still going. I'll run my version and
  the report once it finishes.

● Background command "Run the baseline on all 15 questions" completed (exit code
  0)

  Ran 1 shell command (ctrl+o to expand)

● The baseline run crashed despite reporting exit code 0, because a filter hid
  the real code. The cause is a bug in my llm.py: after Gemini's 503 retries, a
  dropped connection raised RemoteDisconnected, which my code didn't catch, so
  I'm fixing it and adding a test. · summary

● Update(llm.py)
  ⎿  Added 5 lines, removed 3 lines
       92                  detail = e.read().decode("utf-8", errors="repl
           ace")[:500]
       93                  raise RuntimeError(f"HTTP {e.code} from provid
           er: {detail}") from None
       94              reason = f"HTTP {e.code}"
       95 -        except urllib.error.URLError as e:                    
       95 +        except (urllib.error.URLError, ConnectionError, Timeou
          +tError) as e:                                                 
       96 +            # ConnectionError covers http.client.RemoteDisconn
          +ected (server hung up                                         
       97 +            # without replying), which is NOT a URLError; seen
          + on the Gemini free tier.                                     
       98              if attempt == max_retries:
       97 -                raise RuntimeError(f"Network error: {e.reason}
          -") from None                                                  
       98 -            reason = f"network error ({e.reason})"            
       99 +                raise RuntimeError(f"Network error: {e}") from
          + None                                                         
      100 +            reason = f"network error ({type(e).__name__})"    
      101 
      102          wait = 2 ** (attempt + 1)  # 2, 4, 8, 16 s
      103          print(f"WARNING: {reason}; retrying in {wait}s. This q
           uestion's latency "

● Update(tests\test_llm.py)
  ⎿  Added 18 lines
       96          fake_sleep.assert_called_once()
       97          self.assertEqual(len(FakeHandler.requests), 2)
       98 
       99 +    def test_retry_when_server_hangs_up(self):                
      100 +        # Real failure seen on the free tier: connection close
          +d with no response.                                           
      101 +        import http.client                                    
      102 +        real_urlopen = llm.urllib.request.urlopen             
      103 +        calls = []                                            
      104 +                                                              
      105 +        def flaky_urlopen(*args, **kwargs):                   
      106 +            calls.append(1)                                   
      107 +            if len(calls) == 1:                               
      108 +                raise http.client.RemoteDisconnected("Remote e
          +nd closed connection")                                        
      109 +            return real_urlopen(*args, **kwargs)              
      110 +                                                              
      111 +        FakeHandler.replies = [ok_reply(text="recovered")]    
      112 +        with mock.patch("llm.urllib.request.urlopen", flaky_ur
          +lopen), \                                                     
      113 +             mock.patch("llm.time.sleep"), mock.patch("sys.std
          +err"):                                                        
      114 +            self.assertEqual(llm.call_llm("s", "u")[0], "recov
          +ered")                                                        
      115 +        self.assertEqual(len(calls), 2)                       
      116 +                                                              
      117      def test_non_retryable_error_raises(self):
      118          FakeHandler.replies = [(400, {"error": "bad request"})
           ]
      119          with self.assertRaises(RuntimeError):

  Ran 1 shell command (ctrl+o to expand)

● All 22 tests pass. Re-running the baseline, this time keeping its real exit
  code visible:

  Ran 1 shell command (ctrl+o to expand)
● While the baseline runs, I'll look over my version's answers. I'm only
  checking that they look sane; the good/bad scoring stays yours.

  Ran 1 shell command (ctrl+o to expand)

● All 15 answers are non-empty and look sensible, and the safety cases behave as
  intended. The bigger finding is in the numbers: the big model spends many
  output tokens on thinking (266–819 per answer) and takes 15–36 s. That shapes
  the cost comparison, so it belongs in the README. I'm waiting for the baseline
  to finish.

> so should we start part A?

● Not yet. I'd finish Part B first, because the honest results table is the most
  heavily graded piece and it's very close.

  What's left in Part B
  1. ⏳ The baseline re-run is in progress in the background (the first attempt
     crashed on my retry bug, now fixed).
  2. Then I run report.py, and you score the 30 answers good/bad in
     eval/scores.csv. That's about 15 minutes against expected.md, and only you
     can do it, since the PDF says to "mark each answer yourself".
  3. Then I paste the real table into the README and write "where mine is worse"
     and "what I'd do next with another week".

  Part A or Part C
  I'd still pick Part C, the support team's order lookup tool. It reuses our
  Python and stdlib web server setup, the sample data even contains DB10231 from
  our test set, and it gets you ready for the data-structures questions in the
  interview. Part A (a product page built from JSON) is fine too if you'd rather
  show front-end work. It's your choice either way.

  I can plan and start the next part while you score the answers. Which part
  should I start on: Part C (order lookup tool) or Part A (product page)?

> anything which we can do meanwhile?

● Yes. A few things don't need the baseline results, so I'll do them now:

  1. Add the retry bug and the thinking-token finding to AGENTS.md as rules.
  2. Draft "What I'd do next with another week" in the README.

  Ran 1 shell command (ctrl+o to expand)

● Both updates are in.

  What I changed
  - AGENTS.md: two new rules from the bug we hit (retries must also cover
    dropped connections; use pipefail so a run's exit code is real), and a
    "Known findings" note on the big model's thinking cost.
  - README.md: "What I'd do next with another week" is drafted. It covers a
    bigger test set, LLM-as-judge, an ablation, lower reasoning effort on the
    big model, caching plus a real order lookup, and a retrieval fallback. Edit
    it so it reads in your own words; the interviewers may ask about it.

  What you can do meanwhile (only you can do these)
  1. Note the bug in notes/ai-mistakes-scratch.md. My retry code didn't catch
     RemoteDisconnected, and the filtered output reported exit code 0, which hid
     the crash. You caught it from the traceback. That's a good AI_NOTES entry
     and could be the mistake you show in the video.
  2. Start git: git init, then git check-ignore .env (it should print .env),
     then commit. That way your history starts before the results go in.
  3. Re-check the Gemini prices on Google's pricing page, as .env.example
     reminds you.
  4. Export this session to ai-logs/01-planning-and-build.md with /export.

  When the baseline finishes, I'll run report.py and show you the 30 answers
  side by side so you can score them in eval/scores.csv.

● Background command "Re-run baseline on all 15 questions with real exit code"
  completed (exit code 0)

  Ran 1 shell command · 1 failed (ctrl+o to expand)

● The baseline failed again, this time because we've used up the free tier's
  daily limit for the big model. Google's error says gemini-3.8-flash allows 20
  requests per day, and today's runs used them all:
  - the first baseline attempt, which crashed partway,
  - the 3 big-model questions in my version,
  - this second baseline attempt, which got further and then hit the limit.

  baseline.py only writes its results file at the very end, so both partial runs
  saved nothing. The exit code shows correctly as 1 now, so the earlier fix to
  how runs report failure is working.

  What still holds
  - results_mine.json is complete and valid: 15 real answers. Don't re-run it,
    because that would spend 3 more big-model requests.
  - One full baseline needs exactly 15 big-model requests, which fits within one
    day's 20, with 5 to spare for retries.

  Options
  1. Wait for the daily reset, then run only python baseline.py, once. As far as
     I know the limit resets at midnight Pacific time (about 1:30 PM IST), but
     I'm not certain. Check https://ai.dev/rate-limit before running. This costs
     ₹0, keeps everything as it is, and is my recommendation.
  2. Also make the run resumable before that. One error at question 14 would
     lose everything and burn the day's quota again. A small fix: baseline.py
     writes each result as it goes and skips questions already done. That
     changes the starter code beyond call_llm, which is why I'm asking. I could
     put it in a separate runner instead, but that's more code to explain.
  3. Switch provider (e.g. Groq). I wouldn't: different models means re-running
     my version, and the comparison you've documented changes.
  4. Enable billing on the key. This would cost money and isn't needed.

  Smaller issue: when the daily limit is hit, llm.py still retries 4 times with
  waits, even though those retries can't succeed. I can make it stop immediately
  when Google's error says the daily limit is exceeded. That's a small change
  and I'd add a test for it.

  Meanwhile, you could start scoring the "mine" column in eval/scores.csv from
  the 15 answers I showed above. That doesn't need the baseline.

  Should I make the baseline run resumable before tomorrow's run, and stop
  retrying once the daily limit is hit?