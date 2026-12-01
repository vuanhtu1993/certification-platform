#!/usr/bin/env python3
"""Export the runtime files for a static certification-review-platform deployment."""

from __future__ import annotations

import argparse
import os
import re
import shutil
from pathlib import Path

EXCLUDED_TOP_LEVEL = {
    "docs",
    "_orig",
    "scripts",
    "tests",
    "README.md",
    ".DS_Store",
    "__pycache__",
    ".git",
    ".github",
    ".gitignore",
}

IGNORE_PATTERNS = shutil.ignore_patterns(".DS_Store", "__pycache__", "*.pyc")
CACHE_TAG_DECLARATION = re.compile(r"^(const CACHE_TAG = 'luyende-cf-local-v[0-9]+)';$", re.MULTILINE)


def _stamp_pages_service_worker(source_dir: str, revision: str) -> str:
    if not re.fullmatch(r"[0-9a-fA-F]{7,64}", revision):
        raise ValueError("Pages revision must be a Git commit SHA.")

    worker = (Path(source_dir) / "sw.js").read_text(encoding="utf-8")
    stamped_worker, stamps = CACHE_TAG_DECLARATION.subn(rf"\g<1>-{revision.lower()}';", worker)
    if stamps != 1:
        raise ValueError("Expected exactly one service worker cache tag declaration in sw.js.")
    return stamped_worker


def export_site(
    source_dir: str,
    target_dir: str,
    clean: bool = True,
    force: bool = False,
    write_nojekyll: bool = False,
    pages_revision: str | None = None,
) -> dict:
    """Copy runtime files, using a commit-specific cache when exporting for Pages."""
    src = os.path.abspath(source_dir)
    dst = os.path.abspath(target_dir)

    if clean and not force and os.path.basename(dst) != "certification":
        raise ValueError(
            f"Refusing to clean '{dst}' because directory name is not 'certification'. "
            "Pass force=True / --force to override."
        )

    excluded = EXCLUDED_TOP_LEVEL
    stamped_worker = None
    if pages_revision is not None:
        stamped_worker = _stamp_pages_service_worker(src, pages_revision)
        excluded = excluded | {"move-in.html"}

    if clean and os.path.exists(dst):
        shutil.rmtree(dst)
    os.makedirs(dst, exist_ok=True)

    for entry in os.listdir(src):
        if entry in excluded:
            continue
        s_path = os.path.join(src, entry)
        d_path = os.path.join(dst, entry)
        if entry == "sw.js" and stamped_worker is not None:
            Path(d_path).write_text(stamped_worker, encoding="utf-8")
        elif os.path.isdir(s_path):
            shutil.copytree(s_path, d_path, ignore=IGNORE_PATTERNS, dirs_exist_ok=True)
        else:
            shutil.copy2(s_path, d_path)

    if write_nojekyll:
        with open(os.path.join(dst, ".nojekyll"), "w", encoding="utf-8"):
            pass

    file_count = 0
    total_bytes = 0
    for root, _, files in os.walk(dst):
        for fn in files:
            file_count += 1
            total_bytes += os.path.getsize(os.path.join(root, fn))

    return {"files": file_count, "bytes": total_bytes, "target": dst}


def main():
    parser = argparse.ArgumentParser(description="Export certification-review-platform runtime bundle.")
    parser.add_argument("--target", required=True, help="Destination directory (e.g. /path/to/site/certification)")
    parser.add_argument("--no-clean", action="store_true", help="Do not delete existing files in target before copying")
    parser.add_argument("--force", action="store_true", help="Allow cleaning a target not named 'certification'")
    parser.add_argument("--nojekyll", action="store_true", help="Create .nojekyll in target directory")
    parser.add_argument("--pages-revision", metavar="SHA", help="Export for GitHub Pages with a commit-specific cache tag")
    args = parser.parse_args()

    src_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    stats = export_site(
        src_root,
        args.target,
        clean=not args.no_clean,
        force=args.force,
        write_nojekyll=args.nojekyll,
        pages_revision=args.pages_revision,
    )
    mb = stats["bytes"] / (1024 * 1024)
    print(f"EXPORTED OK: {stats['files']} files ({mb:.2f} MB) -> {stats['target']}")


if __name__ == "__main__":
    main()

