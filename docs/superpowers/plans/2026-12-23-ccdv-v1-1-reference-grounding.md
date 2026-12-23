# CCDV-F v1.1 Blueprint Sync & Reference Grounding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `batched-subagent-dev` (fresh implementer per task, risk/milestone-gated batch reviews, 1 final whole-branch review). Every step uses checkbox (`- [ ]`) syntax for tracking.

**Goal:** Synchronize the CCDV-F certification content in `data/` with **Exam Guide Version 1.1 (effective December 7, 2026)** and ground all 29 CCDV-F labs (24 primary v1.1 skills + 5 preserved supplementary v1.0 labs) with verified `refs` pointing to the local Anthropic documentation mirror.

**Architecture:** Task 0 updates `data/practice.json` (`bp.ccdv`), `data/manifest.json` (`certs.ccdv.domains`), creates `docs/CCDV_REVIEW_LOG.md`, and creates `docs/CCDV_DOCS_REFERENCE_MAP.md` mapped 100% to local Anthropic docs (`platform.claude.com/` and `code.claude.com/`). Tasks 1–8 upgrade existing labs, add 4 new primary v1.1 labs + 4–5 scenario-based questions each (`ccdv-151`+), and verify every `refs[].doc` line range and `rich()` formatting rule via `scripts/validate_content.py`.

**Tech Stack:** Python 3 (`/opt/homebrew/bin/python3`), JSON lab/question files, SVG diagrams with `dgvi` VI translations, `scripts/validate_content.py`, `scripts/sync_manifest.py`, `unittest`.

**Spec:** Official Exam Guide PDF at `/Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/docs/private/Exam Guide CCDV-F v1.1.pdf` (gitignored, 15 pages, Version 1.1 · Effective December 7, 2026).

## Global Constraints

- **Never commit `docs/private/`** — keep `docs/private/` in `.gitignore`.
- **100% Anthropic local docs for `refs`:** Every `refs` entry must use `{ "t": { "en": "...", "vi": "..." }, "u": "https://...", "doc": "docs/<path>.md#Lx-Ly" }` where `u` matches `source_url` in the doc's frontmatter under `/Users/anhtus/Documents/Development/Documentary/vuanhtu1993.github.io/sources/documentations` and `#Lx-Ly` is within line bounds. Do NOT use external non-Anthropic URLs.
- **Python binary:** Always invoke `/opt/homebrew/bin/python3` (default `python3` hits macOS `xcode-select` sandbox error). Accessing `sources/documentations` requires `BypassSandbox: true`.
- **Backward compatibility:** Preserve the 5 retired/merged v1.0 lab files (`requirements-functional-infra`, `systems-life-cycle`, `software-engineering-foundations`, `realtime-vs-batch-mechanics`, `hook-safety-controls`) as supplementary labs (`2.5`, `2.6`, `2.7`, `5.4`, `7.4` with clear supplementary note) so zero existing `questionIds` or user progress break.
- **4 new primary v1.1 labs:** `integration-resilience` (2.4), `claude-code-customization` (3.2), `evaluation-design` (4.1), `grounding-and-source-citation` (6.4) — each with valid SVG + `dgvi` parity + verified `refs` + 4–5 new scenario-based questions in `data/ccdv/questions.json` starting at `ccdv-151`.
- **UI & Validator rules:** Zero `**bold**` outside backticks in `rich()` fields (`lead`, `mechanism.*.h/p`, `demo.caption`, `demo.examples`); `mechanism.en` and `mechanism.vi` equal length; every `questionIds` entry exists in `data/ccdv/questions.json`; `scripts/validate_content.py` passes with `0 errors`.
- **Copyright footer:** Every new markdown doc (`docs/superpowers/plans/...`, `docs/CCDV_DOCS_REFERENCE_MAP.md`, `docs/CCDV_REVIEW_LOG.md`) ends with `Made by Anh Tu - Share to be share`.

## Review Focus

1. `refs[].u` matches exact `source_url` frontmatter in the local doc file and `#Lx-Ly` actually supports the claim in the lab.
2. Zero external non-Anthropic URLs in `refs`.
3. Outdated v1.0 weights (`2.6%`, `3.1%`, `33.1%`, etc.) and "smallest domain" claims removed from all primary labs.
4. All 4 new labs have complete EN/VI parity, valid SVG with matching `dgvi.t` labels, and scenario-based questions matching v1.1 exam style.
5. `docs/private/` stays untracked/ignored in git.
6. No regression in existing `questionIds`, `manifest.json`, or `unittest` suite.

