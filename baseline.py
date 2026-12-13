# baseline.py: the naive version. Sends the WHOLE knowledge base every time.
import glob, time, json
import llm

def load_kb():
    text = ""
    for path in sorted(glob.glob("kb/*")):
        text += open(path, encoding="utf-8").read() + "\n"
    return text

SYSTEM_PROMPT = """You are Brew Buddy, the friendly assistant for Daily Brew coffee.
Answer ONLY using the knowledge base below. If the answer is not in it, say you
are not sure and offer to connect the customer to the support team.
Never give medical advice.

KNOWLEDGE BASE:
{kb}
"""

def call_llm(system, user):
    """Plug in your provider here (Claude, OpenAI, Gemini, Groq...).
    Must return: (answer_text, input_tokens, output_tokens).
    Most provider responses include token usage; use those numbers."""
    # Baseline always uses the BIG model.
    return llm.call_llm(system, user, model=llm.setting("BIG_MODEL"))

def answer(question):
    kb = load_kb()
    start = time.time()
    text, tok_in, tok_out = call_llm(SYSTEM_PROMPT.format(kb=kb), question)
    return {"question": question, "answer": text,
            "input_tokens": tok_in, "output_tokens": tok_out,
            "latency_s": round(time.time() - start, 2)}

if __name__ == "__main__":
    questions = [q.strip() for q in open("eval/questions.txt", encoding="utf-8") if q.strip()]
    # Resumable (added): the free tier allows ~20 big-model requests/day, so a run can stop
    # midway. Keep answers already saved, ask only the missing questions, save after each one.
    # Delete results_baseline.json to start a fresh run.
    try:
        saved = json.load(open("results_baseline.json", encoding="utf-8"))
    except FileNotFoundError:
        saved = []
    by_question = {r["question"]: r for r in saved if r["question"] in questions}
    for q in questions:
        if q not in by_question:
            by_question[q] = answer(q)
            results = [by_question[x] for x in questions if x in by_question]  # question order
            # encoding="utf-8" added: on Windows the default (cp1252) cannot write ₹ with ensure_ascii=False.
            json.dump(results, open("results_baseline.json", "w", encoding="utf-8"), indent=2, ensure_ascii=False)
    print("done:", len(by_question), "questions")
