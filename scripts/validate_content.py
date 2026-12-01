#!/usr/bin/env python3
"""Validate all certification labs and questions in certification-review-platform/data/."""

import ast
import json
import os
import re
import sys

SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPTS_DIR not in sys.path:
    sys.path.insert(0, SCRIPTS_DIR)

from exam_scope import (
    DEFAULT_CSV,
    DEFAULT_DOCS_ROOT,
    RefMapEntry,
    TaskScope,
    expected_guide_quote,
    load_exam_scope,
    load_ref_map,
    normalize_doc_relpath,
    read_source_url,
    resolve_doc_fullpath,
)

ROOT = os.path.dirname(SCRIPTS_DIR)
DATA_DIR = os.path.join(ROOT, "data")
DOCS_ROOT = DEFAULT_DOCS_ROOT
DEFAULT_REF_MAP = os.path.join(ROOT, "docs", "DOCS_REFERENCE_MAP.md")
ALLOWED_SYNTAXES = {"python", "typescript", "bash", "json", "yaml", "markdown", "text"}
_OPEN_TAG_RE = re.compile(r"<([a-zA-Z]\w*)[^>]*>")
_ATTR_NAME_RE = re.compile(r'([\w:-]+)="')
_MECH_WHERE_RE = re.compile(r"^mechanism\.(\d+)$")
_EXAMPLE_WHERE_RE = re.compile(r"^demo\.examples\.(\d+)$")
_EXTRA_PROMPT_WHERE_RE = re.compile(r"^demo\.extraPrompts\.(\d+)$")


def validate_lab_and_questions(cert, lab, q_map):
    errors = []
    slug = lab.get("slug", "<missing>")
    prefix = f"{cert}/{slug}"

    # 1. EN / VI parity in mechanism (if ready)
    mech = lab.get("mechanism", {})
    en_steps, vi_steps = mech.get("en", []), mech.get("vi", [])
    if lab.get("status") == "ready":
        if not en_steps or len(en_steps) != len(vi_steps):
            errors.append(f"{prefix}: mechanism EN ({len(en_steps)}) and VI ({len(vi_steps)}) count mismatch or empty")

    # 2. Forbidden **bold** in rich()-rendered fields
    rich_fields = []
    for lang in ("en", "vi"):
        if lab.get("lead", {}).get(lang):
            rich_fields.append((f"lead.{lang}", lab["lead"][lang]))
        if lab.get("demo", {}).get("caption", {}).get(lang):
            rich_fields.append((f"demo.caption.{lang}", lab["demo"]["caption"][lang]))
        for i, st in enumerate(mech.get(lang, [])):
            rich_fields.append((f"mechanism.{lang}[{i}].h", st.get("h", "")))
            rich_fields.append((f"mechanism.{lang}[{i}].p", st.get("p", "")))
        for i, ex in enumerate(lab.get("demo", {}).get("examples", [])):
            rich_fields.append((f"demo.examples[{i}].{lang}", ex.get(lang, "")))
        for i, fg in enumerate(lab.get("demo", {}).get("docFigures", [])):
            cap = fg.get("caption", {}) if isinstance(fg, dict) else {}
            if isinstance(cap, dict) and cap.get(lang):
                rich_fields.append((f"demo.docFigures[{i}].caption.{lang}", cap[lang]))
    for field_name, val in rich_fields:
        if "**" in re.sub(r"`[^`]*`", "", val):
            errors.append(f"{prefix}: Forbidden '**' markdown bold in {field_name}")

    # 3. Validate refs against docs/ if present
    for i, r in enumerate(lab.get("refs", [])):
        if not r.get("u", "").startswith("https://"):
            errors.append(f"{prefix}: refs[{i}].u must be an https:// URL")
        doc = r.get("doc", "")
        if doc:
            rel = doc[len("docs/"):] if doc.startswith("docs/") else doc
            m = re.match(r"^([^#]+)(?:#L(\d+)(?:-L(\d+))?)?$", rel)
            if not m:
                errors.append(f"{prefix}: refs[{i}].doc invalid format: {doc}")
            else:
                path_part, s, e = m.groups()
                full = resolve_doc_fullpath(path_part, DOCS_ROOT)
                if not os.path.exists(full):
                    errors.append(f"{prefix}: refs[{i}].doc file not found: {full}")
                elif s:
                    with open(full, encoding="utf-8") as df:
                        n = sum(1 for _ in df)
                    s_i, e_i = int(s), int(e) if e else int(s)
                    if not (1 <= s_i <= e_i <= n):
                        errors.append(f"{prefix}: refs[{i}].doc line range out of bounds ({n} lines): {doc}")

    # 4. Validate linked questions exist
    for qid in lab.get("questionIds", []):
        if qid not in q_map:
            errors.append(f"{prefix}: questionIds references missing question '{qid}'")

    return errors


