import json
import os
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))

from exam_scope import (
    DEFAULT_DOCS_ROOT,
    expected_guide_quote,
    load_exam_scope,
    load_ref_map,
    normalize_doc_relpath,
    read_source_url,
    resolve_doc_fullpath,
)
from validate_content import validate_lab_and_questions, validate_strict, check_svg_duplicate_attrs

CSV = os.path.join(ROOT, "docs", "CCA-F Question banks - CCARF instruction.csv")
MAP = os.path.join(ROOT, "docs", "DOCS_REFERENCE_MAP.md")


class TestExamScope(unittest.TestCase):
    def test_loads_30_tasks_with_bullets(self):
        s = load_exam_scope(CSV)
        self.assertEqual(len(s), 30)
        self.assertEqual(len(s["1.4"].knowledge), 3)
        self.assertEqual(len(s["1.4"].skills), 3)
        self.assertTrue(s["1.4"].skills[1].startswith("Decomposing multi-concern customer requests"))
        self.assertEqual(len(s["4.3"].skills), 6)

    def test_expected_guide_quote_is_verbatim_knowledge(self):
        q = expected_guide_quote(load_exam_scope(CSV)["1.4"])
        self.assertTrue(q.startswith("The difference between programmatic enforcement"))
        self.assertIn("Structured handoff protocols for mid-process escalation", q)
        self.assertNotIn("- ", q[:2])

    def test_normalize_doc_relpath(self):
        for raw in (
            "docs/code.claude.com/hooks.md#L10-L20",
            "code.claude.com/hooks.md",
            "code.claude.com/docs/en/hooks.md#L17",
        ):
            self.assertEqual(normalize_doc_relpath(raw), "code.claude.com/docs/en/hooks.md")
        self.assertEqual(
            normalize_doc_relpath("platform.claude.com/build-with-claude/handling-stop-reasons.md"),
            "platform.claude.com/docs/en/build-with-claude/handling-stop-reasons.md",
        )

    def test_ref_map_has_30_slugs_and_coverage_tags(self):
        m = load_ref_map(MAP)
        self.assertEqual(len(m), 30)
        self.assertEqual(m["workflow-enforcement-handoff"].coverage, "docs100")
        self.assertEqual(m["task-decomposition-strategies"].coverage, "pattern")
        self.assertIn("code.claude.com/docs/en/hooks.md", m["workflow-enforcement-handoff"].files)

    def test_read_source_url(self):
        self.assertEqual(
            read_source_url(resolve_doc_fullpath("code.claude.com/hooks.md", DEFAULT_DOCS_ROOT)),
            "https://code.claude.com/docs/en/hooks",
        )


