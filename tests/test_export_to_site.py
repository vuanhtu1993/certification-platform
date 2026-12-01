import json
import os
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))

from export_to_site import export_site


class TestExportToSite(unittest.TestCase):
    def test_export_excludes_dev_directories(self):
        with tempfile.TemporaryDirectory() as tmp:
            target = os.path.join(tmp, "certification")
            stats = export_site(ROOT, target, clean=True)
            self.assertGreater(stats["files"], 100)
            for forbidden in ("docs", "_orig", "scripts", "tests", "README.md"):
                self.assertFalse(os.path.exists(os.path.join(target, forbidden)), f"Leaked {forbidden}")
            for required in ("index.html", "learn.html", "sw.js", "data/manifest.json", "assets/js/app.js", "aws/index.html", "pmp/index.html"):
                self.assertTrue(os.path.exists(os.path.join(target, required)), f"Missing {required}")

    def test_export_excludes_git_metadata_from_source_fixture(self):
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp) / "source"
            target = Path(tmp) / "certification"
            workflows = source / ".github" / "workflows"
            workflows.mkdir(parents=True)
            (workflows / "deploy.yml").write_text("name: fixture", encoding="utf-8")
            (source / ".gitignore").write_text("*.pyc", encoding="utf-8")
            (source / "index.html").write_text("<title>Fixture</title>", encoding="utf-8")

            export_site(source, target)

            self.assertTrue((target / "index.html").is_file())
            self.assertFalse((target / ".github").exists())
            self.assertFalse((target / ".gitignore").exists())

    def test_source_session_uses_demo_identity(self):
        session = json.loads((Path(ROOT) / "api" / "session").read_text(encoding="utf-8"))
        self.assertTrue(session["email"] == "learner@example.com", "Expected the demo email")
        self.assertTrue(session["name"] == "Học viên", "Expected the demo display name")
        self.assertTrue(session["csrf"] == "static-demo", "Expected a static CSRF placeholder")
        self.assertIs(session["aws"], True)
        self.assertIs(session["explain"], False)

    def test_pages_export_stamps_each_revision_and_omits_move_in(self):
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp) / "source"
            source.mkdir()
            worker = "const CACHE_TAG = 'luyende-cf-local-v17';\n"
            (source / "sw.js").write_text(worker, encoding="utf-8")
            (source / "move-in.html").write_text("<title>Move in</title>", encoding="utf-8")

            for revision in ("a" * 40, "b" * 40):
                with self.subTest(revision=revision):
                    target = Path(tmp) / revision
                    export_site(source, target, clean=False, pages_revision=revision)
                    self.assertEqual(
                        (target / "sw.js").read_text(encoding="utf-8"),
                        f"const CACHE_TAG = 'luyende-cf-local-v17-{revision}';\n",
                    )
                    self.assertFalse((target / "move-in.html").exists())

            default_target = Path(tmp) / "certification"
            export_site(source, default_target)
            self.assertEqual((default_target / "sw.js").read_text(encoding="utf-8"), worker)
            self.assertTrue((default_target / "move-in.html").is_file())
            self.assertEqual((source / "sw.js").read_text(encoding="utf-8"), worker)

    def test_pages_export_requires_service_worker_cache_tag(self):
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp) / "source"
            target = Path(tmp) / "certification"
            source.mkdir()
            (source / "sw.js").write_text("const CACHE_TAG = 'other-site';", encoding="utf-8")

            with self.assertRaisesRegex(ValueError, "cache tag"):
                export_site(source, target, pages_revision="a" * 40)

            self.assertFalse(target.exists())

    def test_pages_export_rejects_invalid_revision(self):
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp) / "source"
            target = Path(tmp) / "certification"
            source.mkdir()
            (source / "sw.js").write_text("const CACHE_TAG = 'luyende-cf-local-v17';", encoding="utf-8")

            with self.assertRaisesRegex(ValueError, "Git commit SHA"):
                export_site(source, target, pages_revision="main")

            self.assertFalse(target.exists())

    def test_export_prunes_stale_files_when_clean(self):
        with tempfile.TemporaryDirectory() as tmp:
            target = os.path.join(tmp, "certification")
            os.makedirs(target)
            stale = os.path.join(target, "stale-old-file.txt")
            with open(stale, "w", encoding="utf-8") as f:
                f.write("old")
            export_site(ROOT, target, clean=True)
            self.assertFalse(os.path.exists(stale))

    def test_export_refuses_unsafe_target_without_force(self):
        with tempfile.TemporaryDirectory() as tmp:
            unsafe_target = os.path.join(tmp, "my-blog-root")
            with self.assertRaises(ValueError):
                export_site(ROOT, unsafe_target, clean=True, force=False)


if __name__ == "__main__":
    unittest.main()