def _normalize_ws(text: str) -> str:
    """Collapse internal whitespace runs to single spaces for guideQuote comparison."""
    return re.sub(r"\s+", " ", text).strip()


def _where_resolves(lab: dict, path: str) -> bool:
    """Verify a coverage.where path resolves to an existing field/index in lab."""
    if path == "demo.prompt":
        return bool(lab.get("demo", {}).get("prompt"))
    if m := _MECH_WHERE_RE.match(path):
        idx = int(m.group(1))
        return 0 <= idx < len(lab.get("mechanism", {}).get("en", []))
    if m := _EXAMPLE_WHERE_RE.match(path):
        idx = int(m.group(1))
        return 0 <= idx < len(lab.get("demo", {}).get("examples", []))
    if m := _EXTRA_PROMPT_WHERE_RE.match(path):
        idx = int(m.group(1))
        return 0 <= idx < len(lab.get("demo", {}).get("extraPrompts", []))
    return False


def check_svg_duplicate_attrs(svg: str) -> list[str]:
    """Detect duplicate attribute names within any opening XML/SVG tag."""
    errors = []
    reported: set[tuple[str, str]] = set()
    for tag_match in _OPEN_TAG_RE.finditer(svg or ""):
        tag = tag_match.group(1)
        seen: set[str] = set()
        for attr in _ATTR_NAME_RE.findall(tag_match.group(0)):
            if attr in seen and (tag, attr) not in reported:
                errors.append(f"duplicate attribute '{attr}' in <{tag}>")
                reported.add((tag, attr))
            seen.add(attr)
    return errors


def _validate_code_block(prefix: str, loc: str, block: dict) -> list[str]:
    """Validate syntax tag and parseability of a demo prompt/extraPrompt block."""
    errors = []
    syntax = block.get("syntax")
    if syntax not in ALLOWED_SYNTAXES:
        errors.append(f"{prefix}: {loc} missing or invalid syntax '{syntax}'")
        return errors

    code = block.get("code", "")
    if syntax == "python":
        try:
            ast.parse(code)
        except SyntaxError as exc:
            errors.append(f"{prefix}: {loc} invalid python syntax: {exc}")
    elif syntax == "json":
        try:
            json.loads(code)
        except json.JSONDecodeError as exc:
            errors.append(f"{prefix}: {loc} invalid json syntax: {exc}")
    return errors


