import json
import os
import re
import sys
import tempfile
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))

from export_to_site import export_site


class TestExportE2E(unittest.TestCase):
    def test_exported_certification_subpath_integrity(self):
        with tempfile.TemporaryDirectory() as tmp:
            cert_dir = os.path.join(tmp, "site", "certification")
            export_site(ROOT, cert_dir, clean=True, write_nojekyll=True)
            self.assertTrue(os.path.exists(os.path.join(cert_dir, ".nojekyll")))

            with open(os.path.join(cert_dir, "data/manifest.json"), encoding="utf-8") as f:
                manifest = json.load(f)
            self.assertEqual(len(manifest["labs"]), 160)
            for lab in manifest["labs"]:
                p = os.path.join(cert_dir, "data", lab["cert"], "labs", f"{lab['slug']}.json")
                self.assertTrue(os.path.exists(p), f"Missing exported lab: {p}")

            with open(os.path.join(cert_dir, "learn.html"), encoding="utf-8") as f:
                learn_html = f.read()
            for ref in re.findall(r'(?:src|href)="([^"]+)"', learn_html):
                if ref.startswith(("http", "#", "/")):
                    continue
                self.assertTrue(os.path.exists(os.path.join(cert_dir, ref)), f"Broken ref in learn.html: {ref}")

    def test_deploy_guide_exists_with_subpath_instructions(self):
        guide = os.path.join(ROOT, "docs", "DEPLOY_ANHHTUS_STORIES.md")
        self.assertTrue(os.path.exists(guide))
        with open(guide, encoding="utf-8") as f:
            txt = f.read()
        self.assertIn("vuanhtu1993.github.io/certification/", txt)
        self.assertIn("export_to_site.py", txt)


if __name__ == "__main__":
    unittest.main()

