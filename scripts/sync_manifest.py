#!/usr/bin/env python3
"""Regenerate data/manifest.json from data/<cert>/labs/*.json preserving lab order."""

import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT, "data")
MANIFEST_PATH = os.path.join(DATA_DIR, "manifest.json")


def make_stub(lab):
    stub = {
        "cert": lab["cert"],
        "domain": lab["domain"],
        "domainLabel": lab.get("domainLabel"),
        "task": lab.get("task"),
        "slug": lab["slug"],
        "status": lab.get("status"),
        "title": lab.get("title"),
        "questionIds": lab.get("questionIds", []),
    }
    if lab.get("handson"):
        stub["handson"] = lab["handson"]
    return stub


def main():
    with open(MANIFEST_PATH, encoding="utf-8") as f:
        manifest = json.load(f)

    existing_order = [(l["cert"], l["slug"]) for l in manifest.get("labs", [])]
    seen = set()
    new_labs = []

    for cert, slug in existing_order:
        p = os.path.join(DATA_DIR, cert, "labs", f"{slug}.json")
        if os.path.exists(p):
            with open(p, encoding="utf-8") as f:
                new_labs.append(make_stub(json.load(f)))
            seen.add((cert, slug))

    # Append any newly added labs not yet in manifest
    for cert in manifest.get("certs", {}):
        labs_dir = os.path.join(DATA_DIR, cert, "labs")
        if not os.path.isdir(labs_dir):
            continue
        for fname in sorted(os.listdir(labs_dir)):
            if not fname.endswith(".json"):
                continue
            slug = fname[:-5]
            if (cert, slug) not in seen:
                with open(os.path.join(labs_dir, fname), encoding="utf-8") as f:
                    new_labs.append(make_stub(json.load(f)))
                seen.add((cert, slug))

    manifest["labs"] = new_labs
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False)

    print(f"Synced manifest.json ({len(new_labs)} labs)")


if __name__ == "__main__":
    main()

