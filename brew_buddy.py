# brew_buddy.py: the cheaper version.
# For every question: 1) skip the LLM for order-status questions,
# 2) retrieve only the top-3 KB entries with BM25, 3) route to a small or big model.
import json
import math
import re
import sys
import time
from collections import Counter

import yaml

import llm
from baseline import SYSTEM_PROMPT  # same prompt as the baseline; only {kb} changes

# ---------------------------------------------------------------- 1. skip the LLM

ORDER_ID = re.compile(r"\bDB\d{4,}\b", re.IGNORECASE)
ORDER_PATTERNS = [
    r"\bwhere('s| is) my (order|package|parcel|delivery)\b",
    r"\btrack(ing)?\b",
    r"\bawb\b",
    r"\border status\b|\bstatus of my order\b",
    # "my order hasn't arrived", "order still not delivered"
    r"\b(order|package|parcel)\b.*\b(hasn't|has not|haven't|have not|didn't|did not|not yet|still not|never)\b.*\b(arrived|received|delivered|come|came)\b",
    # Hinglish: "order kab aayega", "order nahi aaya"
    r"\border\b.*\bkab\b.*\b(aayega|aaega|ayega|milega|aayegi)\b",
    r"\border\b.*\b(nahi|nahin)\b.*\b(aaya|aya|mila|aayi)\b",
]


def is_order_status(question):
    q = question.lower()
    return bool(ORDER_ID.search(question)) or any(re.search(p, q) for p in ORDER_PATTERNS)


def order_reply(question):
    match = ORDER_ID.search(question)
    if match:
        return (f"Thanks! I've passed order {match.group(0).upper()} to our support team. "
                "They will reply with the latest status within 24 hours.")
    return ("Sorry about the wait! Please share your order number (it starts with DB, "
            "e.g. DB12345) and our support team will reply with the status within 24 hours.")

# ---------------------------------------------------------------- 2. BM25 retrieval

STOPWORDS = set("""
a an the is are was were be been am do does did doing i me my we our you your it its
this that these those of to in on at for from by with about as and or but if so can
could would should will shall may might must have has had what which who whom how
please there here than then just also any some very much many more most
hai hain ka ki ke ko mein me se aur bhi ho tha thi kya na hi toh to
""".split())
# "what", "how", "much" are stopwords: they carry no topic. Hinglish words are mapped
# to English FIRST, so "kitne din" -> "many days" -> "days" survives.

# General Hinglish vocabulary -> English (not copied from the test questions).
HINGLISH = {
    "kitna": "much", "kitne": "many", "kitni": "much", "din": "days", "mahina": "month",
    "chalega": "last", "chalta": "last", "chalegi": "last", "kaise": "how", "kab": "when",
    "kahan": "where", "kyun": "why", "banaye": "make", "banana": "make", "banau": "make",
    "garam": "hot", "thanda": "cold", "thandi": "cold", "paani": "water", "pani": "water",
    "doodh": "milk", "cheeni": "sugar", "chini": "sugar", "paisa": "money", "paise": "money",
    "wapas": "return", "daam": "price", "sasta": "cheap", "rakhna": "store", "rakhe": "store",
    "bhejo": "send", "milega": "get", "khula": "opened", "kholne": "opening",
}

# Question-side synonym expansion (adds words; the original stays).
SYNONYMS = {
    "last": ["finish", "fresh"],
    "money": ["refund"],
    "discount": ["coupon", "off"],
    "price": ["range"],
    "cost": ["range", "price"],
    "pregnant": ["pregnancy"],
    "deliver": ["delivery", "ship"],
    "shipping": ["ship", "delivery"],
    "broken": ["damaged"],
    "leak": ["damaged", "leaking"],
    "decaffeinated": ["decaf"],
    "make": ["brew"],
}


def stem(word):
    """Very small stemmer: deliveries->delivery, opened/opening->open, takes/take->tak."""
    if word.endswith("ies") and len(word) > 4:
        return word[:-3] + "y"
    for suffix in ("ing", "ed", "es", "s"):
        if word.endswith(suffix) and len(word) - len(suffix) >= 3:
            word = word[:-len(suffix)]
            break
    if word.endswith("e") and len(word) >= 3:
        word = word[:-1]
    return word


def tokenize(text, expand=False):
    """lowercase -> words -> Hinglish map -> drop stopwords -> (synonyms) -> stem."""
    words = [HINGLISH.get(w, w) for w in re.findall(r"[a-z0-9]+", text.lower())]
    words = [w for w in words if w not in STOPWORDS]
    if expand:
        extra = []
        for w in words:
            extra += SYNONYMS.get(w, []) + SYNONYMS.get(stem(w), [])
        words += extra
    return [stem(w) for w in words]


