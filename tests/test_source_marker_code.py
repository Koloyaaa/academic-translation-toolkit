import importlib.util
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class SourceMarkerCodeTests(unittest.TestCase):
    def test_source_markers_preserve_code_in_every_tier(self):
        label = '**来源：PDF第 1 页**'
        source = (label + '\n\n```markdown\n' + label + '\n```\n\n'
                  + '~~~~\n' + label + '\n~~~\n' + label + '\n~~~~\n\n'
                  + '    ' + label + '\n')
        for tier in ('lite', 'plus', 'pro', 'max'):
            with self.subTest(tier=tier):
                skill = ('foreign-academic-translator-' + tier if tier in ('lite', 'plus')
                         else 'translation-orchestrator')
                path = ROOT / 'skills' / tier / 'skills' / skill / 'scripts' / 'builders' / 'base.py'
                spec = importlib.util.spec_from_file_location('base_' + tier, path)
                module = importlib.util.module_from_spec(spec)
                spec.loader.exec_module(module)
                formats = ('html', 'markdown') if tier in ('pro', 'max') else (None,)
                for fmt in formats:
                    output = (module.style_source_markers(source, fmt) if fmt
                              else module.style_source_markers(source))
                    self.assertEqual(output.count(label), 4)
                    self.assertIn('source-marker' if fmt != 'markdown' else 'align="center"', output)
                    self.assertIn('```markdown\n' + label + '\n```', output)
                    self.assertIn('    ' + label, output)


if __name__ == '__main__':
    unittest.main()
