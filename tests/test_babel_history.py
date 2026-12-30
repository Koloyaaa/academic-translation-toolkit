"""Keep browser history regressions in the existing unittest and pytest runs."""

import importlib.util
import shutil
import subprocess
import unittest
from pathlib import Path
from unittest.mock import Mock


ROOT = Path(__file__).resolve().parents[1]
NODE = shutil.which("node")


class HistoryStorageTests(unittest.TestCase):
    def test_history_module_is_served_by_babel(self):
        spec = importlib.util.spec_from_file_location("babel_app", ROOT / "babel" / "app.py")
        app = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(app)
        handler = Mock(path="/history.js")
        handler._host_is_loopback.return_value = True
        app.AgentHandler.do_GET(handler)
        handler._serve_file.assert_called_once_with(app.WEB_ROOT / "history.js", "text/javascript; charset=utf-8")

    @unittest.skipUnless(NODE, "Browser storage tests need Node 18 or newer")
    def test_history_writes(self):
        major = subprocess.check_output([NODE, "-p", "process.versions.node.split('.')[0]"], text=True)
        if int(major) < 18:
            self.skipTest("Browser storage tests need Node 18 or newer")
        script = Path(__file__).with_name("babel_history.test.cjs")
        subprocess.run([NODE, "--test", str(script)], check=True, cwd=ROOT)