HEALTH = re.compile(
    r"pregnan|breastfeed|breast-feed|nursing|heart|\bbp\b|blood pressure|diabet|"
    r"medicine|medication|tablet|doctor|\bkids?\b|child|children|allerg|health|"
    r"anxiety|insomnia|sick", re.IGNORECASE)


def is_health(question):
    return bool(HEALTH.search(question))


def load_kb(path="kb/kb.yaml"):
    with open(path, encoding="utf-8") as f:
        return yaml.safe_load(f)


class BM25:
    def __init__(self, entries, k1=1.5, b=0.75):
        self.entries = entries
        self.k1, self.b = k1, b
        self.docs = [tokenize(e["topic"] + " " + e["text"]) for e in entries]
        self.avg_len = sum(len(d) for d in self.docs) / len(self.docs)
        n_docs = len(self.docs)
        doc_freq = Counter(word for d in self.docs for word in set(d))
        self.idf = {w: math.log(1 + (n_docs - n + 0.5) / (n + 0.5))
                    for w, n in doc_freq.items()}

    def scores(self, question):
        q_words = tokenize(question, expand=True)
        results = []
        for entry, doc in zip(self.entries, self.docs):
            tf = Counter(doc)
            score = 0.0
            for w in set(q_words):  # each distinct query word counts once
                if w not in tf:
                    continue
                f = tf[w]
                norm = f * (self.k1 + 1) / (f + self.k1 * (1 - self.b + self.b * len(doc) / self.avg_len))
                score += self.idf[w] * norm
            results.append((score, entry["id"]))
        return sorted(results, reverse=True)


TOP_K = 3
MIN_SCORE = 1.0
_index = None


def retrieve(question):
    """Ids of up to TOP_K entries scoring >= MIN_SCORE. Health questions always get kb-003."""
    global _index
    if _index is None:
        _index = BM25(load_kb())
    ids = [doc_id for score, doc_id in _index.scores(question) if score >= MIN_SCORE][:TOP_K]
    if is_health(question) and "kb-003" not in ids:
        ids = ["kb-003"] + ids[:TOP_K - 1]  # safety rule wins over the weakest match
    return ids


def format_kb(ids):
    if not ids:
        return "(no relevant entries)"
    by_id = {e["id"]: e for e in _index.entries}
    return "\n".join(f"- [{i}] {by_id[i]['text']}" for i in ids)

# ---------------------------------------------------------------- 3. model routing

ANGRY_WORDS = re.compile(
    r"\b(worst|terrible|pathetic|useless|horrible|disgusting|ridiculous|fraud|scam|"
    r"angry|furious|cheated|unacceptable|hate)\b", re.IGNORECASE)


def is_angry(question):
    caps_words = [w for w in re.findall(r"\b[A-Za-z]{3,}\b", question) if w.isupper()]
    return bool(ANGRY_WORDS.search(question)) or "!!" in question or len(caps_words) >= 2


def route(question):
    return "big" if is_health(question) or is_angry(question) else "small"

# ---------------------------------------------------------------- pipeline


def answer(question):
    start = time.time()  # timed end to end: rules + retrieval + LLM call
    if is_order_status(question):
        return {"question": question, "answer": order_reply(question),
                "input_tokens": 0, "output_tokens": 0,
                "latency_s": round(time.time() - start, 2),
                "route": "skip-llm", "model": None, "kb_ids": []}

    ids = retrieve(question)
    chosen = route(question)
    model = llm.setting("BIG_MODEL") if chosen == "big" else llm.setting("SMALL_MODEL")
    text, tok_in, tok_out = llm.call_llm(SYSTEM_PROMPT.format(kb=format_kb(ids)), question, model=model)
    return {"question": question, "answer": text,
            "input_tokens": tok_in, "output_tokens": tok_out,
            "latency_s": round(time.time() - start, 2),
            "route": chosen, "model": model, "kb_ids": ids}


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")  # ₹ in a Windows console
    if len(sys.argv) > 1:  # quick manual check: python brew_buddy.py "your question"
        print(json.dumps(answer(" ".join(sys.argv[1:])), indent=2, ensure_ascii=False))
    else:
        with open("eval/questions.txt", encoding="utf-8") as f:
            questions = [q.strip() for q in f if q.strip()]
        results = [answer(q) for q in questions]
        with open("results_mine.json", "w", encoding="utf-8") as f:
            json.dump(results, f, indent=2, ensure_ascii=False)
        print("done:", len(results), "questions")