def validate_strict(cert: str, lab: dict, scope: TaskScope, ref_entry: RefMapEntry) -> list[str]:
    """Run strict CCAR-F exam-coverage, reference provenance, syntax, and SVG checks."""
    errors = []
    slug = lab.get("slug", "<missing>")
    prefix = f"{cert}/{slug}"

    # 1. Exact guideQuote match (whitespace-normalized)
    expected_gq = expected_guide_quote(scope)
    actual_gq = lab.get("guideQuote") or ""
    if _normalize_ws(actual_gq) != _normalize_ws(expected_gq):
        errors.append(f"{prefix}: guideQuote does not match exam scope {scope.task}")

    # 2. Coverage of all K1..Kn and S1..Sm bullets with valid where paths
    expected_ids = [f"K{i}" for i in range(1, len(scope.knowledge) + 1)] + [
        f"S{i}" for i in range(1, len(scope.skills) + 1)
    ]
    expected_set = set(expected_ids)
    covered_ids: set[str] = set()
    coverage = lab.get("coverage")
    if coverage is None:
        coverage = []
    elif not isinstance(coverage, list):
        errors.append(f"{prefix}: coverage must be a list")
        coverage = []

    for idx, entry in enumerate(coverage):
        if not isinstance(entry, dict):
            errors.append(f"{prefix}: coverage[{idx}] must be an object")
            continue
        cid = entry.get("id")
        if cid not in expected_set:
            errors.append(f"{prefix}: coverage contains unknown id '{cid}'")
        else:
            covered_ids.add(cid)
        where_list = entry.get("where")
        if not isinstance(where_list, list) or not where_list:
            errors.append(f"{prefix}: coverage '{cid}' must have a non-empty 'where' list")
        else:
            for path in where_list:
                if not isinstance(path, str) or not _where_resolves(lab, path):
                    errors.append(f"{prefix}: coverage '{cid}' has unresolvable where path '{path}'")

    for eid in expected_ids:
        if eid not in covered_ids:
            errors.append(f"{prefix}: coverage missing required bullet '{eid}'")

    # 3. Refs provenance against docs frontmatter source_url and DOCS_REFERENCE_MAP
    refs = lab.get("refs")
    if not isinstance(refs, list) or len(refs) < 1:
        errors.append(f"{prefix}: refs must have at least 1 entry")
    else:
        matched_ref_map = False
        for idx, ref in enumerate(refs):
            doc = ref.get("doc", "") if isinstance(ref, dict) else ""
            if not doc:
                continue
            path_part = normalize_doc_relpath(doc)
            if path_part in ref_entry.files:
                matched_ref_map = True
            full_path = os.path.join(DOCS_ROOT, path_part)
            if not os.path.exists(full_path):
                errors.append(f"{prefix}: refs[{idx}].doc file missing for source_url check: {full_path}")
            else:
                src_url = read_source_url(full_path)
                if ref.get("u") != src_url:
                    errors.append(
                        f"{prefix}: refs[{idx}].u '{ref.get('u')}' does not match doc source_url '{src_url}'"
                    )
        if not matched_ref_map:
            errors.append(
                f"{prefix}: refs must include at least one doc from DOCS_REFERENCE_MAP ({ref_entry.files})"
            )

    # 4. Syntax tag and parser checks for demo.prompt and demo.extraPrompts[i]
    demo = lab.get("demo", {})
    prompt = demo.get("prompt")
    if prompt is not None:
        errors.extend(_validate_code_block(prefix, "demo.prompt", prompt))
    for idx, extra in enumerate(demo.get("extraPrompts", [])):
        errors.extend(_validate_code_block(prefix, f"demo.extraPrompts[{idx}]", extra))

    # 5. SVG duplicate attribute check
    for msg in check_svg_duplicate_attrs(lab.get("diagram", "")):
        errors.append(f"{prefix}: diagram {msg}")

    # 6. Inline code in mechanism (at least 3 steps, EN/VI parity, valid syntax)
    mech = lab.get("mechanism", {})
    en_steps = mech.get("en", [])
    vi_steps = mech.get("vi", [])
    inline_count = sum(1 for st in en_steps if isinstance(st, dict) and st.get("code"))
    if inline_count < 3:
        errors.append(f"{prefix}: mechanism inline code required on at least 3 steps (found {inline_count})")
    for idx, en_st in enumerate(en_steps):
        if not isinstance(en_st, dict):
            continue
        has_en = bool(en_st.get("code"))
        if has_en:
            errors.extend(_validate_code_block(prefix, f"mechanism.en[{idx}]", en_st))
        if idx < len(vi_steps) and isinstance(vi_steps[idx], dict):
            vi_st = vi_steps[idx]
            has_vi = bool(vi_st.get("code"))
            if has_en != has_vi or (has_en and en_st.get("syntax") != vi_st.get("syntax")):
                errors.append(f"{prefix}: mechanism.vi[{idx}] inline code/syntax must match mechanism.en[{idx}]")
            if has_vi:
                errors.extend(_validate_code_block(prefix, f"mechanism.vi[{idx}]", vi_st))

    # 7. Official docFigures provenance & schema
    doc_figs = demo.get("docFigures")
    if doc_figs is not None:
        if not isinstance(doc_figs, list):
            errors.append(f"{prefix}: demo.docFigures must be a list")
        else:
            for idx, fg in enumerate(doc_figs):
                if not isinstance(fg, dict):
                    errors.append(f"{prefix}: demo.docFigures[{idx}] must be an object")
                    continue
                src = fg.get("src", "")
                if not isinstance(src, str) or not (src.startswith("https://") or src.startswith("assets/img/docs/")):
                    errors.append(f"{prefix}: demo.docFigures[{idx}].src must be https:// or assets/img/docs/")
                if not isinstance(fg.get("alt"), str) or not fg.get("alt", "").strip():
                    errors.append(f"{prefix}: demo.docFigures[{idx}].alt must be a non-empty string")
                cap = fg.get("caption")
                if not isinstance(cap, dict) or not cap.get("en") or not cap.get("vi"):
                    errors.append(f"{prefix}: demo.docFigures[{idx}].caption must have en and vi")
                fdoc = fg.get("doc", "")
                m = re.match(r"^([^#]+)#L(\d+)(?:-L(\d+))?$", fdoc) if isinstance(fdoc, str) else None
                if not m:
                    errors.append(f"{prefix}: demo.docFigures[{idx}].doc must include #L<line>: {fdoc}")
                    continue
                path_part, s, e = m.groups()
                full = resolve_doc_fullpath(path_part, DOCS_ROOT)
                if not os.path.exists(full):
                    errors.append(f"{prefix}: demo.docFigures[{idx}].doc file not found: {full}")
                    continue
                with open(full, encoding="utf-8") as df:
                    lines = df.read().splitlines()
                s_i, e_i = int(s), int(e) if e else int(s)
                if not (1 <= s_i <= e_i <= len(lines)):
                    errors.append(f"{prefix}: demo.docFigures[{idx}].doc line out of bounds ({len(lines)} lines): {fdoc}")
                    continue
                chunk = "\n".join(lines[s_i - 1:e_i])
                if src and src not in chunk:
                    errors.append(f"{prefix}: demo.docFigures[{idx}].src not found at {fdoc}")

    # 8. Bilingual examScope (Knowledge & Skills bullets matching CSV + non-empty VI)
    es = lab.get("examScope")
    if not isinstance(es, dict):
        errors.append(f"{prefix}: examScope must be an object with knowledge and skills")
    else:
        for sec_name, expected_en in (("knowledge", scope.knowledge), ("skills", scope.skills)):
            sec = es.get(sec_name)
            if not isinstance(sec, dict):
                errors.append(f"{prefix}: examScope.{sec_name} must be an object")
                continue
            en_list = sec.get("en")
            vi_list = sec.get("vi")
            if en_list != expected_en:
                errors.append(f"{prefix}: examScope.{sec_name}.en does not match exam scope {scope.task}")
            if not isinstance(vi_list, list) or len(vi_list) != len(expected_en):
                errors.append(
                    f"{prefix}: examScope.{sec_name}.vi count must match en ({len(expected_en)})"
                )
            else:
                for idx, item in enumerate(vi_list):
                    if not isinstance(item, str) or not item.strip():
                        errors.append(f"{prefix}: examScope.{sec_name}.vi[{idx}] must be a non-empty string")
                    elif re.search(r"(?<![/*])\*\*[^/*\s]", item):
                        errors.append(f"{prefix}: Forbidden '**' markdown bold in examScope.{sec_name}.vi[{idx}]")

    return errors


