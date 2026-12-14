# report.py: compare baseline vs mine from the saved results. Makes no API calls.
import csv
import json
import sys

import llm


def load_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def prices():
    """USD per 1M tokens, keyed by model name, from .env."""
    return {
        llm.setting("BIG_MODEL"): (float(llm.setting("BIG_PRICE_IN")), float(llm.setting("BIG_PRICE_OUT"))),
        llm.setting("SMALL_MODEL"): (float(llm.setting("SMALL_PRICE_IN")), float(llm.setting("SMALL_PRICE_OUT"))),
    }


def cost_usd(result, price_table):
    """(input x price_in + output x price_out) / 1,000,000, using the model that answered.
    Baseline results have no 'model' key: the baseline always uses the BIG model."""
    if result.get("route") == "skip-llm":
        return 0.0
    model = result.get("model") or llm.setting("BIG_MODEL")
    price_in, price_out = price_table[model]
    return (result["input_tokens"] * price_in + result["output_tokens"] * price_out) / 1_000_000


def mean(values):
    return sum(values) / len(values)


def match_results(baseline, mine):
    """Pair answers BY QUESTION TEXT and keep only questions both versions answered,
    so a partial baseline run is never averaged against a full one."""
    base_by_q = {r["question"]: r for r in baseline}
    pairs = [(base_by_q[m["question"]], m) for m in mine if m["question"] in base_by_q]
    return [b for b, _ in pairs], [m for _, m in pairs]


def good_counts(questions, path="eval/scores.csv", order_path="eval/questions.txt"):
    """(baseline_good, mine_good) over the given questions, or None if any of their
    cells is not yet 'good'/'bad'. Row q in scores.csv = line q of questions.txt."""
    with open(order_path, encoding="utf-8") as f:
        order = [q.strip() for q in f if q.strip()]
    wanted = {str(order.index(q) + 1) for q in questions if q in order}
    with open(path, encoding="utf-8", newline="") as f:
        rows = [r for r in csv.DictReader(f) if r["q"].strip() in wanted]
    cells = [r[col].strip().lower() for r in rows for col in ("baseline", "mine")]
    if not rows or any(c not in ("good", "bad") for c in cells):
        return None
    return (sum(r["baseline"].strip().lower() == "good" for r in rows),
            sum(r["mine"].strip().lower() == "good" for r in rows))


def summary(results, price_table, usd_to_inr):
    return {
        "in": mean([r["input_tokens"] for r in results]),
        "out": mean([r["output_tokens"] for r in results]),
        "inr_per_1000": mean([cost_usd(r, price_table) for r in results]) * 1000 * usd_to_inr,
        "latency": mean([r["latency_s"] for r in results]),
    }


def main():
    sys.stdout.reconfigure(encoding="utf-8")  # ₹ in a Windows console
    all_mine = load_json("results_mine.json")
    baseline, mine = match_results(load_json("results_baseline.json"), all_mine)
    if not baseline:
        sys.exit("No question was answered by both versions yet.")
    price_table = prices()
    usd_to_inr = float(llm.setting("USD_TO_INR"))
    base, my = summary(baseline, price_table, usd_to_inr), summary(mine, price_table, usd_to_inr)
    scores = good_counts([m["question"] for m in mine])
    n = len(baseline)
    if n < len(all_mine):
        print(f"NOTE: compared on the {n} of {len(all_mine)} questions that BOTH versions answered "
              "(baseline run is partial).\n")
    good_b = f"{scores[0]}" if scores else "score eval/scores.csv"
    good_m = f"{scores[1]}" if scores else "score eval/scores.csv"

    print(f"| Version | Avg input tokens | Avg output tokens | Est. cost per 1,000 questions (₹) "
          f"| Avg latency (s) | Good answers (out of {n}) |")
    print("|---|---|---|---|---|---|")
    print(f"| Baseline | {base['in']:.0f} | {base['out']:.0f} | {base['inr_per_1000']:.2f} "
          f"| {base['latency']:.2f} | {good_b} |")
    print(f"| Mine | {my['in']:.0f} | {my['out']:.0f} | {my['inr_per_1000']:.2f} "
          f"| {my['latency']:.2f} | {good_m} |")

    reduction = (1 - my["inr_per_1000"] / base["inr_per_1000"]) * 100
    print(f"\nCost reduction: {reduction:.1f}%")

    routes = {}
    for r in mine:  # only the compared questions
        routes[r["route"]] = routes.get(r["route"], 0) + 1
    print("Routes:", ", ".join(f"{k}={v}" for k, v in sorted(routes.items())))

    print("\n| # | Question | Input tokens (baseline → mine) | Route | KB ids |")
    print("|---|---|---|---|---|")
    for i, (b, m) in enumerate(zip(baseline, mine), start=1):  # already paired by question
        print(f"| {i} | {m['question']} | {b['input_tokens']} → {m['input_tokens']} "
              f"| {m['route']} | {', '.join(m['kb_ids']) or '-'} |")


if __name__ == "__main__":
    main()
