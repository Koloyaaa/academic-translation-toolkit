import importlib.util
import io
import json
import unittest
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError


spec = importlib.util.spec_from_file_location("babel_app", Path(__file__).resolve().parents[1] / "babel" / "app.py")
app = importlib.util.module_from_spec(spec)
spec.loader.exec_module(app)


class SearchTests(unittest.TestCase):
    def chat(self, reply, protocol="openai", search=True):
        data = {
            "provider": "DeepSeek", "model": "test", "api_key": "unused",
            "api_url": "https://example.org", "protocol": protocol, "web_search": search,
            "messages": [{"role": "user", "content": "查找这篇论文的相关研究"}],
        }
        body = json.dumps(data).encode()
        handler = object.__new__(app.AgentHandler)
        handler.path = "/api/chat"
        handler.headers = {"Content-Length": str(len(body)), "Host": "localhost"}
        handler.rfile = io.BytesIO(body)
        handler._json = lambda status, payload: (status, payload)
        with patch.object(app, "build_opener") as opener:
            request = opener.return_value.open
            if isinstance(reply, int):
                request.side_effect = HTTPError("https://example.org", reply, "", {}, None)
            else:
                request.return_value = io.BytesIO(json.dumps(reply).encode())
            response = handler.do_POST()
            request.assert_called_once()
            return response

    def test_rejected_web_tools_can_be_retried_without_search(self):
        for protocol in ("openai", "anthropic"):
            for code in (400, 422):
                with self.subTest(protocol=protocol, code=code):
                    status, data = self.chat(code, protocol)
                    self.assertEqual(status, 400)
                    self.assertEqual(data.get("code"), "web_search_failed")
                    self.assertIn("Web Tools", data["error"])

    def test_other_failures_do_not_suggest_disabling_search(self):
        for code, search in [(400, False), (401, True), (403, True), (404, True), (429, True)]:
            with self.subTest(code=code, search=search):
                status, data = self.chat(code, search=search)
                self.assertEqual(status, 400)
                self.assertNotIn("code", data)

    def test_interruption_in_200_response_does_not_echo_provider_details(self):
        for protocol in ("openai", "anthropic"):
            with self.subTest(protocol=protocol):
                status, data = self.chat({"error": {"message": "private request text"}}, protocol)
                self.assertEqual(status, 400)
                self.assertEqual(data.get("code"), "web_search_failed")
                self.assertNotIn("private", data["error"])

    def test_keep_the_answer_when_all_tools_failed(self):
        call = {"type": "deepseek_web_search", "status": "failed"}
        for protocol, reply in [
            ("openai", {"choices": [{"message": {
                "content": "保留回答", "server_tool_calls": [{"calls": [call]}],
            }}]}),
            ("anthropic", {"content": [
                {"type": "server_tool_use"},
                {"type": "web_search_tool_result", "content": [
                    {"type": "web_search_tool_result_error", "error_code": "unavailable"}]},
                {"type": "text", "text": "保留回答"},
            ]}),
        ]:
            with self.subTest(protocol=protocol):
                status, data = self.chat(reply, protocol)
                self.assertEqual(status, 200)
                self.assertEqual(data["content"], "保留回答")
                self.assertFalse(data["searched"])
                self.assertTrue(data["search_failed"])

    def test_failed_fetch_without_answer_offers_retry(self):
        status, data = self.chat({"content": [{"type": "web_fetch_tool_result", "content": {
            "type": "web_fetch_tool_result_error", "error_code": "url_not_accessible",
        }}]}, "anthropic")
        self.assertEqual(status, 400)
        self.assertEqual(data.get("code"), "web_search_failed")

    def test_unused_and_partly_successful_tools_are_not_failures(self):
        for calls, searched in [([], False), (["failed", "completed"], True)]:
            with self.subTest(calls=calls):
                status, data = self.chat({"choices": [{"message": {
                    "content": "回答", "server_tool_calls": [{"calls": [
                        {"type": "deepseek_web_search", "status": value} for value in calls]}],
                }}]})
                self.assertEqual(status, 200)
                self.assertEqual(data["searched"], searched)
                self.assertFalse(data.get("search_failed"))
