# Offline tests for report.py: pairing results, cost formula, scores.
import os
import sys
import tempfile
import unittest
from unittest import mock

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import report


def result(q, tin=100, tout=10, route=None, model=None):
    r = {"question": q, "answer": "x", "input_tokens": tin, "output_tokens": tout, "latency_s": 1.0}
    if route:
        r.update(route=route, model=model, kb_ids=[])
    return r


class TestMatch(unittest.TestCase):
    def test_partial_baseline_only_compares_shared_questions(self):
        baseline = [result("q2"), result("q1")]                 # partial, different order
        mine = [result("q1", route="small"), result("q2", route="small"), result("q3", route="small")]
        b, m = report.match_results(baseline, mine)
        self.assertEqual([x["question"] for x in b], ["q1", "q2"])
        self.assertEqual([x["question"] for x in m], ["q1", "q2"])


class TestCost(unittest.TestCase):
    def setUp(self):
        self.prices = {"big": (0.75, 3.75), "small": (0.30, 2.50)}
        patcher = mock.patch.dict(os.environ, {"BIG_MODEL": "big"})
        patcher.start()
        self.addCleanup(patcher.stop)

    def test_formula_uses_model_that_answered(self):
        # (1000 x 0.30 + 100 x 2.50) / 1e6 = 0.00055
        self.assertAlmostEqual(report.cost_usd(result("q", 1000, 100, "small", "small"), self.prices), 0.00055)

    def test_baseline_without_model_is_big(self):
        # (1000 x 0.75 + 100 x 3.75) / 1e6 = 0.001125
        self.assertAlmostEqual(report.cost_usd(result("q", 1000, 100), self.prices), 0.001125)

    def test_skip_llm_is_free(self):
        self.assertEqual(report.cost_usd(result("q", 0, 0, "skip-llm"), self.prices), 0.0)


class TestScores(unittest.TestCase):
    def write(self, text):
        f = tempfile.NamedTemporaryFile("w", suffix=".csv", delete=False, encoding="utf-8")
        f.write(text)
        f.close()
        self.addCleanup(os.unlink, f.name)
        return f.name

    def test_counts_only_the_compared_questions(self):
        order = self.write("q1\nq2\nq3\n")
        scores = self.write("q,baseline,mine,notes\n1,good,good,\n2,bad,good,\n3,,,\n")
        self.assertEqual(report.good_counts(["q1", "q2"], scores, order), (1, 2))

    def test_unscored_returns_none(self):
        order = self.write("q1\nq2\n")
        scores = self.write("q,baseline,mine,notes\n1,good,,\n2,,,\n")
        self.assertIsNone(report.good_counts(["q1", "q2"], scores, order))


if __name__ == "__main__":
    unittest.main()
