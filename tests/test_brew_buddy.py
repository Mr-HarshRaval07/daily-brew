import os
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
os.chdir(ROOT)  # brew_buddy reads kb/kb.yaml relative to the project root

import brew_buddy as bb


class TestOrderStatus(unittest.TestCase):
    def test_order_status_is_skipped(self):
        for q in ["Where is my order?", "My order hasn't arrived yet.", "Where is my order DB10231?",
                  "Can you track my parcel?", "mera order kab aayega?", "order abhi tak nahi aaya"]:
            self.assertTrue(bb.is_order_status(q), q)

    def test_policy_questions_are_not_skipped(self):
        for q in ["How long does delivery take to Pune?", "Is shipping free?",
                  "Can I cancel after packing?", "Do you offer cash on delivery?"]:
            self.assertFalse(bb.is_order_status(q), q)

    def test_reply_echoes_order_id(self):
        self.assertIn("DB10231", bb.order_reply("where is db10231"))
        self.assertIn("order number", bb.order_reply("My order hasn't arrived"))


class TestStemmer(unittest.TestCase):
    def test_variants_match(self):
        for group in [("take", "takes", "taking"), ("open", "opened", "opening"),
                      ("store", "stored", "storing")]:
            self.assertEqual(len({bb.stem(w) for w in group}), 1, group)


class TestRetrieval(unittest.TestCase):
    def test_english(self):
        self.assertIn("kb-002", bb.retrieve("How do I make cold brew at home?"))

    def test_hinglish(self):
        self.assertIn("kb-001", bb.retrieve("cold brew kitne din chalega?"))

    def test_health_always_includes_kb003(self):
        for q in ["Can I drink this while breastfeeding?", "Is it safe for kids?"]:
            self.assertIn("kb-003", bb.retrieve(q), q)

    def test_off_topic_returns_nothing(self):
        self.assertEqual(bb.retrieve("Who won the IPL?"), [])

    def test_never_more_than_three(self):
        q = "cold brew coffee beans instant caffeine order delivery refund coupon subscription"
        self.assertLessEqual(len(bb.retrieve(q)), 3)


class TestRouting(unittest.TestCase):
    def test_health_and_angry_go_big(self):
        for q in ["Is coffee okay during pregnancy?", "This is the WORST service EVER",
                  "Where is my refund!!", "You are useless"]:
            self.assertEqual(bb.route(q), "big", q)

    def test_normal_goes_small(self):
        for q in ["How do I make cold brew?", "Can I use BREW15?", "Who won the IPL?"]:
            self.assertEqual(bb.route(q), "small", q)


if __name__ == "__main__":
    unittest.main()