class TestStrict(unittest.TestCase):
    def setUp(self):
        self.scope = load_exam_scope(CSV)
        self.refmap = load_ref_map(MAP)
        with open(os.path.join(ROOT, "data/ccarf/labs/agentic-loop-lifecycle.json"), encoding="utf-8") as f:
            self.lab = json.load(f)
        self.lab["guideQuote"] = expected_guide_quote(self.scope["1.1"])
        self.lab["coverage"] = [{"id": i, "where": ["mechanism.0"]} for i in ("K1", "K2", "K3", "S1", "S2", "S3")]
        self.lab["demo"]["prompt"]["syntax"] = "python"
        self.lab["demo"]["extraPrompts"][0]["syntax"] = "python"
        for lang in ("en", "vi"):
            for i in range(3):
                self.lab["mechanism"][lang][i]["syntax"] = "python"
                self.lab["mechanism"][lang][i]["code"] = "x = 1"

    def errs(self):
        return validate_strict("ccarf", self.lab, self.scope["1.1"], self.refmap["agentic-loop-lifecycle"])

    def test_valid_lab_passes(self):
        self.assertEqual(self.errs(), [])

    def test_missing_skill_bullet(self):
        self.lab["coverage"] = self.lab["coverage"][:-1]
        self.assertTrue(any("S3" in e for e in self.errs()))

    def test_unresolvable_where(self):
        self.lab["coverage"][0]["where"] = ["mechanism.9"]
        self.assertTrue(any("mechanism.9" in e for e in self.errs()))

    def test_truncated_guide_quote(self):
        self.lab["guideQuote"] = self.lab["guideQuote"][:80]
        self.assertTrue(any("guideQuote" in e for e in self.errs()))

    def test_ref_url_must_match_source_url(self):
        self.lab["refs"][0]["u"] = "https://example.com/fake"
        self.assertTrue(any("source_url" in e for e in self.errs()))

    def test_empty_refs(self):
        self.lab["refs"] = []
        self.assertTrue(any("refs" in e for e in self.errs()))

    def test_python_syntax_error(self):
        self.lab["demo"]["prompt"]["code"] = "if x\n  allow("
        self.assertTrue(any("demo.prompt" in e for e in self.errs()))

    def test_missing_syntax_tag(self):
        del self.lab["demo"]["prompt"]["syntax"]
        self.assertTrue(any("syntax" in e for e in self.errs()))

    def test_svg_duplicate_attr(self):
        self.assertEqual(
            check_svg_duplicate_attrs('<svg a="1" aria-label="x"aria-label="y">'),
            ["duplicate attribute 'aria-label' in <svg>"],
        )

    def test_missing_mechanism_inline_code_fails(self):
        for lang in ("en", "vi"):
            for st in self.lab["mechanism"][lang]:
                st.pop("code", None)
                st.pop("syntax", None)
        self.assertTrue(any("mechanism inline code" in e for e in self.errs()))

    def test_mechanism_en_vi_code_mismatch_fails(self):
        self.lab["mechanism"]["vi"][0]["syntax"] = "json"
        self.assertTrue(any("mechanism.vi[0]" in e for e in self.errs()))

    def test_mechanism_invalid_python_syntax_fails(self):
        self.lab["mechanism"]["en"][0]["code"] = "def broken(:"
        self.assertTrue(any("mechanism.en[0]" in e for e in self.errs()))

    def test_doc_figure_verifies_src_at_doc_line(self):
        valid_src = "https://res.cloudinary.com/dv3vzmogk/image/upload/v1796011755/aha-mind/docs-crawler/code.claude.com/hooks-lifecycle_tsgxbc.svg"
        self.lab["demo"]["docFigures"] = [{
            "src": valid_src,
            "alt": "Hook lifecycle diagram",
            "caption": {"en": "Hook lifecycle.", "vi": "Vòng đời hook."},
            "doc": "code.claude.com/docs/en/hooks.md#L17",
        }]
        self.assertEqual(self.errs(), [])
        self.lab["demo"]["docFigures"][0]["doc"] = "code.claude.com/docs/en/hooks.md#L1"
        self.assertTrue(any("docFigures" in e for e in self.errs()))
        self.lab["demo"]["docFigures"][0]["doc"] = "code.claude.com/docs/en/hooks.md#L17"
        self.lab["demo"]["docFigures"][0]["src"] = "https://example.com/fake.svg"
        self.assertTrue(any("docFigures" in e for e in self.errs()))

    def test_exam_scope_validation(self):
        self.lab["examScope"] = {
            "knowledge": {"en": list(self.scope["1.1"].knowledge), "vi": ["K1 vi", "K2 vi", "K3 vi"]},
            "skills": {"en": list(self.scope["1.1"].skills), "vi": ["S1 vi", "S2 vi", "S3 vi"]},
        }
        self.assertEqual(self.errs(), [])
        self.lab["examScope"]["knowledge"]["vi"][0] = ""
        self.assertTrue(any("examScope.knowledge.vi[0]" in e for e in self.errs()))
        self.lab["examScope"]["knowledge"]["vi"] = ["K1 vi"]
        self.assertTrue(any("examScope.knowledge.vi count" in e for e in self.errs()))
        self.lab["examScope"]["skills"]["en"] = ["Tampered"]
        self.assertTrue(any("examScope.skills.en" in e for e in self.errs()))
        del self.lab["examScope"]
        self.assertTrue(any("examScope" in e for e in self.errs()))


class TestRichBoldCheck(unittest.TestCase):
    def _make_lab(self, text):
        return {
            "slug": "sample-lab",
            "status": "ready",
            "lead": {"en": text, "vi": "ok"},
            "mechanism": {"en": [{"h": "H", "p": "P"}], "vi": [{"h": "H", "p": "P"}]},
            "demo": {"caption": {"en": "C", "vi": "C"}, "examples": []},
            "questionIds": [],
        }

    def test_globstar_inside_backticks_allowed(self):
        lab = self._make_lab("Match files using `**/*.test.tsx` or `paths: [\"terraform/**/*\"]`.")
        self.assertEqual(validate_lab_and_questions("ccarf", lab, {}), [])

    def test_markdown_bold_outside_backticks_rejected(self):
        lab = self._make_lab("Never use **bold** in prose.")
        errs = validate_lab_and_questions("ccarf", lab, {})
        self.assertEqual(len(errs), 1)
        self.assertIn("Forbidden '**' markdown bold", errs[0])


if __name__ == "__main__":
    unittest.main()