def main():
    args = sys.argv[1:]
    strict = "--strict" in args
    targets = [a for a in args if a != "--strict"]  # optional: e.g. ccarf/agentic-loop-lifecycle
    manifest_path = os.path.join(DATA_DIR, "manifest.json")
    if not os.path.exists(manifest_path):
        print("Missing data/manifest.json")
        sys.exit(1)

    with open(manifest_path, encoding="utf-8") as f:
        manifest = json.load(f)

    scopes = load_exam_scope(DEFAULT_CSV) if strict else {}
    refmap = load_ref_map(DEFAULT_REF_MAP) if strict else {}

    all_errors = []
    checked_labs = 0
    for cert in manifest["certs"]:
        q_path = os.path.join(DATA_DIR, cert, "questions.json")
        with open(q_path, encoding="utf-8") as f:
            questions = json.load(f)
        q_map = {q["id"]: q for q in questions}

        for q in questions:
            qid = q.get("id", "<missing>")
            n_opts = len(q.get("opts", []))
            if not (n_opts == len(q.get("opts_vi", [])) == len(q.get("why", [])) == len(q.get("why_en", []))):
                all_errors.append(f"{cert}/{qid}: opts/opts_vi/why/why_en length mismatch")
            if not q.get("ans"):
                all_errors.append(f"{cert}/{qid}: missing ans")

        labs_dir = os.path.join(DATA_DIR, cert, "labs")
        for fname in sorted(os.listdir(labs_dir)):
            if not fname.endswith(".json"):
                continue
            slug = fname[:-5]
            if targets and f"{cert}/{slug}" not in targets and cert not in targets:
                continue
            with open(os.path.join(labs_dir, fname), encoding="utf-8") as f:
                lab = json.load(f)
            all_errors.extend(validate_lab_and_questions(cert, lab, q_map))
            if strict and cert == "ccarf":
                task_id = lab.get("task", "")
                scope = scopes.get(task_id)
                ref_entry = refmap.get(slug)
                if scope is None:
                    all_errors.append(f"{cert}/{slug}: task '{task_id}' not found in exam scope CSV")
                elif ref_entry is None:
                    all_errors.append(f"{cert}/{slug}: slug '{slug}' not found in DOCS_REFERENCE_MAP.md")
                else:
                    all_errors.extend(validate_strict(cert, lab, scope, ref_entry))
            checked_labs += 1

    if all_errors:
        print(f"VALIDATION FAILED ({len(all_errors)} errors):")
        for e in all_errors:
            print("  -", e)
        sys.exit(1)

    print(f"VALIDATED OK: {checked_labs} labs checked, 0 errors")


if __name__ == "__main__":
    main()

