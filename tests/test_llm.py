# Tests llm.py against a FAKE local OpenAI-compatible server. No network, no key needed.
import json
import os
import sys
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import llm


class FakeHandler(BaseHTTPRequestHandler):
    replies = []    # queue of (status, body_dict) to send back
    requests = []   # what the client sent: (path, headers, body)

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        FakeHandler.requests.append((self.path, dict(self.headers), body))
        status, reply = FakeHandler.replies.pop(0)
        data = json.dumps(reply).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):  # keep test output quiet
        pass


def ok_reply(text="Hello", prompt=100, completion=20, total=None):
    usage = {"prompt_tokens": prompt, "completion_tokens": completion,
             "total_tokens": total if total is not None else prompt + completion}
    return 200, {"choices": [{"message": {"content": text}, "finish_reason": "stop"}], "usage": usage}


class TestLLM(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = HTTPServer(("127.0.0.1", 0), FakeHandler)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()

    def setUp(self):
        FakeHandler.replies, FakeHandler.requests = [], []
        env = {"LLM_BASE_URL": f"http://127.0.0.1:{self.server.server_port}/v1beta/openai/",
               "LLM_API_KEY": "test-key", "BIG_MODEL": "big-model", "MAX_TOKENS": "2048",
               "TEMPERATURE": "", "REASONING_EFFORT": "", "MAX_RETRIES": "2"}
        patcher = mock.patch.dict(os.environ, env)
        patcher.start()
        self.addCleanup(patcher.stop)

    def test_request_shape(self):
        FakeHandler.replies = [ok_reply()]
        llm.call_llm("sys", "hi")
        path, headers, body = FakeHandler.requests[0]
        self.assertEqual(path, "/v1beta/openai/chat/completions")  # no double slash
        self.assertEqual(headers["Authorization"], "Bearer test-key")
        self.assertEqual(body["model"], "big-model")
        self.assertEqual(body["max_tokens"], 2048)
        self.assertNotIn("temperature", body)
        self.assertNotIn("reasoning_effort", body)

    def test_optional_settings_sent_when_set(self):
        FakeHandler.replies = [ok_reply()]
        with mock.patch.dict(os.environ, {"TEMPERATURE": "0.2", "REASONING_EFFORT": "low"}):
            llm.call_llm("sys", "hi", model="small-model")
        body = FakeHandler.requests[0][2]
        self.assertEqual((body["temperature"], body["reasoning_effort"], body["model"]),
                         (0.2, "low", "small-model"))

    def test_thinking_tokens_counted_as_output(self):
        # completion excludes thinking, total includes 300 thinking tokens
        FakeHandler.replies = [ok_reply(prompt=100, completion=20, total=420)]
        self.assertEqual(llm.call_llm("s", "u"), ("Hello", 100, 320))

    def test_no_double_counting(self):
        # completion already includes thinking, total = prompt + completion
        FakeHandler.replies = [ok_reply(prompt=100, completion=320, total=420)]
        self.assertEqual(llm.call_llm("s", "u")[2], 320)

    def test_empty_answer_raises(self):
        FakeHandler.replies = [ok_reply(text="")]
        with self.assertRaises(RuntimeError):
            llm.call_llm("s", "u")

    def test_retry_on_429(self):
        FakeHandler.replies = [(429, {"error": "rate limit"}), ok_reply(text="after retry")]
        with mock.patch("llm.time.sleep") as fake_sleep, mock.patch("sys.stderr"):
            self.assertEqual(llm.call_llm("s", "u")[0], "after retry")
        fake_sleep.assert_called_once()
        self.assertEqual(len(FakeHandler.requests), 2)

    def test_daily_quota_429_is_not_retried(self):
        msg = "Generate content requests per day limit exceeded on Free Tier"
        FakeHandler.replies = [(429, {"error": {"code": 429, "message": msg}})]
        with mock.patch("llm.time.sleep") as fake_sleep:
            with self.assertRaises(RuntimeError) as ctx:
                llm.call_llm("s", "u")
        self.assertIn("daily quota", str(ctx.exception))
        fake_sleep.assert_not_called()
        self.assertEqual(len(FakeHandler.requests), 1)

    def test_retry_when_server_hangs_up(self):
        # Real failure seen on the free tier: connection closed with no response.
        import http.client
        real_urlopen = llm.urllib.request.urlopen
        calls = []

        def flaky_urlopen(*args, **kwargs):
            calls.append(1)
            if len(calls) == 1:
                raise http.client.RemoteDisconnected("Remote end closed connection")
            return real_urlopen(*args, **kwargs)

        FakeHandler.replies = [ok_reply(text="recovered")]
        with mock.patch("llm.urllib.request.urlopen", flaky_urlopen), \
             mock.patch("llm.time.sleep"), mock.patch("sys.stderr"):
            self.assertEqual(llm.call_llm("s", "u")[0], "recovered")
        self.assertEqual(len(calls), 2)

    def test_non_retryable_error_raises(self):
        FakeHandler.replies = [(400, {"error": "bad request"})]
        with self.assertRaises(RuntimeError):
            llm.call_llm("s", "u")
        self.assertEqual(len(FakeHandler.requests), 1)


if __name__ == "__main__":
    unittest.main()