## Standard Lab Checklist (C1–C7)

- [ ] **C1:** Align `weight`, `task`, `objective`, and `guideQuote` verbatim to Exam Guide v1.1.
- [ ] **C2:** Read exact `#Lx-Ly` ranges from `docs/CCDV_DOCS_REFERENCE_MAP.md` (with `BypassSandbox: true` when reading from `sources/documentations`).
- [ ] **C3:** Update `lead`, `mechanism.en`, `demo.examples`, and `demo.prompt.code` to fix drift/outdated weights and ground API/CLI/SDK calls in docs.
- [ ] **C4:** Populate `refs` with verified `{ t: { en, vi }, u, doc }`.
- [ ] **C5:** Sync `vi` 1–1 with `en` (keep English tech terms, zero `**bold**`); check linked `questionIds` in `data/ccdv/questions.json` for contradictions.
- [ ] **C6:** Run `/opt/homebrew/bin/python3 scripts/validate_content.py ccdv/<slug>` → `0 errors`.
- [ ] **C7:** Append review entry to `docs/CCDV_REVIEW_LOG.md`.

---

### Task 0: Blueprint v1.1 Sync & `CCDV_DOCS_REFERENCE_MAP.md`
**Review Gate:** yes

**Files:**
- Modify: `data/practice.json` (`bp.ccdv`)
- Modify: `data/manifest.json` (`certs.ccdv.domains`)
- Create: `docs/CCDV_REVIEW_LOG.md`
- Create: `docs/CCDV_DOCS_REFERENCE_MAP.md`

- [ ] Update `data/practice.json` (`bp.ccdv`): `guideVersion: "1.1 · effective December 7, 2026"`, `items: 70`, updated `itemFormat` / `scoring` noting 60 scored + 10 unscored, `DOMAINS` (8 domains with v1.1 weights: `17, 20, 8, 10, 12, 15, 8, 10`), and `OBJECTIVES` (24 official v1.1 skills with verbatim descriptions from the PDF).
- [ ] Update `data/manifest.json` (`certs.ccdv.domains`) to match v1.1 weights and rename Domain 8 `en` to `"Tools and MCP"`.
- [ ] Create `docs/CCDV_REVIEW_LOG.md` with baseline validation output and full v1.0 ↔ v1.1 diff table.
- [ ] Explore `/Users/anhtus/Documents/Development/Documentary/vuanhtu1993.github.io/sources/documentations` (`platform.claude.com/` and `code.claude.com/`) and create `docs/CCDV_DOCS_REFERENCE_MAP.md` mapping all 24 v1.1 skills + 5 supplementary labs to verified file paths, `#Lx-Ly` line ranges, and coverage tags (`[Docs 100%]`, `[Docs Nền + Pattern Đề]`, `[Kiến thức nền SWE — không gán nguồn ngoài]`).
- [ ] Run `/opt/homebrew/bin/python3 scripts/sync_manifest.py` and `/opt/homebrew/bin/python3 scripts/validate_content.py ccdv`.
- [ ] End `docs/CCDV_REVIEW_LOG.md` and `docs/CCDV_DOCS_REFERENCE_MAP.md` with `Made by Anh Tu - Share to be share`.

---

### Task 1: Domain 1 — Agents and Workflows (17%)
**Files:**
- Modify: `data/ccdv/labs/workflow-vs-agent.json` (`1.1` Architecture and Runtime Selection)
- Modify: `data/ccdv/labs/agent-construction-methods.json` (`1.2` Agent SDK Construction and Hooks)
- Modify: `data/ccdv/labs/agent-patterns-frameworks.json` (`1.3` Agent Pattern Diagnosis)
- Modify: `docs/CCDV_REVIEW_LOG.md`

- [ ] Apply C1–C7 to all 3 Domain 1 labs (`weight: "17%"`, verbatim v1.1 `guideQuote`, verified `refs`, VI parity, `questions.json` check).
- [ ] Run `/opt/homebrew/bin/python3 scripts/sync_manifest.py` and `/opt/homebrew/bin/python3 scripts/validate_content.py ccdv`.

---

