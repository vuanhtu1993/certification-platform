import os
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class TestBackNavigation(unittest.TestCase):
    def test_index_has_back_link_to_host_site(self):
        with open(os.path.join(ROOT, "index.html"), encoding="utf-8") as f:
            html = f.read()
        self.assertRegex(html, r'(?s)<a[^>]*class="back-home"[^>]*href="/"[^>]*>.*Anhhtus Stories.*</a>')
        self.assertIn('id="langsw"', html)
        self.assertIn('id="theme"', html)

    def test_back_home_css_defined(self):
        with open(os.path.join(ROOT, "index.html"), encoding="utf-8") as f:
            html = f.read()
        self.assertIn(".back-home", html)


if __name__ == "__main__":
    unittest.main()

