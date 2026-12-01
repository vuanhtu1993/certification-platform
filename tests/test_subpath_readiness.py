import json
import re
import unittest
from pathlib import Path
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parents[1]
HTML_FILES = [
    ROOT / name
    for name in (
        "index.html", "learn.html", "ccao.html", "ccdv.html", "ccarf.html",
        "ccarp.html", "tfa.html", "pmp/index.html",
    )
] + sorted((ROOT / "aws").glob("*.html"))


class TestSubpathReadiness(unittest.TestCase):
    def test_all_track_js_paths_resolve_at_pages_subpath(self):
        site_url = "https://example.com/certification-platform/"
        for page in HTML_FILES:
            relative_page = page.relative_to(ROOT).as_posix()
            with self.subTest(page=relative_page):
                html = page.read_text(encoding="utf-8")
                script = re.search(r'<script\s+src="([^"]*track\.js)"', html)
                self.assertIsNotNone(script, "Missing track.js script tag")
                script_url = urljoin(urljoin(site_url, relative_page), script.group(1))
                self.assertEqual(script_url, site_url + "track.js")
        self.assertTrue((ROOT / "track.js").is_file())

    def test_manifest_uses_relative_scope(self):
        manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
        self.assertEqual(manifest.get("start_url"), ".")
        self.assertEqual(manifest.get("scope"), ".")


if __name__ == "__main__":
    unittest.main()
