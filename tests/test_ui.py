# Tests the ui.py endpoint offline: order-status questions skip the LLM, so no key is needed.
import json
import os
import sys
import threading
import unittest
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
os.chdir(ROOT)

import ui


class TestUI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), ui.Handler)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.base = f"http://127.0.0.1:{cls.server.server_port}"

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()

    def post(self, body):
        req = urllib.request.Request(self.base + "/api/ask", data=json.dumps(body).encode("utf-8"),
                                     headers={"Content-Type": "application/json"}, method="POST")
        try:
            with urllib.request.urlopen(req) as r:
                return r.status, json.loads(r.read())
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read())

    def test_page_loads(self):
        with urllib.request.urlopen(self.base + "/") as r:
            self.assertIn("Brew Buddy tester", r.read().decode("utf-8"))

    def test_ask_order_status(self):
        status, data = self.post({"question": "Where is my order DB10231?"})
        self.assertEqual(status, 200)
        self.assertEqual(data["route"], "skip-llm")
        self.assertIn("DB10231", data["answer"])

    def test_empty_question_rejected(self):
        status, _ = self.post({"question": "  "})
        self.assertEqual(status, 400)


if __name__ == "__main__":
    unittest.main()
