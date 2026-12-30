import importlib.util
import unittest
from pathlib import Path
from unittest.mock import patch


spec = importlib.util.spec_from_file_location("babel_app", Path(__file__).resolve().parents[1] / "babel" / "app.py")
app = importlib.util.module_from_spec(spec)
spec.loader.exec_module(app)


def turn(i):
    return [{"role": "user", "content": f"问题 {i}"}, {"role": "assistant", "content": f"回答 {i}"}]


class ChatHistoryTests(unittest.TestCase):
    def send(self, messages, protocol="openai", search=False):
        data = {
            "provider": "DeepSeek", "model": "test", "api_key": "unused",
            "api_url": "https://example.org", "protocol": protocol,
            "web_search": search, "messages": messages,
        }
        reply = {"choices": [{"message": {"content": "ok"}}], "content": [{"type": "text", "text": "ok"}]}
        with patch.object(app, "post_model_json", return_value=reply) as post:
            app.process_chat(data)
        sent = post.call_args.args[1]["messages"]
        if protocol == "openai":
            self.assertEqual(sent[0]["role"], "system")
            return sent[1:]
        return sent

    def test_keep_nine_complete_turns_and_current_question(self):
        current = {"role": "user", "content": "继续讨论附件中的例子"}
        for count in (0, 9, 10, 25):
            history = [msg for i in range(count) for msg in turn(i)]
            for protocol in ("openai", "anthropic"):
                for search in (False, True):
                    with self.subTest(count=count, protocol=protocol, search=search):
                        self.assertEqual(self.send(history + [current], protocol, search), history[-18:] + [current])

    def test_skip_incomplete_pairs_without_joining_unrelated_messages(self):
        current = {"role": "user", "content": "继续"}
        history = [turn(0)[1], *turn(1), turn(2)[0], {"role": "assistant", "content": "  "},
                   None, turn(3)[1], *turn(4), current]
        self.assertEqual(self.send(history), [*turn(1), *turn(4), current])

    def test_legacy_twenty_message_window(self):
        history = [msg for i in range(10) for msg in turn(i)][1:] + [turn(10)[0]]
        self.assertEqual(self.send(history), history[1:])

    def test_do_not_resend_an_old_question_if_the_last_message_is_invalid(self):
        for last in (turn(2)[1], {"role": "user", "content": " "}, None):
            with self.subTest(last=last), self.assertRaises(app.RequestProblem):
                self.send([turn(1)[0], last])

    def test_attachment_only_still_has_a_user_slot(self):
        self.assertEqual(app.chat_messages([], has_attachment=True), [{"role": "user", "content": ""}])

    def test_keep_attachment_text_and_limit_each_message(self):
        question = {"role": "user", "content": "问题\n附件内容"}
        reply = {"role": "assistant", "content": "字" * 24_001}
        current = {"role": "user", "content": "继续"}
        sent = self.send([question, reply, current])
        self.assertEqual(sent, [question, {"role": "assistant", "content": "字" * 24_000}, current])