### Task 2: Domain 2 — Applications and Integration (20%)
**Files:**
- Modify: `data/ccdv/labs/messages-api-tool-use.json` (`2.1` Messages API Mechanics)
- Modify: `data/ccdv/labs/claude-application-design.json` (`2.2` Application Boundary and Surface Behavior)
- Modify: `data/ccdv/labs/configuration-management.json` (`2.3` Configuration and SDLC Integration)
- Create: `data/ccdv/labs/integration-resilience.json` (`2.4` Integration Resilience — NEW)
- Modify: `data/ccdv/labs/requirements-functional-infra.json` (`2.5` supplementary)
- Modify: `data/ccdv/labs/systems-life-cycle.json` (`2.6` supplementary)
- Modify: `data/ccdv/labs/software-engineering-foundations.json` (`2.7` supplementary)
- Modify: `data/ccdv/questions.json` (add 4–5 scenario questions for `integration-resilience`, IDs `ccdv-151`–`ccdv-155`)
- Modify: `docs/CCDV_REVIEW_LOG.md`

- [ ] Apply C1–C7 to all 7 Domain 2 labs (clear supplementary notes on `2.5`–`2.7`; new `integration-resilience.json` covers streaming events/`message_stop`/`message_delta`, API error classes & retry/backoff, and Files API multi-format ingestion, with SVG + `dgvi` + verified `refs` + 4–5 questions).
- [ ] Run `/opt/homebrew/bin/python3 scripts/sync_manifest.py` and `/opt/homebrew/bin/python3 scripts/validate_content.py ccdv`.

---

### Task 3: Domain 3 — Claude Code (8%)
**Review Gate:** yes

**Files:**
- Modify: `data/ccdv/labs/claude-code-operation.json` (`3.1` Claude Code Operation)
- Create: `data/ccdv/labs/claude-code-customization.json` (`3.2` Claude Code Customization and Extension — NEW)
- Modify: `data/ccdv/questions.json` (add 4–5 scenario questions for `claude-code-customization`, IDs `ccdv-156`–`ccdv-160`)
- Modify: `docs/CCDV_REVIEW_LOG.md`

- [ ] Apply C1–C7 to `claude-code-operation.json` (remove outdated `"3.1%"` and "smallest domain" wording; align CLI/desktop/IDE/web/mobile surfaces, `CLAUDE.md` hierarchy, `settings.json`, permission modes, headless/streaming modes, built-in commands).
- [ ] Create `claude-code-customization.json` covering Skills, plugins, Rules files, hooks, subagents, slash commands, packaging/distribution, with SVG + `dgvi` + verified `refs` + 4–5 questions.
- [ ] Run `/opt/homebrew/bin/python3 scripts/sync_manifest.py` and `/opt/homebrew/bin/python3 scripts/validate_content.py ccdv`.

---

### Task 4: Domain 4 — Eval, Testing, and Debugging (10%)
**Files:**
- Create: `data/ccdv/labs/evaluation-design.json` (`4.1` Evaluation Design — NEW)
- Modify: `data/ccdv/labs/debugging-error-handling.json` (`4.2` Failure-Mode Diagnosis)
- Modify: `data/ccdv/questions.json` (add 4–5 scenario questions for `evaluation-design`, IDs `ccdv-161`–`ccdv-165`)
- Modify: `docs/CCDV_REVIEW_LOG.md`

- [ ] Create `evaluation-design.json` covering LLM-as-judge calibration against human-labeled data, golden sets, regression tests, behavioral checks, defensible metrics, with SVG + `dgvi` + verified `refs` + 4–5 questions.
- [ ] Upgrade `debugging-error-handling.json` to `4.2` Failure-Mode Diagnosis (remove outdated `"2.6%"` and "smallest domain" wording; cover hallucination, refusal, under-acting, context loss, format drift, inconsistent output, layer isolation, recovery).
- [ ] Run `/opt/homebrew/bin/python3 scripts/sync_manifest.py` and `/opt/homebrew/bin/python3 scripts/validate_content.py ccdv`.

---

### Task 5: Domain 5 — Model Selection and Optimization (12%)
**Files:**
- Modify: `data/ccdv/labs/next-token-generation-basics.json` (`5.1` Generation Mechanics and Model Options)
- Modify: `data/ccdv/labs/model-tier-tradeoffs.json` (`5.2` Model Tier Selection and Release Planning)
- Modify: `data/ccdv/labs/prompt-caching-and-token-budget.json` (`5.3` Cost Diagnosis and Optimization)
- Modify: `data/ccdv/labs/realtime-vs-batch-mechanics.json` (`5.4` supplementary)
- Modify: `docs/CCDV_REVIEW_LOG.md`

