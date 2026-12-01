#!/usr/bin/env python3
"""Parse CCAR-F exam scope CSV, docs reference map, and doc source URLs."""

import csv
from dataclasses import dataclass
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_CSV = os.path.join(ROOT, "docs", "CCA-F Question banks - CCARF instruction.csv")
DEFAULT_DOCS_ROOT = os.environ.get(
    "CLAUDE_DOCS_ROOT",
    "/Users/anhtus/Documents/Development/Documentary/vuanhtu1993.github.io/sources/documentations",
)
_LINK_RE = re.compile(r"\]\(([^)]+)\)")
_DOC_DOMAINS = ("code.claude.com/", "platform.claude.com/", "claude.com/")


def normalize_doc_relpath(doc: str) -> str:
    """Normalize a doc reference (strip docs/ prefix and #L fragment, insert docs/en/)."""
    rel = doc.split("#", 1)[0].strip()
    if rel.startswith("docs/"):
        rel = rel[len("docs/"):]
    for domain in _DOC_DOMAINS:
        if rel.startswith(domain) and not rel.startswith(domain + "docs/en/"):
            return domain + "docs/en/" + rel[len(domain):]
    return rel


def resolve_doc_fullpath(doc: str, docs_root: str = DEFAULT_DOCS_ROOT) -> str:
    """Resolve a doc path (old or new format) to its file under docs_root."""
    return os.path.join(docs_root, normalize_doc_relpath(doc))


@dataclass
class TaskScope:
    task: str
    title: str
    knowledge: list[str]
    skills: list[str]


@dataclass
class RefMapEntry:
    task: str
    slug: str
    coverage: str
    files: list[str]


def _parse_bullets(cell: str) -> list[str]:
    bullets = []
    for raw_line in cell.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        if line.startswith("- "):
            line = line[2:].strip()
        bullets.append(line)
    return bullets


def load_exam_scope(csv_path: str) -> dict[str, TaskScope]:
    scopes: dict[str, TaskScope] = {}
    with open(csv_path, encoding="utf-8", newline="") as f:
        reader = csv.reader(f)
        for row in reader:
            if len(row) < 5:
                continue
            task_cell = row[2].strip()
            if not task_cell:
                continue
            parts = task_cell.split(None, 1)
            task = parts[0]
            title = parts[1].strip() if len(parts) > 1 else ""
            knowledge = _parse_bullets(row[3])
            skills = _parse_bullets(row[4])
            scopes[task] = TaskScope(
                task=task,
                title=title,
                knowledge=knowledge,
                skills=skills,
            )
    return scopes


def expected_guide_quote(scope: TaskScope) -> str:
    return " ".join(k.rstrip(".") + "." for k in scope.knowledge)


def load_ref_map(map_path: str) -> dict[str, RefMapEntry]:
    entries: dict[str, RefMapEntry] = {}
    with open(map_path, encoding="utf-8") as f:
        for line in f:
            if not line.startswith("| **"):
                continue
            cells = [c.strip() for c in line.split("|")]
            if len(cells) < 5:
                continue
            task = cells[1].strip("* ")
            slug = cells[2].strip("` ")
            coverage = "docs100" if "Docs 100%" in cells[3] else "pattern"
            files: list[str] = []
            seen: set[str] = set()
            for target in _LINK_RE.findall(cells[4]):
                rel_path = normalize_doc_relpath(target)
                if rel_path and rel_path not in seen:
                    seen.add(rel_path)
                    files.append(rel_path)
            entries[slug] = RefMapEntry(
                task=task,
                slug=slug,
                coverage=coverage,
                files=files,
            )
    return entries


def read_source_url(doc_path: str) -> str | None:
    with open(doc_path, encoding="utf-8") as f:
        for idx, line in enumerate(f):
            if idx >= 15:
                break
            if line.startswith("source_url:"):
                val = line.split(":", 1)[1].strip()
                if len(val) >= 2 and val[0] == val[-1] and val[0] in ('"', "'"):
                    val = val[1:-1]
                return val
    return None


def main() -> None:
    if len(sys.argv) < 2:
        print("Usage: exam_scope.py <task>", file=sys.stderr)
        sys.exit(1)

    task_id = sys.argv[1]
    scopes = load_exam_scope(DEFAULT_CSV)
    scope = scopes.get(task_id)
    if scope is None:
        print(f"Task '{task_id}' not found in {DEFAULT_CSV}", file=sys.stderr)
        sys.exit(1)

    print(f"guideQuote: {expected_guide_quote(scope)}")
    for idx, item in enumerate(scope.knowledge, 1):
        print(f"K{idx}: {item}")
    for idx, item in enumerate(scope.skills, 1):
        print(f"S{idx}: {item}")


if __name__ == "__main__":
    main()