- [ ] Apply C1–C7 to all 4 Domain 5 labs (`5.3` explicitly covers single, layered, and rolling prompt-cache breakpoints & checkpoint placement, batch processing, and token budgets).
- [ ] Run `/opt/homebrew/bin/python3 scripts/sync_manifest.py` and `/opt/homebrew/bin/python3 scripts/validate_content.py ccdv`.

---

### Task 6: Domain 6 — Prompt and Context Engineering (15%)
**Review Gate:** yes

**Files:**
- Modify: `data/ccdv/labs/context-window-management.json` (`6.1` Context Management for Long-Running Sessions)
- Modify: `data/ccdv/labs/prompt-structure-and-constraints.json` (`6.2` Prompt Revision)
- Modify: `data/ccdv/labs/structured-output-and-validation.json` (`6.3` Structured Output and Defensive Parsing)
- Create: `data/ccdv/labs/grounding-and-source-citation.json` (`6.4` Grounding and Source Citation — NEW)
- Modify: `data/ccdv/questions.json` (add 4–5 scenario questions for `grounding-and-source-citation`, IDs `ccdv-166`–`ccdv-170`)
- Modify: `docs/CCDV_REVIEW_LOG.md`

- [ ] Apply C1–C7 to `6.1`–`6.3`.
- [ ] Create `grounding-and-source-citation.json` covering grounding answers in supplied docs, citations, `'not found'` handling, full-context vs retrieval trade-offs (corpus size, cost, freshness), with SVG + `dgvi` + verified `refs` + 4–5 questions.
- [ ] Run `/opt/homebrew/bin/python3 scripts/sync_manifest.py` and `/opt/homebrew/bin/python3 scripts/validate_content.py ccdv`.

---

### Task 7: Domain 7 — Security and Safety (8%)
**Files:**
- Modify: `data/ccdv/labs/untrusted-input-defense.json` (`7.1` Prompt Injection and Jailbreak Defense)
- Modify: `data/ccdv/labs/guardrail-layering.json` (`7.2` Deterministic Guardrails and Least Privilege)
- Modify: `data/ccdv/labs/secrets-and-key-management.json` (`7.3` API Key and Credential Handling)
- Modify: `data/ccdv/labs/hook-safety-controls.json` (`7.4` supplementary)
- Modify: `docs/CCDV_REVIEW_LOG.md`

- [ ] Apply C1–C7 to all 4 Domain 7 labs (`7.3` covers server-side proxying, workspace-scoped keys vs admin keys, environment separation, rotation, access monitoring).
- [ ] Run `/opt/homebrew/bin/python3 scripts/sync_manifest.py` and `/opt/homebrew/bin/python3 scripts/validate_content.py ccdv`.

---

### Task 8: Domain 8 — Tools and MCP (10%) & Final Wiring
**Files:**
- Modify: `data/ccdv/labs/tool-schema-and-errors.json` (`8.1` Tool Design and Response Shaping)
- Modify: `data/ccdv/labs/mcp.json` (`8.2` MCP Server Development and Integration)
- Modify: `data/ccdv/labs/tool-skill-mcp-tradeoffs.json` (`8.3` Capability Mechanism Selection)
- Modify: `assets/js/review.js` (`REVIEW_MAP.LAB` and `REVIEW_MAP.ROWS.ccdv`)
- Modify: `index.html` (update CCDV-F question count display if changed)
- Modify: `docs/CCDV_REVIEW_LOG.md`

- [ ] Apply C1–C7 to all 3 Domain 8 labs (`8.1` covers function schema, descriptions, response shaping, error handling, execution side, approval patterns; `8.2` covers resources/tools/prompts, stdio/HTTP transport, auth; `8.3` covers built-in tools vs custom tools vs Skills vs MCP servers).
- [ ] Update `assets/js/review.js` (`REVIEW_MAP.LAB` and `REVIEW_MAP.ROWS.ccdv`) with the 4 new labs and v1.1 skill names.
- [ ] Update CCDV-F question count in `index.html` to match `len(data/ccdv/questions.json)`.
- [ ] Run full verification suite:
  - `/opt/homebrew/bin/python3 scripts/sync_manifest.py`
  - `/opt/homebrew/bin/python3 scripts/validate_content.py` (with `BypassSandbox: true` to verify all `refs[].doc` line bounds)
  - `/opt/homebrew/bin/python3 -m unittest discover -s tests`
  - `git status` confirming zero files under `docs/private/` are tracked/staged.

---
Made by Anh Tu - Share to be share
