# CCAR-F Content Review Log

## Baseline (2026-11-27)

- **Command:** `/opt/homebrew/bin/python3 scripts/validate_content.py ccarf --strict`
- **Total errors:** `339` across `30/30` CCAR-F labs (`exit code 1`)
- **Non-strict baseline (`validate_content.py`):** `10` errors (`Forbidden '**' markdown bold` in `builtin-tool-selection` and `path-specific-rules`)

### Error Breakdown by Rule Category

| Category | Count | Notes |
| --- | ---: | --- |
| `coverage` missing bullets (`K1..Kn`, `S1..Sm`) | 240 | None of the 30 labs have `coverage` metadata yet |
| `demo.prompt` / `demo.extraPrompts[i]` missing `syntax` | 31 | 30 `demo.prompt` + 1 `demo.extraPrompts[0]` (`agentic-loop-lifecycle`) |
| `refs` missing (`< 1` entry) | 29 | Only `agentic-loop-lifecycle` already has verified `refs` |
| `guideQuote` mismatch vs exam scope CSV | 28 | Only `hooks-tool-interception` and `task-decomposition-strategies` match verbatim |
| Forbidden `**` markdown bold (non-strict) | 10 | `builtin-tool-selection` (2), `path-specific-rules` (8) |
| SVG duplicate attribute (`check_svg_duplicate_attrs`) | 1 | `workflow-enforcement-handoff`: `duplicate attribute 'aria-label' in <svg>` |
| **Total** | **339** | |

### Per-Lab Error Counts

| Lab Slug | Errors |
| --- | ---: |
| `agentic-architecture` | 11 |
| `agentic-loop-lifecycle` | 9 |
| `batch-processing-strategy` | 11 |
| `builtin-tool-selection` | 14 |
| `case-facts-context` | 13 |
| `cicd-integration` | 12 |
| `claude-md-hierarchy` | 11 |
| `codebase-exploration-context` | 12 |
| `confidence-calibration-review` | 11 |
| `error-propagation-recovery` | 11 |
| `escalation-ambiguity` | 12 |
| `explicit-criteria-precision` | 9 |
| `few-shot-consistency` | 12 |
| `hooks-tool-interception` | 8 |
| `iterative-refinement` | 12 |
| `mcp-error-responses` | 11 |
| `mcp-server-scoping` | 12 |
| `multi-instance-review` | 9 |
| `path-specific-rules` | 17 |
| `plan-mode-vs-direct` | 11 |
| `prompt-structured-output` | 13 |
| `provenance-multi-source-synthesis` | 12 |
| `scoped-tool-choice` | 12 |
| `session-state-resumption` | 11 |
| `slash-commands-skills` | 12 |
| `subagent-spawning-context` | 11 |
| `task-decomposition-strategies` | 8 |
| `tool-design-mcp` | 11 |
| `validation-retry-feedback` | 11 |
| `workflow-enforcement-handoff` | 10 |

---

## Task 1.4 — `workflow-enforcement-handoff` (Pilot)

- **Coverage tag:** `[Docs 100%]` (`docs/DOCS_REFERENCE_MAP.md#L44`)
- **Doc ranges read:**
  - `docs/code.claude.com/best-practices.md#L1-L15`, `#L29-L52`, `#L167-L185`
  - `docs/code.claude.com/hooks.md#L1-L15`, `#L88-L230`, `#L345-L459`, `#L880-L960`, `#L1160-L1174`
  - `docs/platform.claude.com/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L1-L15`, `#L256-L269`

### Grounding Plan

| Bullet ID | Where taught | Grounding doc lines / exam pattern |
| :--- | :--- | :--- |
| `K1` | `mechanism.0`, `demo.examples.0`, `demo.examples.1` | `docs/code.claude.com/best-practices.md#L29-L52` (non-deterministic prompt/`CLAUDE.md`/skill vs deterministic hook/deny rule/managed setting) & `#L167-L185` (zero-exception rules via `command`/`http` hooks vs `prompt`/`agent` hooks) |
| `K2` | `mechanism.1`, `demo.examples.0` | `docs/code.claude.com/best-practices.md#L33, L51, L169` ("no guarantee", "almost every time" insufficient for zero-exception rules); `docs/platform.claude.com/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L256-L269` (L266: prompt block guides Claude and enforces nothing); CSV `K2` |
| `K3` | `mechanism.4`, `demo.examples.2`, `demo.examples.3`, `demo.extraPrompts.2` | Exam pattern grounded in CSV `K3` (`guideQuote`: structured handoff protocols for mid-process escalation including customer details, root cause analysis, and recommended actions) |
| `S1` | `mechanism.2`, `demo.examples.1`, `demo.prompt`, `demo.extraPrompts.0`, `demo.extraPrompts.1` | `docs/code.claude.com/hooks.md#L88-L230` (`.claude/settings.json` 3-level nesting, `matcher`, `type: "command"`, `command`, `onFailure: "block"`), `#L345-L459` (common `stdin` input, async `transcript_path` caveat, exit code `2` + `stderr` blocking, exit `0`, `onFailure: "block"`), `#L880-L960` (`PreToolUse`: `tool_name`, `tool_input`, `tool_use_id`), `#L1160-L1174` (`PostToolUse`: `tool_input`, `tool_response`); `docs/code.claude.com/best-practices.md#L180-L184` |
| `S2` | `mechanism.3`, `demo.examples.2`, `demo.examples.3` | Exam pattern grounded in CSV `S2` (explicitly labeled as an exam orchestration pattern, not a built-in hook primitive): decompose multi-concern requests, investigate in parallel using shared context, synthesize one unified resolution |
| `S3` | `mechanism.4`, `demo.examples.2`, `demo.examples.3`, `demo.extraPrompts.2` | Exam pattern grounded in CSV `S3` (exact handoff fields: `customer_id`, `root_cause`, `refund_amount`, `recommended_action` when human agents lack conversation transcript access) |

### Review Notes & Linked Questions Check (R7–R8 + Fix Round 1)

- **Upgrades applied to `data/ccarf/labs/workflow-enforcement-handoff.json` & `docs/DOCS_REFERENCE_MAP.md#L44`:**
  - Updated `guideQuote` to verbatim 3-sentence string from `scripts/exam_scope.py 1.4` (added missing `Structured handoff protocols...`).
  - Rewrote `lead`, `mechanism.en`/`vi` (5 crisp steps, 59–63 words per EN `p`), `demo.caption`, and `demo.examples` (4 alternating bad/good cases: `marker-gate`, `hook-gate`, `raw-handoff`, `structured-handoff`). Explicitly labeled `S2` (multi-concern parallel decomposition) and `K3`/`S3` (structured handoff) as exam patterns rather than built-in hook primitives.
  - Replaced invented pseudo-code (`allow(process_refund)`, `find_tool_result(...)`) with runnable Claude Code hook examples: `hooks/gate_refund.py` (`PreToolUse`, `syntax: "python"`, exits `2` + `stderr` when unverified), `.claude/settings.json` (`syntax: "json"`, with `onFailure: "block"`), `hooks/record_verified_customer.py` (`PostToolUse` on `get_customer`, `syntax: "python"`, uses only `tool_name`, `tool_input`, and `tool_response` — storing `verified[str(cid)] = True`), and structured handoff JSON (`syntax: "json"` with `customer_id`, `root_cause`, `refund_amount`, `recommended_action`).
  - Fixed duplicate `aria-label` in `<svg>` `diagram`; verified 13/13 `<text>` ↔ `dgvi.t` alignment; populated `coverage` (`K1..K3`, `S1..S3`, including `demo.examples.2` on `S2` and `demo.extraPrompts.2` on `K3`) and 7 `refs` (adding `hooks.md#L88-L230`, `#L345-L459`, `#L1160-L1174`, matched in `docs/DOCS_REFERENCE_MAP.md#L44`).
- **Linked questions check (`data/ccarf/questions.json`):**
  - `cca1-001` (`ans: [0]`, programmatic prerequisite before `lookup_order`/`process_refund` vs prompt/few-shot/routing classifier): aligned, no contradiction.
  - `cca2-007` (`ans: [1]`, structured handoff summary vs raw transcript/confidence/apology): aligned, no contradiction.
  - `cca2-008` (`ans: [3]`, gating on recorded `get_customer` tool-call result vs `VERIFIED:` model-written text marker): aligned, no contradiction.
  - Result: `questions.json` unchanged.
- **Validation (post-restore full suite):**
  - `scripts/validate_content.py ccarf/workflow-enforcement-handoff --strict` → `VALIDATED OK: 1 labs checked, 0 errors`.
  - `scripts/sync_manifest.py` → `Synced manifest.json (160 labs)`.
  - `scripts/validate_content.py` → `VALIDATED OK: 160 labs checked, 0 errors`.
  - `python3 -m unittest discover -s tests` → `Ran 26 tests ... OK`.

---

## Task 1.1 — `agentic-loop-lifecycle`

- **Coverage tag:** `[Docs 100%]` (`docs/DOCS_REFERENCE_MAP.md#L41`)
- **Mode:** Minimal strict-compliance update (existing `lead`, `mechanism`, `demo.caption`, `demo.examples`, `demo.prompt.code`, `demo.extraPrompts[0].code`, `diagram`, and `refs` were already grounded and left untouched).

### Minimal Updates Applied (`data/ccarf/labs/agentic-loop-lifecycle.json`)

- **`guideQuote`:** Updated to the verbatim string from `scripts/exam_scope.py 1.1` (restored `(Claude reasons about which tool to call next based on context)`).
- **`demo.prompt.syntax` & `demo.extraPrompts[0].syntax`:** Added `"syntax": "python"` to both code blocks (`ast.parse` valid).
- **`coverage`:** Added explicit `K1..K3` and `S1..S3` mappings:
  - `K1` → `mechanism.0`, `mechanism.3`, `demo.prompt`
  - `K2` → `mechanism.1`, `demo.examples.0`, `demo.prompt`
  - `K3` → `mechanism.2`, `demo.examples.1`
  - `S1` → `mechanism.0`, `mechanism.3`, `demo.examples.3`, `demo.prompt`
  - `S2` → `mechanism.1`, `demo.examples.0`, `demo.prompt`
  - `S3` → `mechanism.4`, `demo.examples.2`, `demo.examples.3`, `demo.extraPrompts.0`

### Linked Questions Check (`data/ccarf/questions.json`)

- `cca2-001` (`type: "mc"`, `ans: [3]`, root cause when tool results are logged externally instead of appended as `tool_result` blocks): aligned with `K2`/`S2`, `mechanism.1`, and `demo.examples.0`.
- `cca2-002` (`type: "mr"`, `ans: [0, 3]`, replacing `"research complete"` text parsing and 5-iteration cap with `stop_reason` control and `max_iterations` runaway guardrail): aligned with `K1`, `S1`, `S3`, `mechanism.3`–`4`, and `demo.examples.3`.
- `cca2-061` (`type: "mc"`, `ans: [1]`, model-driven loop inspecting accumulated context vs hard-coded `lookup_order -> check_shipping_status -> calculate_refund` pipeline): aligned with `K3`, `mechanism.2`, and `demo.examples.1`.
- `cca2-062` (`type: "mc"`, `ans: [2]`, fixing assistant-text early exit via `stop_reason` and 400 error by appending `assistant` `response.content` before `user` `tool_result` blocks): aligned with `K2`, `S1`–`S3`, `mechanism.1`, `mechanism.4`, `demo.examples.2`, and `demo.prompt`.
- Result: `questions.json` unchanged (all 4 questions aligned, no contradiction).

### Validation

- `scripts/validate_content.py ccarf/agentic-loop-lifecycle --strict` → `VALIDATED OK: 1 labs checked, 0 errors`
- `scripts/sync_manifest.py` → `Synced manifest.json (160 labs)`
- `scripts/validate_content.py` → `VALIDATED OK: 160 labs checked, 0 errors`
- `python3 -m unittest discover -s tests` → `Ran 29 tests ... OK`

---

## Task 1.2 — `agentic-architecture`

- **Coverage tag:** `[Docs 100%]` (`docs/DOCS_REFERENCE_MAP.md#L42`)
- **Doc ranges read:**
  - `docs/code.claude.com/sub-agents.md#L1-L15`, `#L75-L115`, `#L120-L165`, `#L268-L276`, `#L414-L440`, `#L501-L518`, `#L519-L609`
  - `docs/platform.claude.com/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L1-L15`, `#L283-L294`
  - `docs/code.claude.com/agent-sdk/python.md#L1-L15`, `#L33-L52`, `#L317-L370`, `#L455-L505`, `#L646-L663`, `#L692-L718`, `#L1065-L1085`

### Grounding Plan

| Bullet ID | Where taught | Grounding doc lines / exam pattern |
| :--- | :--- | :--- |
| `K1` | `mechanism.0`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0` | `docs/code.claude.com/sub-agents.md#L268-L276` (`Agent(agent_type)` allowlist for hub, omitting `Agent` from subagents), `#L519-L535`, `#L583-L586` (hub-mediated routing); `docs/code.claude.com/agent-sdk/python.md#L317-L370`, `#L456-L475`; CSV `K1` |
| `K2` | `mechanism.1`, `demo.examples.2`, `demo.prompt`, `demo.extraPrompts.0` | `docs/code.claude.com/sub-agents.md#L558-L574` (fresh isolated context window: no parent history, invoked skills, or read files; `omitClaudeMd: true` at `#L155`, `#L569`), `docs/code.claude.com/agent-sdk/python.md#L1067-L1083` (`Agent` tool & `Task` alias) |
| `K3` | `mechanism.2`, `demo.examples.0`, `demo.examples.1`, `demo.prompt` | `docs/code.claude.com/sub-agents.md#L501-L518`, `#L519-L535`; `docs/platform.claude.com/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L283-L294` (native orchestration + watching for subagent overuse vs. direct tool calls); CSV `K3` |
| `K4` | `mechanism.3`, `demo.examples.2`, `demo.prompt`, `demo.extraPrompts.0` | Exam pattern grounded in CSV `K4` (`guideQuote`: risks of overly narrow coordinator task decomposition leading to incomplete coverage of broad research topics) and aligned with `cca1-016` |
| `S1` | `mechanism.2`, `demo.examples.0`, `demo.examples.1`, `demo.prompt`, `demo.extraPrompts.0` | `docs/platform.claude.com/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L283-L294` (explicit guidance on when subagents are/aren't warranted); `docs/code.claude.com/sub-agents.md#L519-L535`; CSV `S1` |
| `S2` | `mechanism.1`, `demo.examples.1`, `demo.prompt`, `demo.extraPrompts.0` | `docs/code.claude.com/sub-agents.md#L507-L514` (independent parallel areas without duplicate overlap), `#L558-L574` (explicit task prompt per isolated subagent); CSV `S2` |
| `S3` | `mechanism.4`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0` | `docs/code.claude.com/sub-agents.md#L515-L518` (chaining results via coordinator), `#L575-L586` (resuming subagents via `SendMessage` with retained history); CSV `S3` |
| `S4` | `mechanism.0`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0` | `docs/code.claude.com/sub-agents.md#L268-L276`, `#L567` (sibling roster only when `SendMessage` is enabled — omitting `Agent` & `SendMessage` enforces hub-only routing); `docs/code.claude.com/agent-sdk/python.md#L692-L718` (`ResultMessage` error/terminal fields); CSV `S4` |

### Review Notes & Linked Questions Check (R7–R8)

- **Upgrades applied to `data/ccarf/labs/agentic-architecture.json`:**
  - Updated `guideQuote` to verbatim 4-sentence string from `scripts/exam_scope.py 1.2` (fixed `--` to `—` and restored missing 4th sentence on `Risks of overly narrow task decomposition...`).
  - Rewrote `lead`, `mechanism.en`/`vi` (5 steps, 57–61 words per EN `p`), `demo.caption`, and `demo.examples` (4 alternating bad/good cases: `fixed-pipeline`, `dynamic-scoped`, `narrow-split`, `refinement-loop`) covering all `K1..K4` and `S1..S4` bullets including `K4` (overly narrow decomposition), `S2` (scope partitioning), `S3` (iterative synthesis refinement loop), `S4` (hub-mediated routing for observability/error handling), `Agent`/`Task` alias, and prompting anti-overuse guidance.
  - Replaced invented YAML pseudo-code in `demo.prompt` with runnable Python Agent SDK coordinator code (`syntax: "python"`, using `query`, `ClaudeAgentOptions`, `AgentDefinition`, and `ResultMessage` error checks) and added `demo.extraPrompts[0]` (`syntax: "markdown"`) showing `.claude/agents/research-coordinator.md` (`Agent(...)` allowlist) and `.claude/agents/web-search.md` (`disallowedTools: Agent, SendMessage`, `omitClaudeMd: true`).
  - Populated `coverage` (`K1..K4`, `S1..S4`) and 10 `refs` entries verified against doc frontmatter `source_url` and line bounds; verified 12/12 SVG `<text>` ↔ `dgvi.t` alignment.
- **Linked questions check (`data/ccarf/questions.json`):**
  - `cca1-016` (`mc`, `ans: [1]`, `"impact of AI on creative industries"` visual-arts-only decomposition omitting music/writing/film): aligned with `K4`, `mechanism.3`, and `demo.examples.2`.
  - `cca2-003` (`mc`, `ans: [1]`, full 4-stage pipeline wasting 20K tokens on web search for local PDF summary vs. dynamic subagent selection): aligned with `K3`, `S1`, `mechanism.2`, `demo.examples.0`–`1`.
  - `cca2-004` (`mc`, `ans: [0]`, `"regulatory outlook for stablecoins"` coverage gap appearing after synthesis requiring targeted re-delegation + re-synthesis loop): aligned with `S3`, `mechanism.4`, and `demo.examples.3`.
  - Result: `questions.json` unchanged (all 3 questions aligned, no contradiction).
- **Validation:**
  - `/opt/homebrew/bin/python3 scripts/validate_content.py ccarf/agentic-architecture --strict` → `VALIDATED OK: 1 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 scripts/sync_manifest.py` → `Synced manifest.json (160 labs)`
  - `/opt/homebrew/bin/python3 scripts/validate_content.py` → `VALIDATED OK: 160 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 -m unittest discover -s tests` → `Ran 29 tests ... OK`

---

## Task 1.3 — `subagent-spawning-context`

- **Coverage tag:** `[Docs 100%]` (`docs/DOCS_REFERENCE_MAP.md#L43`)
- **Doc ranges read:**
  - `docs/code.claude.com/agent-sdk/python.md#L1-L15`, `#L16-L55`, `#L222-L244`, `#L317-L370`, `#L456-L475`, `#L645-L737`, `#L1067-L1083`
  - `docs/code.claude.com/agent-sdk/typescript.md#L1-L15`, `#L2120-L2155`
  - `docs/code.claude.com/sub-agents.md#L1-L15`, `#L507-L535`, `#L536-L609`, `#L610-L655`
  - `docs/code.claude.com/agent-sdk/sessions.md#L1-L15`, `#L24-L94`
  - `docs/platform.claude.com/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L1-L15`, `#L155-L185`

### Grounding Plan

| Bullet ID | Where taught | Grounding doc lines / exam pattern |
| :--- | :--- | :--- |
| `K1` | `mechanism.0`, `demo.examples.0`, `demo.examples.1`, `demo.prompt` | Exam requirement (`allowedTools` includes `"Task"`) + `docs/code.claude.com/agent-sdk/python.md#L323-L324`, `#L1067-L1083` (`Agent` tool, `"Task"` accepted as legacy alias, `SystemMessage.tools` reports `Task` for compatibility) + `docs/code.claude.com/agent-sdk/typescript.md#L2127-L2135` (`LEGACY_TOOL_NAME_ALIASES`: `"Task"` -> `"Agent"`) |
| `K2` | `mechanism.1`, `demo.examples.2`, `demo.examples.3`, `demo.prompt` | `docs/code.claude.com/sub-agents.md#L558-L580` (fresh isolated context window: no parent conversation history, invoked skills, or read files; new instance per invocation with no shared memory unless resumed via `SendMessage`); CSV `K2` |
| `K3` | `mechanism.0`, `demo.examples.1`, `demo.prompt` | `docs/code.claude.com/agent-sdk/python.md#L360`, `#L456-L475` (`AgentDefinition`: required `description` and `prompt`, optional `tools`, `disallowedTools`, `model`, `maxTurns`, `skills`, `memory`, `mcpServers`, `background`, `effort`, `permissionMode`, `initialPrompt`) |
| `K4` | `mechanism.4`, `demo.examples.2`, `demo.examples.3`, `demo.extraPrompts.0` | `docs/code.claude.com/agent-sdk/sessions.md#L24-L32`, `#L73-L80` (`fork` creates independent branch preserving original history); `docs/code.claude.com/agent-sdk/python.md#L222-L244` (`fork_session()`), `#L357-L359` (`fork_session=True`, `resume`, `resume_session_at`); `docs/code.claude.com/sub-agents.md#L610-L646` (fork context + prompt cache reuse) |
| `S1` | `mechanism.1`, `mechanism.3`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.1` | `docs/code.claude.com/sub-agents.md#L515-L518`, `#L558-L563` (chaining results by passing complete context explicitly in delegation message) + CSV `S1` (passing complete search and analysis outputs directly into synthesis prompt) |
| `S2` | `mechanism.3`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.1` | Exam context-passing pattern grounded in CSV `S2` (structured records separating `claim` content from `source_url`, `doc_name`, `page_number` metadata instead of flattened prose to preserve attribution) |
| `S3` | `mechanism.2`, `demo.examples.0`, `demo.examples.1`, `demo.prompt` | `docs/code.claude.com/sub-agents.md#L507-L514`, `#L549` (parallel subagents, `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` default 20); `docs/platform.claude.com/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L158-L168` (parallel tool calls in one turn); CSV `S3` |
| `S4` | `mechanism.2`, `demo.examples.0`, `demo.examples.1`, `demo.prompt` | Exam prompt-design pattern grounded in CSV `S4` paired with `docs/code.claude.com/sub-agents.md#L562-L563` (coordinator prompt defines research goals and quality criteria rather than rigid step-by-step micro-procedures so subagents adapt) |

### Review Notes & Linked Questions Check (R7–R8)

- **Upgrades applied to `data/ccarf/labs/subagent-spawning-context.json`:**
  - Updated `guideQuote` to verbatim 4-sentence string from `scripts/exam_scope.py 1.3` (fixed `--` to `—` and restored missing 3rd and 4th sentences on `AgentDefinition` and fork-based session management).
  - Rewrote `lead`, `mechanism.en`/`vi` (5 steps, 60–69 words per EN `p`, zero `**bold**` outside backticks), `demo.caption`, and `demo.examples` (4 alternating bad/good cases: `missing-task-and-serial`, `parallel-goal-driven`, `isolated-prose-loss`, `structured-and-forked`) covering `K1..K4`, `S1..S4`, and mandatory version drift (`Task` in exam vs `Agent` rename + `"Task"` legacy alias in `LEGACY_TOOL_NAME_ALIASES` and init `SystemMessage.tools`).
  - Replaced pseudo-code in `demo.prompt` with runnable Python Agent SDK coordinator code (`syntax: "python"`, using `AgentDefinition`, `ClaudeAgentOptions(allowed_tools=["Task", "Read"], agents=SUBAGENTS)`, and `ResultMessage` error handling) and added `demo.extraPrompts` with runnable Python `fork_session=True` / `fork_session()` branching (`syntax: "python"`) and structured `{claim, source_url, doc_name, page_number}` JSON payload (`syntax: "json"`).
  - Populated `coverage` (`K1..K4`, `S1..S4`) and 10 verified `refs` entries matching frontmatter `source_url` and line bounds; verified 12/12 SVG `<text>` ↔ `dgvi.t` alignment.
- **Linked questions check (`data/ccarf/questions.json`):**
  - `cca2-005` (`mc`, `ans: [2]`, adding `"Task"` to `allowedTools` when coordinator fails to delegate): aligned with `K1`, `mechanism.0`, `demo.examples.0`–`1`, and `demo.prompt`.
  - `cca2-006` (`mr`, `ans: [1, 4]`, passing complete findings directly into synthesis prompt as structured records separating claim from source URL, document name, and page number): aligned with `K2`, `S1`, `S2`, `mechanism.1`, `mechanism.3`, `demo.examples.2`–`3`, and `demo.extraPrompts.1`.
  - Result: `questions.json` unchanged (all linked questions aligned, no contradiction).
- **Validation:**
  - `/opt/homebrew/bin/python3 scripts/validate_content.py ccarf/subagent-spawning-context --strict` → `VALIDATED OK: 1 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 scripts/sync_manifest.py` → `Synced manifest.json (160 labs)`
  - `/opt/homebrew/bin/python3 scripts/validate_content.py` → `VALIDATED OK: 160 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 -m unittest discover -s tests` → `Ran 29 tests in 0.776s` (`OK`)

---

## Task 1.5 — `hooks-tool-interception`

- **Coverage tag:** `[Docs 100%]` (`docs/DOCS_REFERENCE_MAP.md#L45`)
- **Doc ranges read:**
  - `docs/code.claude.com/hooks.md#L1-L15`, `#L88-L245`, `#L345-L459`, `#L487-L515`, `#L540-L580`, `#L587-L635`, `#L880-L960`, `#L1060-L1105`, `#L1160-L1205`
  - `docs/code.claude.com/agent-sdk/hooks.md#L1-L15`, `#L20-L160`, `#L200-L251`
  - `docs/code.claude.com/agent-sdk/python.md#L1-L15`, `#L16-L65`, `#L305-L375`, `#L690-L720`, `#L892-L970`, `#L1043-L1066`
  - `docs/code.claude.com/best-practices.md#L1-L15`, `#L29-L52`, `#L167-L185`

### Grounding Plan

| Bullet ID | Where taught | Grounding doc lines / exam pattern |
| :--- | :--- | :--- |
| `K1` | `mechanism.3`, `mechanism.4`, `demo.examples.0`, `demo.examples.1`, `demo.prompt` | `docs/code.claude.com/hooks.md#L1160-L1205` (`PostToolUse` fires after tool succeeds with `tool_input`/`tool_response`; `updatedToolOutput` replaces output before Claude sees it, preferring it over MCP-only `updatedMCPToolOutput`; `additionalContext`), `#L540-L580`, `#L587-L635` (plain stdout debug-only on `PostToolUse`; `additionalContext` system reminder); `docs/code.claude.com/agent-sdk/hooks.md#L111` |
| `K2` | `mechanism.1`, `mechanism.2`, `mechanism.4`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.1` | `docs/code.claude.com/hooks.md#L880-L884`, `#L1061-L1073` (`PreToolUse` runs after Claude generates params and before execution; `hookSpecificOutput` with `permissionDecision: "deny"`, `permissionDecisionReason`, `updatedInput`, exit code `2` equivalence); `docs/code.claude.com/agent-sdk/hooks.md#L110`, `#L131-L143`, `#L215-L223`, `#L244` (`permissionDecisionReason` reaches Claude vs `systemMessage` user-only) |
| `K3` | `mechanism.0`, `demo.examples.2`, `demo.examples.3` | `docs/code.claude.com/best-practices.md#L29-L52` (deterministic hooks/deny rules vs probabilistic prompts/`CLAUDE.md`/skills), `#L167-L185` (`command`/`http` hooks vs model-evaluated `prompt`/`agent` hooks; trade-off reserving hooks for zero-exception rules) |
| `S1` | `mechanism.3`, `demo.examples.0`, `demo.examples.1`, `demo.prompt`, `demo.extraPrompts.0` | `docs/code.claude.com/agent-sdk/hooks.md#L86`, `#L111`, `#L158` (`^mcp__` matcher, `HookMatcher`), `docs/code.claude.com/hooks.md#L164-L176`, `#L1169-L1187` (`mcp__<server>__<tool>`, `updatedToolOutput` matching output shape + `updatedMCPToolOutput` note + `additionalContext`); `docs/code.claude.com/agent-sdk/python.md#L892-L952` (`PostToolUseHookInput`) |
| `S2` | `mechanism.1`, `mechanism.2`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0`, `demo.extraPrompts.1` | `docs/code.claude.com/hooks.md#L88-L230` (`.claude/settings.json`, `onFailure: "block"`), `#L345-L459` (stdin JSON, exit code 2 + `stderr`), `#L1061-L1073`; `docs/code.claude.com/agent-sdk/hooks.md#L71-L115`, `#L135-L143`; `docs/code.claude.com/agent-sdk/python.md#L317-L360`, `#L892-L952` (`PreToolUseHookInput`, `HookMatcher`, `ClaudeAgentOptions`); aligned with `cca2-011` (`$500` policy reason + `escalate_to_human` redirect) |
| `S3` | `mechanism.0`, `mechanism.4`, `demo.examples.2`, `demo.examples.3` | `docs/code.claude.com/best-practices.md#L29-L52`, `#L167-L185`; `docs/code.claude.com/hooks.md#L430`, `#L445`, `#L487-L515`, `#L884`, `#L1181` (`PostToolUse` exit 2 / `decision: "block"` cannot stop already-executed actions; SDK `PreToolUse` callback timeout blocks vs shell command fail-open without `onFailure: "block"`); `docs/code.claude.com/agent-sdk/hooks.md#L201-L211` |

### Review Notes & Linked Questions Check (R7–R8)

- **Differentiation vs. Task 1.4 (`workflow-enforcement-handoff`):**
  - 1.4 teaches workflow ordering / prerequisite gates (`get_customer` before `process_refund`) and structured handoff protocols.
  - 1.5 teaches `PostToolUse` data normalization across heterogeneous MCP tools (`updatedToolOutput`, older `updatedMCPToolOutput`, `additionalContext`) and `PreToolUse` policy threshold interception (`amount > $500` via `permissionDecision: "deny"`, actionable `permissionDecisionReason` redirecting to `escalate_to_human`, and `updatedInput` sanitization), plus deterministic vs. probabilistic trade-offs.
- **Upgrades applied to `data/ccarf/labs/hooks-tool-interception.json`:**
  - Kept `guideQuote` verbatim against `scripts/exam_scope.py 1.5`.
  - Upgraded `lead`, `mechanism.en`/`vi` (5 steps, 64–66 words per EN `p`, zero `**bold**` outside backticks), `demo.caption`, and `demo.examples` (4 alternating bad/good cases: `raw-mcp`, `posttool-normalize`, `opaque-block`, `policy-redirect`).
  - Replaced invented pseudo-code (`call.args`, `allow(call)`, `normalize_dates_and_status`) in `demo.prompt` with runnable Python Agent SDK code (`syntax: "python"`, `ClaudeAgentOptions`, `HookMatcher`, `enforce_refund_threshold` returning `PreToolUse` `permissionDecision: "deny"` + `permissionDecisionReason`, and `normalize_mcp_output` returning `PostToolUse` `updatedToolOutput` + `additionalContext` while documenting `updatedMCPToolOutput`), and added `demo.extraPrompts` for `.claude/settings.json` (`syntax: "json"`, `onFailure: "block"`) and `hooks/enforce_refund_policy.py` (`syntax: "python"`, stdin JSON + exit `2` + JSON stdout `deny`/`updatedInput`).
  - Updated SVG labels (`intercept:` -> `PreToolUse:`, `blocked: reason +` -> `deny: reason +`) and `dgvi.t` (13/13 alignment preserved); populated `coverage` (`K1..K3`, `S1..S3`) and 14 verified `refs` entries matching doc frontmatter `source_url` and read line bounds.
- **Linked questions check (`data/ccarf/questions.json`):**
  - `cca2-009` (`mc`, `ans: [2]`, blocking `process_refund` > `$500` before backend execution and directing to `escalate_to_human` vs prompt/tool description/`PostToolUse` reversal): aligned, no contradiction.
  - `cca2-010` (`mr`, `ans: [0, 3]`, sorting `$500` refund cap and uniform MCP date formatting into hooks vs tone/ambiguity/jargon in system prompt): aligned, no contradiction.
  - `cca2-011` (`mc`, `ans: [1]`, replacing opaque `"ERROR: blocked"` with structured policy reason naming `$500` rule, policy vs outage, and `escalate_to_human` redirect): aligned, no contradiction.
  - Result: `questions.json` unchanged.

---

## Task 1.6 — `task-decomposition-strategies`

- **Coverage tag:** `[Docs Nền + Pattern Đề]` (`docs/DOCS_REFERENCE_MAP.md#L46`)
- **Doc ranges read:**
  - `docs/platform.claude.com/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L1-L15`, `#L180-L198`, `#L295-L300`
  - `docs/code.claude.com/workflows.md#L1-L90`, `#L158-L215`
  - `docs/code.claude.com/common-workflows.md#L1-L15`, `#L70-L115` (`#L74-L87` cited)
  - `docs/platform.claude.com/api/messages/create.md#L1-L41` (`#L7-L24` cited)
  - `docs/platform.claude.com/build-with-claude/working-with-messages.md#L1-L45` (`#L22-L26` cited)
  - `docs/platform.claude.com/agents-and-tools/tool-use/how-tool-use-works.md#L1-L60` (`#L39-L54` cited)
  - `docs/platform.claude.com/about-claude/models/model-ids-and-versions.md#L1-L30` (`#L15-L21` cited)
  - `docs/code.claude.com/agent-sdk/python.md#L1-L60`, `#L317-L370`, `#L692-L720` (`#L33-L47`, `#L317-L360`, `#L692-L708` cited)

### Grounding Plan

| Bullet ID | Where taught | Grounding doc lines / exam pattern |
| :--- | :--- | :--- |
| `K1` | `mechanism.0`, `mechanism.4`, `demo.examples.0`, `demo.examples.1`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0` | `docs/platform.claude.com/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L295-L300` (explicit prompt chaining vs internal adaptive reasoning when needing intermediate output inspection or fixed pipeline structure), `#L180-L198` (`thinking: {type: "adaptive"}`); `docs/code.claude.com/workflows.md#L11-L23` (who holds the plan: deterministic script vs turn-by-turn Claude orchestration); CSV `K1` |
| `K2` | `mechanism.1`, `mechanism.2`, `demo.examples.1`, `demo.prompt` | `docs/platform.claude.com/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L295-L300` (sequential API calls with inspectable intermediate outputs); `docs/code.claude.com/workflows.md#L162-L176` (review per file then aggregate summary); Exam pattern (`S2`: per-file local passes + cross-file integration pass) grounded in CSV `K2` |
| `K3` | `mechanism.3`, `mechanism.4`, `demo.examples.2`, `demo.examples.3`, `demo.extraPrompts.0` | `docs/platform.claude.com/agents-and-tools/tool-use/how-tool-use-works.md#L39-L54` (model-driven loop inspecting tool outputs across turns until `end_turn`); `docs/code.claude.com/agent-sdk/python.md#L33-L47` (`query()`); Exam pattern grounded in CSV `K3` (`guideQuote`: adaptive investigation plans generating subtasks from intermediate discoveries) |
| `S1` | `mechanism.0`, `mechanism.1`, `mechanism.4`, `demo.examples.0`, `demo.examples.1`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0` | `docs/platform.claude.com/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L295-L300`; `docs/code.claude.com/workflows.md#L11-L23`; CSV `S1` (prompt chaining for predictable multi-aspect reviews vs dynamic decomposition for open-ended investigation tasks) |
| `S2` | `mechanism.2`, `demo.examples.0`, `demo.examples.1`, `demo.prompt` | Exam pattern grounded in CSV `S2` (explicitly labeled as an exam orchestration pattern, not a built-in API feature): splitting large code reviews into per-file local analysis passes to counter attention dilution ("lost in the middle") plus a separate cross-file integration pass examining call sites, shared types, and data flow; `docs/code.claude.com/workflows.md#L174-L176` |
| `S3` | `mechanism.3`, `demo.examples.2`, `demo.examples.3`, `demo.extraPrompts.0` | Exam pattern grounded in CSV `S3` (explicitly labeled as an exam adaptive-planning pattern) paired with `docs/code.claude.com/common-workflows.md#L74-L87` (inspecting existing test files/conventions and code paths for edge cases): decomposing `"add comprehensive tests to a legacy codebase"` by mapping structure first, identifying high-impact areas, and maintaining a prioritized plan that adapts as dependencies surface |

### Review Notes & Linked Questions Check (R7–R8)

- **Upgrades applied to `data/ccarf/labs/task-decomposition-strategies.json`:**
  - Kept `guideQuote` verbatim against `scripts/exam_scope.py 1.6`.
  - Upgraded `lead` and `mechanism.en`/`vi` (5 crisp steps, 57–66 words per EN `p`, zero `**bold**` outside backticks): grounded prompt chaining (`claude-prompting-best-practices.md#L295-L300`, `workflows.md#L1-L90`) vs. adaptive decomposition (`thinking: {type: "adaptive"}`, `how-tool-use-works.md#L39-L54`, `agent-sdk/python.md#L33-L47`), explicitly addressed attention dilution (`"lost in the middle"`), and clearly labeled `S2` (per-file local passes + cross-file integration pass) and `S3` (legacy codebase adaptive test planning) as **exam patterns** (`[Docs Nền + Pattern Đề]`).
  - Upgraded `demo.caption` and `demo.examples` from 2 misaligned items (where index `0` was positive) to 4 alternating bad/good cases (`single-pass`, `prompt-chain`, `static-plan`, `adaptive-plan`) matching `.wf`/`.ag` badge styling.
  - Replaced pseudo-code in `demo.prompt` with runnable Python Messages API prompt chaining (`syntax: "python"`, `Anthropic().messages.create(model="claude-sonnet-4-6", ...)` with `stop_reason` checks for predictable multi-aspect passes + `S2` per-file/cross-file passes) and added `demo.extraPrompts[0]` (`syntax: "python"`, Agent SDK `query()` + `ClaudeAgentOptions` + `ResultMessage` error checks for `S3` adaptive legacy test planning).
  - Updated 2 left-branch SVG `<text>` nodes (`Per-file / aspect`, `cross-file seams`) and matching `dgvi.t` entries (17/17 alignment preserved); populated `coverage` (`K1..K3`, `S1..S3`) and 12 verified `refs` entries matching doc frontmatter `source_url` and read line bounds.
- **Linked questions check (`data/ccarf/questions.json`):**
  - `cca1-048` (`mc`, `ans: [0]`, 14-file stock-tracking PR attention dilution fixed by per-file passes + separate cross-file integration pass): aligned, no contradiction.
  - `cca2-012` (`mc`, `ans: [3]`, 4 known mandatory PR aspects handled via fixed prompt chain vs. dynamic choice/consensus/JSON-field single pass): aligned, no contradiction.
  - `cca2-013` (`mc`, `ans: [0]`, cross-file signature mismatch missed by per-file passes fixed by dedicated integration pass on seams): aligned, no contradiction.
  - `cca2-014` (`mc`, `ans: [2]`, signal for adaptive investigation plan when subtasks depend on prior step findings rather than duration/file count/multiple calls): aligned, no contradiction.
  - Result: `questions.json` unchanged.
- **Validation:**
  - `/opt/homebrew/bin/python3 scripts/validate_content.py ccarf/task-decomposition-strategies --strict` → `VALIDATED OK: 1 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 scripts/sync_manifest.py` → `Synced manifest.json (160 labs)`
  - `/opt/homebrew/bin/python3 scripts/validate_content.py` → `VALIDATED OK: 160 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 -m unittest discover -s tests` → `Ran 29 tests in 0.707s` (`OK`)
- **Fix Round 1:** Added `tools=["Read", "Grep", "Glob"]` alongside `allowed_tools=["Read", "Grep", "Glob"]` in `demo.extraPrompts[0].code` so the available toolset is restricted to read-only discovery tools per `agent-sdk/python.md#L323-L324` (not just auto-approved); re-validated `--strict`, full `validate_content.py`, and `unittest` (`29 tests ... OK`).

---

## Task 1.7 — `session-state-resumption`

- **Coverage tag:** `[Docs 100%]` (`docs/DOCS_REFERENCE_MAP.md#L47`)
- **Doc ranges read:**
  - `docs/code.claude.com/sessions.md#L1-L15`, `#L9-L45`, `#L122-L176`
  - `docs/code.claude.com/agent-sdk/sessions.md#L1-L15`, `#L16-L23`, `#L24-L80`, `#L81-L94`
  - `docs/code.claude.com/agent-sdk/python.md#L1-L15`, `#L33-L60`, `#L222-L244`, `#L317-L370`, `#L692-L718`
  - `docs/code.claude.com/agent-sdk/typescript.md#L1-L15`, `#L270-L315`
  - `docs/code.claude.com/best-practices.md#L1-L15`, `#L280-L310`

### Grounding Plan

| Bullet ID | Where taught | Grounding doc lines / exam pattern |
| :--- | :--- | :--- |
| `K1` | `mechanism.0`, `demo.examples.1`, `demo.prompt`, `demo.extraPrompts.0` | `docs/code.claude.com/sessions.md#L9-L45`, `#L122-L138` (`claude -n <name>`, `/rename <name>`, `claude --resume <name>`, `/resume <name>`, non-resumable default display name `my-app-3f`); `docs/code.claude.com/agent-sdk/sessions.md#L24-L30`, `#L53-L69` (`ResultMessage.session_id`, `resume`); `docs/code.claude.com/agent-sdk/python.md#L330`; `docs/code.claude.com/agent-sdk/typescript.md#L311`; CSV `K1` |
| `K2` | `mechanism.1`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0` | Version drift grounded in `docs/code.claude.com/sessions.md#L158-L175` (`--fork-session` + `--resume`, `/branch` copying transcript with new session ID while keeping original intact, interleaving warning when resuming without forking), `docs/code.claude.com/agent-sdk/sessions.md#L31`, `#L73-L79`, `docs/code.claude.com/agent-sdk/python.md#L222-L244` (`fork_session()`), `#L357` (`fork_session=True`), `docs/code.claude.com/agent-sdk/typescript.md#L287` (`forkSession: true`); CSV `K2` |
| `K3` | `mechanism.2`, `demo.examples.0`, `demo.examples.1`, `demo.prompt`, `demo.extraPrompts.0` | `docs/code.claude.com/sessions.md#L26`, `#L38-L41` (passing a follow-up prompt on `claude --resume <session> "..."`; resumed session loads saved transcript history rather than disk diffs), `docs/code.claude.com/agent-sdk/sessions.md#L7`, `#L63` + CSV `K3` (`guideQuote`: informing the agent about changes to previously analyzed files when resuming after code modifications) |
| `K4` | `mechanism.3`, `demo.examples.0`, `demo.examples.1`, `demo.extraPrompts.0`, `demo.extraPrompts.1` | `docs/code.claude.com/agent-sdk/sessions.md#L87` (capturing analysis output, decisions, and file diffs into a fresh session's prompt rather than shipping transcripts), `docs/code.claude.com/best-practices.md#L287`, `#L297` (`/clear` + fresh prompt incorporating what was learned when prior context went stale), `docs/code.claude.com/agent-sdk/python.md#L35` (`query()` fresh by default); CSV `K4` |
| `S1` | `mechanism.0`, `mechanism.4`, `demo.examples.1`, `demo.prompt` | `docs/code.claude.com/sessions.md#L17`, `#L124-L138` (`claude -n`, `/rename`, `claude --resume <name>` across work sessions), `docs/code.claude.com/best-practices.md#L299`; CSV `S1` |
| `S2` | `mechanism.1`, `mechanism.4`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0` | `docs/code.claude.com/sessions.md#L160-L175`, `docs/code.claude.com/agent-sdk/sessions.md#L73-L79`, `docs/code.claude.com/agent-sdk/python.md#L222-L244`, `#L357` (`fork_session=True` / `fork_session()`); CSV `S2` (parallel exploration branches comparing two testing or refactoring strategies from a shared baseline) |
| `S3` | `mechanism.3`, `mechanism.4`, `demo.examples.0`, `demo.examples.1`, `demo.prompt`, `demo.extraPrompts.0`, `demo.extraPrompts.1` | `docs/code.claude.com/agent-sdk/sessions.md#L17-L22`, `#L87`, `docs/code.claude.com/best-practices.md#L287`, `#L297`; CSV `S3` (choosing between resumption when prior context is mostly valid vs. fresh session with structured summary when prior tool results are stale) |
| `S4` | `mechanism.2`, `mechanism.4`, `demo.examples.0`, `demo.examples.1`, `demo.prompt`, `demo.extraPrompts.0` | `docs/code.claude.com/sessions.md#L26`; CSV `S4` (informing a resumed session about specific file changes for targeted re-analysis rather than full re-exploration) |

### Review Notes & Linked Questions Check (R7–R8)

- **Upgrades applied to `data/ccarf/labs/session-state-resumption.json`:**
  - Updated `guideQuote` to the verbatim 4-sentence string from `scripts/exam_scope.py 1.7` (restored missing 3rd and 4th sentences on informing the agent about changed files and starting fresh with a structured summary when tool results are stale).
  - Rewrote `lead` and `mechanism.en`/`vi` (5 crisp steps, 53–58 words per EN `p`, zero `**bold**` outside backticks): explicitly resolved mandatory version drift across CSV (`--resume <session-name>`, `fork_session`), Claude Code CLI (`claude -n <name>`, `/rename <name>`, `claude --resume <name>`, `--fork-session`, `/branch`, plus non-resumable default display names like `my-app-3f`), Python Agent SDK (`ClaudeAgentOptions(resume=..., fork_session=True)` and synchronous `fork_session()`, capturing `ResultMessage.session_id`), and TypeScript Agent SDK (`Options` `resume` + `forkSession: true`). Grounded targeted re-analysis after specific file modifications (`K3`, `S4`) and fresh sessions with structured summaries when prior tool results are stale (`K4`, `S3`), with trade-off notes.
  - Upgraded `demo.caption` and `demo.examples` from 2 positive-only items to 4 alternating broken/fixed cases (`stale-resume`, `resume-targeted-or-fresh`, `unforked-branch`, `forked-branches`) matching `.wf`/`.ag` badge styling.
  - Replaced invented pseudo-code (`fork_session(base=..., label=...)`) in `demo.prompt` with runnable CLI commands (`syntax: "bash"`, `claude -n`, `claude --resume`, targeted file-delta resume prompt, `--fork-session`), added runnable Python Agent SDK lifecycle code in `demo.extraPrompts[0]` (`syntax: "python"`, `ClaudeAgentOptions`, `fork_session=True`, `fork_session()`, `ResultMessage` error checks, fresh fallback), and added a fresh-start structured summary template in `demo.extraPrompts[1]` (`syntax: "markdown"`).
  - Fixed the SVG `diagram` error where `"these files changed"` incorrectly pointed to `New session +`, splitting the three branches cleanly (`--resume <name>` for intact/targeted file deltas, `New session + summary` for stale tool results, `--fork-session / fork_session` for comparing approaches) and aligned `dgvi.aria` + 13/13 `dgvi.t` labels. Populated `coverage` (`K1..K4`, `S1..S4`) and 10 verified `refs` entries matching frontmatter `source_url` and read line bounds.
- **Linked questions check (`data/ccarf/questions.json`):**
  - `cca2-015` (`mc`, `ans: [1]`, resuming a named session with `--resume` when nothing changed overnight vs. manual summary/re-exploration/forking): aligned with `K1`, `K2`, `K4`, `S1`, `S3`.
  - `cca2-016` (`mc`, `ans: [3]`, naming 3 refactored files + changes on resume while affirming 37 untouched findings still hold): aligned with `K3`, `S4`.
  - Result: `questions.json` unchanged (all linked questions aligned, no contradiction).
- **Validation:**
  - `/opt/homebrew/bin/python3 scripts/validate_content.py ccarf/session-state-resumption --strict` → `VALIDATED OK: 1 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 scripts/sync_manifest.py` → `Synced manifest.json (160 labs)`
  - `/opt/homebrew/bin/python3 scripts/validate_content.py` → `VALIDATED OK: 160 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 -m unittest discover -s tests` → `Ran 29 tests in 0.799s` (`OK`)

---

## Task 1.1 Upgrade (2026-11-30) — `agentic-loop-lifecycle` (Inline Code + Official Doc Figures + 2026-11-30 Refs)

- **Coverage tag:** `[Docs 100%]` (`docs/DOCS_REFERENCE_MAP.md#L41`)
- **Doc ranges read (`2026-11-30` crawl):**
  - `platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works.md#L1-L100` (`#L39-L54` cited)
  - `platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls.md#L1-L57` (`#L13-L51` cited)
  - `platform.claude.com/docs/en/build-with-claude/handling-stop-reasons.md#L1-L173` (`#L13-L146` cited)
  - `platform.claude.com/docs/en/about-claude/models/model-ids-and-versions.md#L1-L45` (`#L15-L21` cited)
  - `code.claude.com/docs/en/agent-sdk/agent-loop.md#L1-L257` (`#L9-L33` cited; diagram at `#L13`)
  - `code.claude.com/docs/en/how-claude-code-works.md#L1-L40` (`#L9-L20` cited; diagram at `#L13`)

### Grounding Plan

| Bullet ID | Where taught | Grounding doc lines / exam pattern |
| :--- | :--- | :--- |
| `K1` | `mechanism.0`, `mechanism.3`, `demo.prompt`, `demo.docFigures.0` | `how-tool-use-works.md#L39-L54` (`while stop_reason == "tool_use"`, exit on `"end_turn"` / handle `"max_tokens"`, `"stop_sequence"`, `"refusal"`); `handling-stop-reasons.md#L13-L146` (Quick reference + `"pause_turn"` + stop reasons vs HTTP errors); `agent-sdk/agent-loop.md#L9-L33` (`#L13` loop diagram, `max_turns`) |
| `K2` | `mechanism.1`, `demo.examples.0`, `demo.prompt`, `demo.docFigures.0` | `handle-tool-calls.md#L13-L51` (append `assistant` `response.content` unchanged, then one `user` message with `tool_result` blocks matched by `tool_use_id`, plus `is_error: True`); `handling-stop-reasons.md#L72-L82` (HTTP `400` ordering mistakes) |
| `K3` | `mechanism.2`, `demo.examples.1`, `demo.docFigures.1` | `how-tool-use-works.md#L13-L15` (Claude chooses function based on conversation); `how-claude-code-works.md#L9-L20` (`#L13` adaptive loop diagram, Claude chooses each step based on what it learned from the previous step) vs hard-coded `if/else` decision trees (`guideQuote` & `cca2-061`) |
| `S1` | `mechanism.0`, `mechanism.3`, `demo.examples.3`, `demo.prompt` | `how-tool-use-works.md#L43-L52`, `handle-tool-calls.md#L25-L29`, `agent-sdk/agent-loop.md#L25-L32` (`max_iterations` / `max_turns` runaway safety guardrail only) |
| `S2` | `mechanism.1`, `demo.examples.0`, `demo.prompt` | `handle-tool-calls.md#L25-L38`, `handling-stop-reasons.md#L72-L82` (preserve `user -> assistant -> user` alternation with matched `tool_use_id`s) |
| `S3` | `mechanism.4`, `demo.examples.2`, `demo.examples.3`, `demo.extraPrompts.0` | Exam anti-patterns grounded in `guideQuote` / CSV `S3` & `cca2-002`, `cca2-062`: natural-language phrase parsing (`"I'm done"`), arbitrary `range(5)` cap as primary stop rule, and early exit on `[TextBlock, ToolUseBlock]` responses |

### Upgrade Notes

- **Inline code in `mechanism` (5/5 steps, EN + VI):** Refined all 5 `mechanism` steps with Definition Anatomy (full definition -> keyword anatomy -> failure mode / trade-off) and paired every step `0..4` in both `en` and `vi` with a 7–9 line runnable Python snippet (`"syntax": "python"`), including Step 2 (`K3`) contrasting a rigid pre-configured sequence with a model-driven loop.
- **Official `demo.docFigures`:** Added `agent-loop-diagram_q1yvfm.svg` (`code.claude.com/docs/en/agent-sdk/agent-loop.md#L13`) and `agentic-loop_o6cima.svg` (`code.claude.com/docs/en/how-claude-code-works.md#L13`) with exact `alt` strings, `https://` URLs, and bilingual EN/VI captions (no `**` outside backticks).
- **2026-11-30 `refs[]` & `DOCS_REFERENCE_MAP.md#L41`:** Normalized all `refs[].doc` paths to `platform.claude.com/docs/en/...` and `code.claude.com/docs/en/...`, updated `handling-stop-reasons.md` to `#L13-L146` and `DOCS_REFERENCE_MAP.md` `handle-tool-calls.md` to `#L13-L51`, added `agent-loop.md#L9-L33` and `how-claude-code-works.md#L9-L20`, and verified every `source_url`.
- **Validation:**
  - `/opt/homebrew/bin/python3 scripts/validate_content.py ccarf/agentic-loop-lifecycle --strict` → `VALIDATED OK: 1 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 scripts/sync_manifest.py` → `Synced manifest.json (160 labs)`

---

## Task 1.2 Upgrade (2026-11-30) — `agentic-architecture` (Inline Code + Official Doc Figures + 2026-11-30 Refs)

- **Coverage tag:** `[Docs 100%]` (`docs/DOCS_REFERENCE_MAP.md#L42`)
- **Doc ranges read (`2026-11-30` crawl):**
  - `code.claude.com/docs/en/sub-agents.md#L1-L15`, `#L123-L165`, `#L303-L310`, `#L513-L628`
  - `code.claude.com/docs/en/agent-teams.md#L1-L45` (`#L20-L37` cited; diagram at `#L24`)
  - `code.claude.com/docs/en/agent-sdk/subagents.md#L1-L15`, `#L67-L78` (plus `#L48-L54` `omitClaudeMd` Python vs TS/frontmatter scope)
  - `platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L1-L15`, `#L283-L294`
  - `code.claude.com/docs/en/agent-sdk/python.md#L1-L15`, `#L33-L50`, `#L317-L371`, `#L456-L475`, `#L697-L718`, `#L1076-L1092`

### Grounding Plan

| Bullet ID | Where taught | Grounding doc lines / exam pattern |
| :--- | :--- | :--- |
| `K1` | `mechanism.0`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0` (+ `demo.docFigures.0`) | `code.claude.com/docs/en/sub-agents.md#L303-L310` (`Agent(agent_type)` allowlist on main hub; omitting `Agent` from subagents), `#L599` (sibling roster only when `SendMessage` included); `code.claude.com/docs/en/agent-teams.md#L20-L37` (`#L24` subagent hub-and-spoke vs agent teams); `code.claude.com/docs/en/agent-sdk/python.md#L317-L371`, `#L456-L475`; CSV `K1` |
| `K2` | `mechanism.1`, `demo.examples.2`, `demo.prompt`, `demo.extraPrompts.0` (+ `demo.docFigures.0`) | `code.claude.com/docs/en/sub-agents.md#L158`, `#L590-L606` (fresh isolated context window: no parent history, skills, or read files; `omitClaudeMd: true` in frontmatter/`--agents`); `code.claude.com/docs/en/agent-sdk/subagents.md#L50`, `#L67-L78` (what subagents inherit); `code.claude.com/docs/en/agent-sdk/python.md#L1076-L1092` (`Agent` tool & `Task` alias); CSV `K2` |
| `K3` | `mechanism.2`, `demo.examples.0`, `demo.examples.1`, `demo.prompt` | `code.claude.com/docs/en/sub-agents.md#L533-L550`, `#L551-L567`; `platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L283-L294` (native subagent orchestration + watching for overuse vs direct `Read`/`Grep`); CSV `K3` |
| `K4` | `mechanism.3`, `demo.examples.2`, `demo.prompt`, `demo.extraPrompts.0` | Exam pattern grounded in CSV `K4` (`guideQuote`: risks of overly narrow coordinator task decomposition omitting broad domains) and `cca1-016` (`"impact of AI on creative industries"`) |
| `S1` | `mechanism.2`, `demo.examples.0`, `demo.examples.1`, `demo.prompt`, `demo.extraPrompts.0` | `platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L283-L294`; `code.claude.com/docs/en/sub-agents.md#L551-L567`; CSV `S1` |
| `S2` | `mechanism.1`, `demo.examples.1`, `demo.prompt`, `demo.extraPrompts.0` | `code.claude.com/docs/en/sub-agents.md#L539-L545`, `#L590-L606`; `code.claude.com/docs/en/agent-sdk/subagents.md#L67-L78`; CSV `S2` |
| `S3` | `mechanism.4`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0` | `code.claude.com/docs/en/sub-agents.md#L547-L550` (chaining via coordinator), `#L607-L628` (resuming via `SendMessage` with retained history); CSV `S3` |
| `S4` | `mechanism.0`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0` (+ `demo.docFigures.0`) | `code.claude.com/docs/en/sub-agents.md#L303-L310`, `#L513-L523` (API errors in subagents), `#L599`; `code.claude.com/docs/en/agent-teams.md#L24-L37`; `code.claude.com/docs/en/agent-sdk/python.md#L697-L718` (`ResultMessage` error & `terminal_reason`); CSV `S4` |

### Upgrade Notes

- **Inline code in `mechanism` (5/5 steps, EN + VI):** Refined all 5 `mechanism` steps with Definition Anatomy (full definition -> keyword anatomy -> failure mode / trade-off) and paired every step `0..4` in both `en` and `vi` with 8–10 line focused snippets: Step 0 (`python`, hub-and-spoke `AgentDefinition` with `disallowedTools=["Agent", "SendMessage"]`), Step 1 (`markdown`, `.claude/agents/eu-mica-search.md` frontmatter with `omitClaudeMd: true` and partitioned scope — placed in markdown rather than Python `AgentDefinition` because `agent-sdk/subagents.md#L50` notes Python SDK lacks `omitClaudeMd`), Step 2 (`python`, dynamic coordinator selection vs fixed pipeline + `Read`/`Grep`), Step 3 (`python`, `K4` narrow split vs broad orthogonal domain enumeration), and Step 4 (`python`, `S3` bounded post-synthesis iterative refinement loop).
- **Official `demo.docFigures`:** Added `subagents-vs-agent-teams-light_jxtezf.png` (`code.claude.com/docs/en/agent-teams.md#L24`) with verbatim `src`, verbatim `alt`, and bilingual EN/VI `caption` (zero `**` outside backticks).
- **2026-11-30 `refs[]` & `DOCS_REFERENCE_MAP.md#L42`:** Normalized all `refs[].doc` paths to `code.claude.com/docs/en/...` and `platform.claude.com/docs/en/...`; updated shifted line ranges in `sub-agents.md` (`#L123-L165`, `#L303-L310`, `#L533-L550`, `#L551-L628`) and `agent-sdk/python.md` (`#L33-L50`, `#L317-L371`, `#L697-L718`, `#L1076-L1092`), added `agent-teams.md#L20-L37` and `agent-sdk/subagents.md#L67-L78`, verified every `source_url`, and updated `docs/DOCS_REFERENCE_MAP.md#L42`.
- **Validation:**
  - `/opt/homebrew/bin/python3 scripts/validate_content.py ccarf/agentic-architecture --strict` → `VALIDATED OK: 1 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 scripts/sync_manifest.py` → `Synced manifest.json (160 labs)`
  - `/opt/homebrew/bin/python3 scripts/validate_content.py` → `VALIDATED OK: 160 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 -m unittest discover -s tests` → `Ran 41 tests ... OK`

---

## Task 1.3 Upgrade (2026-11-30) — `subagent-spawning-context` (Inline Code + Official Doc Figures + 2026-11-30 Refs)

- **Coverage tag:** `[Docs 100%]` (`docs/DOCS_REFERENCE_MAP.md#L43`)
- **Doc ranges read (`2026-11-30` crawl):**
  - `code.claude.com/docs/en/agent-sdk/python.md#L1-L15`, `#L222-L245`, `#L317-L372`, `#L456-L476`, `#L669-L685`, `#L691-L725`, `#L848-L858`, `#L1076-L1094`
  - `code.claude.com/docs/en/agent-sdk/typescript.md#L1-L15`, `#L1007-L1034`, `#L1328-L1340`, `#L2215-L2226`
  - `code.claude.com/docs/en/sub-agents.md#L1-L15`, `#L533-L695`
  - `code.claude.com/docs/en/agent-sdk/subagents.md#L1-L191`
  - `code.claude.com/docs/en/agent-sdk/sessions.md#L1-L15`, `#L24-L82`
  - `code.claude.com/docs/en/agent-teams.md#L1-L15`, `#L20-L38` (diagram at `#L24`)
  - `code.claude.com/docs/en/features-overview.md#L1-L15`, `#L200-L242` (diagram at `#L206`)
  - `platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L1-L15`, `#L158-L170`

### Grounding Plan

| Bullet ID | Where taught | Grounding doc lines / exam pattern |
| :--- | :--- | :--- |
| `K1` | `mechanism.0`, `demo.examples.0`, `demo.examples.1`, `demo.prompt` (+ `demo.docFigures.0`) | Exam requirement (`allowedTools` includes `"Task"`) + `code.claude.com/docs/en/agent-sdk/python.md#L324`, `#L1076-L1092` (`Agent` tool, `"Task"` accepted as legacy alias, `SystemMessage.tools` reports `Task` for compatibility) + `code.claude.com/docs/en/agent-sdk/typescript.md#L2216-L2224` (`LEGACY_TOOL_NAME_ALIASES`: `"Task"` -> `"Agent"`) |
| `K2` | `mechanism.1`, `demo.examples.2`, `demo.examples.3`, `demo.prompt` (+ `demo.docFigures.1`) | `code.claude.com/docs/en/sub-agents.md#L590-L628` (fresh isolated context window: no parent conversation history, invoked skills, or read files; new instance unless resumed via `SendMessage`) + `code.claude.com/docs/en/features-overview.md#L206`, `#L229-L236` + `code.claude.com/docs/en/agent-sdk/subagents.md#L67-L78`; CSV `K2` |
| `K3` | `mechanism.0`, `demo.examples.1`, `demo.prompt` | `code.claude.com/docs/en/agent-sdk/python.md#L360`, `#L456-L475` (`AgentDefinition`: required `description` and `prompt`, optional `tools`, `disallowedTools`, `model`, `maxTurns`, etc.) |
| `K4` | `mechanism.4`, `demo.examples.2`, `demo.examples.3`, `demo.extraPrompts.0` (+ `demo.docFigures.1`) | `code.claude.com/docs/en/agent-sdk/sessions.md#L24-L32`, `#L73-L80` (`fork` creates independent branch preserving original history); `code.claude.com/docs/en/agent-sdk/python.md#L222-L244` (`fork_session()`, omitting pre-fork file checkpoints), `#L357-L358` (`fork_session=True`, `resume`, `resume_session_at`); `code.claude.com/docs/en/sub-agents.md#L646-L694` (fork prompt cache reuse); `code.claude.com/docs/en/agent-sdk/subagents.md#L89-L97` (`subagent_type: "fork"`) |
| `S1` | `mechanism.1`, `mechanism.3`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.1` | `code.claude.com/docs/en/sub-agents.md#L547-L550`, `#L592-L595` (explicit context in delegation prompt) + `code.claude.com/docs/en/agent-sdk/subagents.md#L69` + CSV `S1` |
| `S2` | `mechanism.3`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.1` | Exam context-passing pattern grounded in CSV `S2` (structured JSON records separating `claim` content from `source_url`, `doc_name`, `page_number` metadata rather than flattened prose) |
| `S3` | `mechanism.2`, `demo.examples.0`, `demo.examples.1`, `demo.prompt` (+ `demo.docFigures.0`) | `code.claude.com/docs/en/sub-agents.md#L539-L545`, `#L579-L586` (parallel research, `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` default 20); `code.claude.com/docs/en/agent-sdk/subagents.md#L97-L107` (`AssistantMessage.content` `Agent` tool blocks); `platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L158-L168`; CSV `S3` |
| `S4` | `mechanism.2`, `demo.examples.0`, `demo.examples.1`, `demo.prompt` | Exam prompt-design pattern grounded in CSV `S4` paired with `code.claude.com/docs/en/sub-agents.md#L592-L595` (goal-driven coordinator prompt specifying objectives and quality criteria for worker adaptability) |

### Upgrade Notes

- **Inline code in `mechanism` (5/5 steps, EN + VI):** Refined all 5 `mechanism` steps to strict Definition Anatomy (full definition → keyword anatomy → failure mode/trade-off, 55–65 words per EN `p`) and paired every step `0..4` in both `en` and `vi` with focused 9–10 line snippets: Step 0 (`python`, `AgentDefinition` + `allowed_tools=["Task", "Read"]` preserving `"Task"` vs `"Agent"` and `LEGACY_TOOL_NAME_ALIASES`), Step 1 (`python`, broken vague prompt vs explicit inline findings handoff `K2` + `S1`), Step 2 (`python`, goal-driven `COORDINATOR_PROMPT` + single-turn parallel `Task`/`Agent` block check `S3` + `S4`), Step 3 (`json`, structured `{claim, source_url, doc_name, page_number}` record `S2`), and Step 4 (`python`, `fork_session=True` and `fork_session()` transcript branching `K4`).
- **Official `demo.docFigures`:** Added `subagents-vs-agent-teams-light_jxtezf.png` (`code.claude.com/docs/en/agent-teams.md#L24`) and `context-loading_rxu92s.svg` (`code.claude.com/docs/en/features-overview.md#L206`) with exact `src`, exact `alt`, and bilingual EN/VI `caption` (zero `**` outside backticks).
- **2026-11-30 `refs[]` & `DOCS_REFERENCE_MAP.md#L43`:** Normalized all 13 `refs[].doc` paths to `code.claude.com/docs/en/...` and `platform.claude.com/docs/en/...`; updated shifted line ranges (`agent-sdk/python.md#L317-L371`, `#L1076-L1092`; `agent-sdk/typescript.md#L2216-L2224`; `sub-agents.md#L533-L550`, `#L579-L628`, `#L646-L694`), added `agent-sdk/subagents.md#L67-L107`, `agent-teams.md#L20-L37`, and `features-overview.md#L202-L237`, verified every `source_url`, and updated `docs/DOCS_REFERENCE_MAP.md#L43`.
- **Validation:**
  - `/opt/homebrew/bin/python3 scripts/validate_content.py ccarf/subagent-spawning-context --strict` → `VALIDATED OK: 1 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 scripts/sync_manifest.py` → `Synced manifest.json (160 labs)`
  - `/opt/homebrew/bin/python3 scripts/validate_content.py` → `VALIDATED OK: 160 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 -m unittest discover -s tests` → `Ran 41 tests in 1.007s` (`OK`)

---

## Task 1.5 Upgrade (2026-11-30) — `hooks-tool-interception` (Inline Code + Official Doc Figures + 2026-11-30 Refs)

- **Coverage tag:** `[Docs 100%]` (`docs/DOCS_REFERENCE_MAP.md#L45`)
- **Doc ranges read (`2026-11-30` crawl):**
  - `code.claude.com/docs/en/best-practices.md#L1-L15`, `#L29-L53`, `#L167-L186`
  - `code.claude.com/docs/en/hooks.md#L1-L257`, `#L363-L692`, `#L966-L1005`, `#L1145-L1195`, `#L1274-L1330`, `#L2012-L2065`, `#L2180-L2191` (diagram `hook-resolution_ku7goe.svg` at `#L79`)
  - `code.claude.com/docs/en/agent-sdk/hooks.md#L1-L277`
  - `code.claude.com/docs/en/agent-sdk/permissions.md#L1-L36` (diagram `permissions-flow_azbpng.svg` at `#L25`)
  - `code.claude.com/docs/en/agent-sdk/python.md#L1-L15`, `#L317-L372`, `#L697-L730`, `#L891-L1072`

### Grounding Plan

| Bullet ID | Where taught | Grounding doc lines / exam pattern |
| :--- | :--- | :--- |
| `K1` | `mechanism.3`, `mechanism.4`, `demo.examples.0`, `demo.examples.1`, `demo.prompt` | `code.claude.com/docs/en/hooks.md#L1274-L1313` (`PostToolUse` fires after tool succeeds with `tool_input`/`tool_response`; `updatedToolOutput` replaces output before Claude sees it, preferring it over older MCP-only `updatedMCPToolOutput`; `additionalContext`), `#L421-L432`, `#L628-L647` (plain `stdout` on `PostToolUse` does not reach Claude; `additionalContext` system reminder), `#L2187-L2191` (debug log); `code.claude.com/docs/en/agent-sdk/hooks.md#L112` |
| `K2` | `mechanism.1`, `mechanism.2`, `mechanism.4`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.1` (+ `demo.docFigures.0`, `demo.docFigures.1`) | `code.claude.com/docs/en/hooks.md#L58-L91` (`hook-resolution_ku7goe.svg` at `#L79`), `#L966-L983`, `#L1147-L1169` (`PreToolUse` runs after Claude creates parameters and before execution; `hookSpecificOutput` `permissionDecision: "deny"`, `permissionDecisionReason`, `updatedInput` replacing entire `tool_input`, exit `2` equivalence); `code.claude.com/docs/en/agent-sdk/hooks.md#L111`, `#L153-L168`, `#L238-L249`, `#L270` (`permissionDecisionReason` reaches Claude vs `systemMessage` user-only); `code.claude.com/docs/en/agent-sdk/permissions.md#L9-L36` (`permissions-flow_azbpng.svg` at `#L25`, hooks run first before deny/ask/mode/allow/`canUseTool`) |
| `K3` | `mechanism.0`, `demo.examples.2`, `demo.examples.3` | `code.claude.com/docs/en/best-practices.md#L29-L52` (deterministic hooks/deny rules vs probabilistic prompts/`CLAUDE.md`/skills), `#L167-L185` (`command`/`http`/`mcp_tool` hooks vs model-evaluated `prompt`/`agent` hooks; reserving hooks for zero-exception rules) |
| `S1` | `mechanism.3`, `demo.examples.0`, `demo.examples.1`, `demo.prompt`, `demo.extraPrompts.0` | `code.claude.com/docs/en/agent-sdk/hooks.md#L86`, `#L112`, `#L177-L184` (`^mcp__` matcher, `HookMatcher`), `code.claude.com/docs/en/hooks.md#L172-L187`, `#L1291-L1313` (`mcp__<server>__<tool>`, `updatedToolOutput`, `updatedMCPToolOutput`, `additionalContext`); `code.claude.com/docs/en/agent-sdk/python.md#L949-L962` (`PostToolUseHookInput`) |
| `S2` | `mechanism.1`, `mechanism.2`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0`, `demo.extraPrompts.1` (+ `demo.docFigures.0`, `demo.docFigures.1`) | `code.claude.com/docs/en/hooks.md#L93-L247` (`.claude/settings.json`, `onFailure: "block"`), `#L367-L495` (stdin JSON, exit code `2` + `stderr`), `#L1147-L1169`; `code.claude.com/docs/en/agent-sdk/hooks.md#L71-L148`, `#L159-L168`; `code.claude.com/docs/en/agent-sdk/python.md#L351`, `#L915-L948` (`PreToolUseHookInput`, `HookMatcher` `on_failure="block"`, `ClaudeAgentOptions`); aligned with `cca2-011` (`$500` policy reason + `escalate_to_human` redirect) |
| `S3` | `mechanism.0`, `mechanism.4`, `demo.examples.2`, `demo.examples.3` | `code.claude.com/docs/en/best-practices.md#L29-L52`, `#L167-L185`; `code.claude.com/docs/en/hooks.md#L454-L495`, `#L519-L561`, `#L970`, `#L1305` (`PostToolUse` exit `2` / `decision: "block"` cannot stop completed actions; SDK `PreToolUse` timeout blocks vs shell `command` fail-open and crashed SDK callbacks falling through without `onFailure: "block"` / `on_failure="block"`); `code.claude.com/docs/en/agent-sdk/hooks.md#L126-L141`, `#L223-L237` |

### Upgrade Notes

- **Inline code in `mechanism` (5/5 steps, EN + VI):** Refined all 5 `mechanism` steps to strict Definition Anatomy (full definition → keyword anatomy → failure mode/trade-off, 63–69 words per EN `p`, zero `**bold**` outside backticks) and paired every step `0..4` in both `en` and `vi` with 8–10 line focused snippets: Step 0 (`python`, `ClaudeAgentOptions` separating contextual `system_prompt` from deterministic `PreToolUse`/`PostToolUse` hooks `K3`/`S3`), Step 1 (`python`, `PreToolUse` `> 500` interception returning `permissionDecision: "deny"`), Step 2 (`python`, contrasting opaque `"ERROR: blocked"` vs structured policy `permissionDecisionReason` + `escalate_to_human`), Step 3 (`python`, `PostToolUse` normalization returning `updatedToolOutput` + `additionalContext` and noting `updatedMCPToolOutput`), and Step 4 (`json`, `.claude/settings.json` `PreToolUse` `"onFailure": "block"` fail-closed config).
- **Also aligned `demo.prompt`:** Added `on_failure="block"` to the `PreToolUse` `HookMatcher` in `demo.prompt` per `agent-sdk/hooks.md#L89, L128`.
- **Official `demo.docFigures`:** Added `hook-resolution_ku7goe.svg` (`code.claude.com/docs/en/hooks.md#L79`) and `permissions-flow_azbpng.svg` (`code.claude.com/docs/en/agent-sdk/permissions.md#L25`) with exact `src`, `alt`, and bilingual EN/VI `caption` (zero `**` outside backticks).
- **2026-11-30 `refs[]` & `DOCS_REFERENCE_MAP.md#L45`:** Normalized all 18 `refs[].doc` paths to `code.claude.com/docs/en/...`, updated shifted line ranges across `hooks.md` (`#L58-L91`, `#L93-L247`, `#L367-L495`, `#L519-L561`, `#L573-L691`, `#L966-L983`, `#L1147-L1169`, `#L1274-L1313`), `agent-sdk/hooks.md` (`#L71-L148`, `#L149-L184`, `#L219-L271`), `agent-sdk/python.md` (`#L317-L371`, `#L697-L718`, `#L891-L962`, `#L1052-L1067`), and added `agent-sdk/permissions.md#L9-L36`; verified every `source_url` and updated `docs/DOCS_REFERENCE_MAP.md#L45`.
- **Validation:**
  - `/opt/homebrew/bin/python3 scripts/validate_content.py ccarf/hooks-tool-interception --strict` → `VALIDATED OK: 1 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 -m unittest discover -s tests` → `Ran 41 tests in 1.008s` (`OK`)
  - `/opt/homebrew/bin/python3 scripts/sync_manifest.py` → blocked by a pre-existing/concurrent trailing-comma `JSONDecodeError` in `data/ccarf/labs/subagent-spawning-context.json` (`line 237`); verified `data/manifest.json` stub for `hooks-tool-interception` already matches `make_stub(lab)` (`True`).

## Đợt 4 · Domain 2 · Tool Design & MCP Integration (2026-11-30)

### 4.A · Task 2.1 · `tool-design-mcp`

R1–R3. Baseline strict báo 12 lỗi gồm guideQuote, tám coverage ID, refs, syntax demo và code inline. Đối chiếu quote với `exam_scope.py 2.1`. Nguồn ở bảng là `platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools.md`.

| ID | Vị trí dạy | Dòng nguồn / tình huống đề |
|---|---|---|
| K1 | mechanism.0, demo.examples.0–1 | L35–46, description định hướng lựa chọn |
| K2 | mechanism.1, demo.prompt | L35–40, L46–60, format, giới hạn và input mẫu |
| K3 | mechanism.0, demo.examples.0–1 | L35–43 và đề 2.1, hai description gần giống |
| K4 | mechanism.3, demo.examples.2–3 | Exam pattern K4, cùng từ khóa ở hai loại nguồn; L35–39 chỉ xác nhận vai trò description |
| S1 | mechanism.1, demo.prompt | L35–43, L46–60, hợp đồng đầu vào/ra, ví dụ và ranh giới |
| S2 | mechanism.1, demo.prompt | L35–43 và exam pattern đổi tên analyze_content thành extract_web_results |
| S3 | mechanism.2, demo.prompt | Exam pattern S3 cho ba output khác nhau; L35–43 hướng dẫn mô tả và khuyên gộp các thao tác liên quan |
| S4 | mechanism.3, demo.examples.2–3 | Exam pattern S4, tìm câu kích hoạt sai và thay bằng tiêu chí dựa vào nguồn/đầu ra |

- R4–R6. `refs[0]` dùng đúng `source_url` và `platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools.md#L14-L63` (request/fields L14–23, system prompt L27–29, descriptions và examples L31–63). Quét `define-tools.md` không thấy hình. Ba ảnh tại `tool-use/overview.md#L102`, `#L119`, `#L136` là icon của dòng model trong bảng token, không có diagram luồng chọn tool. Sơ đồ nội bộ có hai đường đi từ cùng từ khóa tới kết quả khác nhau và tám nhãn EN/VI.
- R7. Đối chiếu đáp án, toàn bộ `why_en` và `takeaway_en`: `cca2-017` C sửa tên, mô tả và ranh giới HTML/tài liệu; `cca2-018` A thay chỉ dẫn keyword bằng tiêu chí ra quyết định; `cca1-002` B thêm định dạng, truy vấn mẫu, edge case và ranh giới vào mô tả. Cả ba khớp nội dung, không sửa question bank.
- R8. Strict `VALIDATED OK: 1 labs checked, 0 errors`; `git diff --check` đạt. Kiểm riêng bốn definition JSON với `input_examples` (đúng kiểu, đủ required), ba lời gọi document khớp schema, bốn cặp snippet EN/VI giống nhau và đủ 3–12 dòng, tám nhãn SVG khớp bản dịch. Bàn giao Đợt 6: đề nghị đánh dấu K4/S4 và cách tách cụ thể của S3 là exam pattern; L29 xác nhận system prompt do người dùng đặt được kết hợp cùng định nghĩa tool, không khẳng định thứ tự ưu tiên cố định cho từ khóa.

### 4.B · 2.2 · `mcp-error-responses`

Baseline R1–R3: 12 lỗi strict (guideQuote không đầy đủ, 8 ID, refs, syntax prompt, code inline). Phần SDK đã dịch từ custom-tools #L124–134 (đoạn đầu nay nói về quyền) sang #L132–145. Messages API dùng #L23–37, #L47–51. Gắn nhãn [Docs Nền + Pattern Đề].

| ID | Vị trí dạy | Căn cứ |
|---|---|---|
| K1 | mechanism.0, demo.docFigures.0 | code.claude.com/docs/en/agent-sdk/custom-tools.md#L132-L145 (MCP/TS, Python), platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls.md#L23-L37 và #L47-L51 (Messages); agent-sdk/agent-loop.md#L9-L13 (hình) |
| K2 | mechanism.1, demo.examples.1 | Exam 2.2 K2, bốn loại lỗi trong payload ứng dụng; custom-tools.md#L134-L141 cho phép handler giải thích lỗi |
| K3 | demo.examples.0, demo.examples.1 | Exam 2.2 K3; custom-tools.md#L134-L141 nêu hạn chế của raw exception |
| K4 | mechanism.1, mechanism.3, demo.prompt | Exam 2.2 K4; handle-tool-calls.md#L47-L51 khuyên giới hạn retry |
| S1 | mechanism.0, mechanism.1 | Exam 2.2 S1, metadata do ứng dụng định nghĩa trong text content; custom-tools.md#L139-L145 |
| S2 | mechanism.2, demo.examples.1 | Exam 2.2 S2; retriable là cách viết của policy service trong ví dụ, được chuyển thành isRetryable |
| S3 | mechanism.3, demo.prompt | Exam 2.2 S3, local retry/partial results và bàn giao coordinator; handle-tool-calls.md#L47-L51 cho giới hạn retry |
| S4 | mechanism.4, demo.examples.2, demo.examples.3 | Exam 2.2 S4; handle-tool-calls.md#L33-L37 và #L47-L51 cho nghĩa cờ lỗi |

R7–R8:
- `cca2-019` key [3] (D). Correct option, customer explanation and takeaway match K2–K4/S1–S2. Corrected distractor explanations at indices 1 and 2 in both `why_en` and `why`. Updated concept and takeaway in EN/VI to explain why a generic message makes the recovery decision ambiguous. The SDK catches an uncaught handler exception and returns its raw text; the application defines the structured retry metadata.
- `cca2-020` key [1, 2] (B, C). All five rationales and takeaway align with bounded local 503 retry plus partial handoff and a successful zero-match report. No change needed.
- Refs checked against frontmatter: custom-tools.md#L132-L145, handle-tool-calls.md#L23-L51, agent-loop.md#L9-L13. Neither mapped error page contains a figure. The SDK loop figure at agent-loop.md#L13 illustrates how Claude receives the error result. Tool-use overview contains only decorative icons at lines 102, 119, 136. Carry the custom-tools range update into the reference map review.
- EN/VI use the same 5 snippets (7, 10, 7, 9, 8 lines); each EN explanation is 57–60 words. All 4 application categories and retry decisions, refund wording and two zero-record cases checked. The executable prompt yielded two logged timeouts plus the live-index partial record in the failed case, and both records with complete=true in the recovered case. Strict: VALIDATED OK: 1 labs checked, 0 errors. No diff whitespace issues.

### 4.C · 2.3 · scoped-tool-choice

Baseline riêng: 13 lỗi strict (guideQuote, 9 coverage, refs, syntax prompt, code inline). Đối chiếu exam_scope 2.3 trước khi viết. Bảng dưới dùng tên tệp trong mirror; refs của lab có đường dẫn đầy đủ.

| ID | Vị trí dạy | Nguồn |
|---|---|---|
| K1 | mechanism.0, demo.examples.0–1 | tool-search-tool.md#L171-L185; 18 so với 4–5 là tình huống đề 2.3, không phải giới hạn API. |
| K2 | mechanism.0, demo.examples.0–1 | sub-agents.md#L258-L264 và #L278-L284; agent tổng hợp tự tìm web là tình huống đề. |
| K3 | mechanism.0, mechanism.2 | sub-agents.md#L278-L284; quyền ngoại lệ hẹp theo tần suất là exam pattern. |
| K4 | mechanism.3, demo.prompt | define-tools.md#L66-L92; overview.md#L373-L388 xác nhận cả bốn mode cho Sonnet 4.6. |
| S1 | mechanism.0, demo.examples.1 | sub-agents.md#L278-L284; define-tools.md#L14-L23 cho danh sách tool của ứng dụng. |
| S2 | mechanism.1, demo.examples.2–3 | Exam pattern 2.3; handler ứng dụng kiểm URL theo catalog tài liệu. |
| S3 | mechanism.2, demo.examples.3 | Exam pattern 2.3; sub-agents.md#L7-L14 và #L278-L284 cho chuyên môn hóa và giới hạn tool. |
| S4 | mechanism.4, demo.prompt | define-tools.md#L66-L88; parallel-tool-use.md#L31-L41; handle-tool-calls.md#L13-L37 và #L47-L49. |
| S5 | mechanism.3, demo.prompt | define-tools.md#L79-L88; parallel-tool-use.md#L31-L41. |

- R7: cca2-021 — B: phân bổ theo vai trò; 19 trong câu hỏi và 18 trong guideQuote là hai tình huống, không phải ngưỡng API. Các distractor và takeaway phù hợp. cca1-018 — A: 85% kiểm nhanh dùng verify_fact; 15% điều tra qua coordinator; why_en và takeaway phù hợp. cca2-022 — D: named tool lượt đầu, auto ở lượt tiếp theo. Cụm “guarantees index_repo runs first” trong why_en[3] và concept_en cùng phần VI mô tả cả khâu thực thi là do model bảo đảm. Đã sửa phần giải thích EN/VI: model yêu cầu gọi, ứng dụng chạy rồi trả tool_result, sau đó cho phép auto. Đáp án giữ D. Đã sửa các ví dụ cấu hình trong lựa chọn EN/VI của cca2-021 và cca2-022 cùng thuật ngữ của cca2-021 thành `tool_choice: {"type": "any"}`.
- Figure scan: sub-agents.md, define-tools.md, tool-search-tool.md và handle-tool-calls.md không có ảnh markdown; define-tools.md#L86 có lời dẫn nhưng thiếu hình trong mirror. Ba ảnh overview.md#L102/L119/L136 là icon trong bảng model. Sơ đồ SVG của lab đã đồng bộ extract_metadata, tool_result và lượt enrichment.
- Handoff bản đồ nguồn: bổ sung sub-agents.md#L278-L284 (allowlist), define-tools.md#L66-L92 (mode/settings), overview.md#L373-L388 (Sonnet 4.6), parallel-tool-use.md#L31-L41 và handle-tool-calls.md#L13-L37 (vòng đời client tool). Ghi nhãn exam pattern cho tỷ lệ 18/4–5 và các tên tool ứng dụng.
- R8: strict riêng VALIDATED OK: 1 labs checked, 0 errors; git diff --check sạch. Năm hội thoại mô phỏng từ chính source của demo: auto trả text; any gọi được từng tool trong hai tool đã cấp; first trả lỗi input rồi yêu cầu lại metadata trước khi mở enrichment; first chặn enrichment sớm. Kiểm URL ngoài danh mục, field đã biết/chưa biết, cú pháp và parity code của 5 cặp EN/VI đều đạt. Không gọi API tính phí.

### 4.D / 2.4 · mcp-server-scoping

R1–R3 trước khi sửa JSON. Baseline strict có 13 lỗi (guideQuote, 9 coverage, refs, syntax demo, code mechanism). Range cũ mcp.md#L419-L502 đã dịch chuyển. Các đường dẫn dưới đây thuộc code.claude.com/docs/en/, trừ define-tools.md thuộc platform.claude.com/docs/en/agents-and-tools/tool-use/.

| ID | Vị trí dạy | Nguồn / exam pattern |
|---|---|---|
| K1 | mechanism.0, demo.examples.1 | mcp.md#L508-L530, #L538-L540 |
| K2 | mechanism.1, demo.prompt | mcp.md#L554-L563 |
| K3 | mechanism.2 | Khám phá khi kết nối là cách diễn đạt của đề 2.4. mcp.md#L1042-L1059 phân biệt tool name/server instructions với definition khi bật Tool Search. |
| K4 | mechanism.4, demo.examples.3 | mcp.md#L935-L947, tools-reference.md#L27-L37; danh mục issue/schema là ví dụ của đề. |
| S1 | mechanism.1, demo.prompt, demo.examples.1 | mcp.md#L32-L38, #L524-L530, #L554-L563 |
| S2 | mechanism.0, demo.examples.1 | mcp.md#L69-L75, #L508-L522, #L538-L540 |
| S3 | mechanism.3 | mcp.md#L1046-L1059, define-tools.md#L31-L46, tools-reference.md#L274-L279. Chọn Jira hoặc Grep theo dữ liệu cần tìm là tình huống đề. |
| S4 | mechanism.3, demo.examples.4–5 | mcp.md#L7-L24 phân biệt dùng connector và tự viết. Ưu tiên server cộng đồng cho Jira và chỉ tự viết khi thiếu quy trình nội bộ là pattern của đề. |
| S5 | mechanism.4, demo.examples.2–3 | tools-reference.md#L27-L37, mcp.md#L935-L947; tên schema và issue minh hoạ của lab. |

R7. Đọc từng đáp án, toàn bộ why_en và takeaway_en của cca2-024 (D), cca2-025 (A/C), cca2-023 (B). Giữ nguyên đáp án và takeaway. cca2-024 sửa “before calling any tool” ở option D và lời giải để phân biệt tool tra tài liệu với thao tác list/read resource. cca2-025 sửa hai lời giải sai về kết nối tự động khi clone và definition luôn tải sẵn; sửa mục từ discovery/project-scoped. cca2-023 sửa stem, concept và hai lời giải để phân biệt nhận cấu hình khi clone, chấp thuận server trong phiên tương tác và ba scope. Đã sửa cả ba câu ở EN/VI, gồm mục từ ~/.claude.json trong cca2-023. Câu chữ nguồn cần đồng bộ vào reference map tại Đợt 6 theo các range trong bảng R1–R3.

R8. Strict sau khi sửa: `VALIDATED OK: 1 labs checked, 0 errors`. Đã parse riêng JSON cấu hình (token vẫn là chuỗi placeholder), các JSON snippet và SVG song ngữ. Năm bước có code 3–12 dòng và cùng syntax ở EN/VI. Tất cả refs có range và URL trùng source_url. Đã kiểm mcp.md, mcp-quickstart.md, code overview, tools-reference.md, define-tools.md và tool-use/overview.md. Không có hình kiến trúc minh hoạ scope, discovery hay resource catalog; ba ảnh trong bảng giá tool-use/overview.md#L102, L119, L136 là biểu tượng model. Đã cập nhật SVG sẵn có cho đúng hành vi Tool Search và đường đi từ catalog đến issue.

### Task 4.E · 2.5 · `builtin-tool-selection`

R1–R3, trước khi sửa JSON. Strict baseline 13 lỗi (guideQuote, 9 ID coverage, refs, syntax của demo và inline code). Trong bảng, `tools-reference.md`, `hooks.md` và `how-claude-code-works.md` đều thuộc `code.claude.com/docs/en/`.

| ID | Vị trí dạy | Nguồn đối chiếu |
|---|---|---|
| K1 | mechanism.0, demo.examples.1 | tools-reference.md#L274-L282, hooks.md#L1065-L1074 |
| K2 | mechanism.1, demo.examples.1 | tools-reference.md#L258-L272, hooks.md#L1056-L1063 |
| K3 | mechanism.4, demo.prompt | tools-reference.md#L212-L220, #L417-L419, #L636-L644; hooks.md#L1026-L1054 |
| K4 | mechanism.4, demo.examples.3, demo.prompt | Fallback theo đề 2.5 K4; tools-reference.md#L212-L220, #L427-L432, #L636-L644 |
| S1 | mechanism.0, demo.examples.1 | tools-reference.md#L274-L282, hooks.md#L1065-L1074 |
| S2 | mechanism.1, demo.examples.1 | tools-reference.md#L266-L272, hooks.md#L1056-L1063 |
| S3 | mechanism.4, demo.examples.3, demo.prompt | Đề 2.5 S3; tools-reference.md#L212-L220, #L417-L419, #L427-L432, #L636-L644 |
| S4 | mechanism.2 | Chuỗi lần theo import thuộc đề 2.5 S4; tools-reference.md#L274-L282, #L417-L419 |
| S5 | mechanism.3 | Chuỗi alias thuộc đề 2.5 S5; tools-reference.md#L274-L282, #L417-L419 |

R4–R8. Đã đối chiếu 9/9 ID với đoạn EN/VI hiển thị, 5/5 bước có snippet giống nhau giữa hai ngôn ngữ (4–9 dòng); hai JSON tool input parse thành công. Demo chạy bằng Python 3 trong thư mục tạm, mô phỏng ràng buộc Edit và ghi file thật. Kết quả quan sát: `Edit rejected: 2 matches`, unified diff đổi riêng timeout của httpClient từ 30 sang 45, worker vẫn là 30. `demo.extraPrompts.0` hiển thị diff kỳ vọng đó.

- `cca2-026` đáp án A, đủ bốn `why_en` và `takeaway_en` khớp với S4/S5: đọc barrel để lấy alias rồi tìm từng tên, xác nhận import và lời gọi. Không cần sửa.
- `cca2-027` đáp án C, đủ bốn `why_en` và `takeaway_en` khớp với K4/S3: đọc đủ file rồi ghi lại đúng một thay đổi. Đã làm rõ trong concept, takeaway và lời giải EN/VI rằng Read → Write là phương án dự phòng của đề. Có thể mở rộng anchor để Edit duy nhất; trước khi Write phải đọc đủ mọi phần của file.
- Figure: không có hình trong `tools-reference.md` và `overview.md`; thêm sơ đồ gather context → take action → verify của `how-claude-code-works.md#L13` với src/alt gốc. Sơ đồ session continuity ở L87 và hai sơ đồ hook trong `hooks.md` ngoài nội dung bài.
- Handoff bản đồ nguồn Đợt 6: cập nhật `tools-reference.md#L212-L220`, `#L258-L282`, `#L417-L432`, `#L636-L644`; thêm `hooks.md#L1026-L1074` cho field input và `how-claude-code-works.md#L9-L15` cho figure. Cân nhắc gắn nhãn Docs Nền + Pattern Đề vì Read → Write khi trùng anchor và quy trình tìm alias là chiến lược của đề. Docs hiện mô tả ưu tiên Edit có đủ ngữ cảnh cho sửa cục bộ. Ghi chú drift trong lead: trên macOS/Linux/WSL, mặc định Claude Code dùng Bash để tìm kiếm; có thể khai báo Grep/Glob trong `--tools`.
- Kết quả strict riêng: `VALIDATED OK: 1 labs checked, 0 errors`; `git diff --check` cho lab trả mã 0.

### Checkpoint D2

Strict trên 5 slug đạt 0 lỗi. Đã đối chiếu 43 ID (20 K, 23 S), 13 câu hỏi và URL frontmatter của mọi ref. Đã sửa nội dung EN/VI của 7 câu (019, 021, 022, 023, 024, 025, 027) và giữ các đáp án. Manifest đã sync 160 lab. Bộ unit test chạy 41 test, tất cả đạt.

| Lab | Kiểm tra trên learn.html bằng Chrome, cả EN và VI | Trang tham chiếu đã mở |
|---|---|---|
| tool-design-mcp | Kiểm 4 bước, code, nhãn ví dụ và danh sách ref | Define tools · HTTP 200 |
| mcp-error-responses | Kiểm 5 bước, code, nhãn ví dụ, refs và hình Agent loop tải thành công | Give Claude custom tools · HTTP 200 |
| scoped-tool-choice | Kiểm 5 bước, code, nhãn ví dụ và danh sách ref | Create custom subagents · HTTP 200 |
| mcp-server-scoping | Kiểm 5 bước, code, nhãn ví dụ và danh sách ref | Connect Claude Code to tools via MCP · HTTP 200 |
| builtin-tool-selection | Kiểm 5 bước, code, nhãn ví dụ, refs và hình agentic loop tải thành công | Tools reference · HTTP 200 |

Demo gọi Messages API được kiểm bằng hội thoại mô phỏng; ví dụ cấu hình MCP được kiểm cú pháp với token placeholder. Các range và exam pattern cần cập nhật ở Đợt 6 nằm trong từng mục trên.

---

## Task 1.6 Upgrade (2026-11-30) — `task-decomposition-strategies` (Inline Code + Official Doc Figures + 2026-11-30 Refs)

- **Coverage tag:** `[Docs Nền + Pattern Đề]` (`docs/DOCS_REFERENCE_MAP.md#L46`)
- **Doc ranges read (`2026-11-30` crawl):**
  - `platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L1-L15`, `#L170-L330` (`#L184-L191`, `#L295-L300` cited)
  - `code.claude.com/docs/en/workflows.md#L1-L336` (`#L7-L23`, `#L162-L195` cited)
  - `code.claude.com/docs/en/code-review.md#L1-L85` (`#L11-L39` cited; diagram `code-review-pipeline_mz4f3f.svg` at `#L13`)
  - `code.claude.com/docs/en/common-workflows.md#L1-L204` (`#L74-L87` cited)
  - `platform.claude.com/docs/en/api/messages/create.md#L1-L41` (`#L7-L24` cited)
  - `platform.claude.com/docs/en/build-with-claude/working-with-messages.md#L1-L50` (`#L22-L24` cited)
  - `platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works.md#L1-L94` (`#L39-L54` cited)
  - `platform.claude.com/docs/en/about-claude/models/model-ids-and-versions.md#L1-L35` (`#L15-L21` cited)
  - `code.claude.com/docs/en/agent-sdk/python.md#L1-L60`, `#L315-L375`, `#L690-L725` (`#L33-L47`, `#L317-L371`, `#L697-L718` cited)

### Grounding Plan

| Bullet ID | Where taught | Grounding doc lines / exam pattern |
| :--- | :--- | :--- |
| `K1` | `mechanism.0`, `mechanism.4`, `demo.examples.0`, `demo.examples.1`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0` | `platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L295-L300` (explicit prompt chaining vs internal `thinking: {type: "adaptive"}` & subagents when inspecting intermediate outputs or enforcing pipeline structure), `#L184-L191`; `code.claude.com/docs/en/workflows.md#L7-L23` (who holds the plan & intermediate state: script vs turn-by-turn Claude); CSV `K1` |
| `K2` | `mechanism.1`, `mechanism.2`, `demo.examples.1`, `demo.prompt` (+ `demo.docFigures.0`) | `platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L295-L300`; `code.claude.com/docs/en/workflows.md#L162-L195` (per-file audit / summary workflows); `code.claude.com/docs/en/code-review.md#L11-L39` (`#L13` 4-stage multi-agent review pipeline: Find, Verify, Rank, Post); Exam pattern (`S2`: per-file local passes + cross-file integration pass) grounded in CSV `K2` |
| `K3` | `mechanism.3`, `mechanism.4`, `demo.examples.2`, `demo.examples.3`, `demo.extraPrompts.0` | `platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works.md#L39-L54` (model-driven loop on `stop_reason == "tool_use"` until `"end_turn"`); `code.claude.com/docs/en/agent-sdk/python.md#L33-L47`, `#L317-L371`, `#L697-L718`; Exam pattern grounded in CSV `K3` |
| `S1` | `mechanism.0`, `mechanism.1`, `mechanism.4`, `demo.examples.0`, `demo.examples.1`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0` | `claude-prompting-best-practices.md#L295-L300`; `code.claude.com/docs/en/workflows.md#L7-L23`; CSV `S1` (predictable multi-aspect CI gates via fixed chaining vs open-ended discovery via dynamic decomposition) |
| `S2` | `mechanism.2`, `demo.examples.0`, `demo.examples.1`, `demo.prompt` (+ `demo.docFigures.0`) | Exam pattern grounded in CSV `S2` (explicitly labeled as an exam orchestration pattern, not a built-in API feature): per-file local analysis passes eliminating attention dilution (`"lost in the middle"`) paired with a cross-file integration pass inspecting call sites, shared types, and cross-file data flow; `workflows.md#L178-L181`; `code-review.md#L11-L39` |
| `S3` | `mechanism.3`, `demo.examples.2`, `demo.examples.3`, `demo.extraPrompts.0` | Exam pattern grounded in CSV `S3` (explicitly labeled as an exam pattern) paired with `code.claude.com/docs/en/common-workflows.md#L74-L87` (`Work with tests` & edge-case discovery) and `agent-sdk/python.md#L323-L332`: map repository structure and test conventions first, rank high-impact risk modules, and dynamically reorder subtasks as dependencies emerge |

### Upgrade Notes

- **Inline code in `mechanism` (5/5 steps, EN + VI):** Refined all 5 `mechanism` steps to strict Definition Anatomy (full technical definition → keyword anatomy → failure mode/trade-off, 62–69 words per EN `p`, zero `**bold**` outside backticks) and paired every step `0..4` in both `en` and `vi` with focused 8–9 line Python snippets (`"syntax": "python"`): Step 0 (`decompose_task` routing upfront known steps to a fixed chain vs discovery tasks to `query()`, `K1`/`S1`), Step 1 (multi-aspect `ASPECT_CRITERIA` dict running isolated sequential `call_step()` passes for `style`/`security`/`test_coverage`/`docs`, `K2`/`S1`), Step 2 (`S2` per-file `local` passes plus dedicated cross-file `integration` pass checking call sites, shared types, and data flow), Step 3 (`S3` legacy codebase `PLAN_PROMPT` + read-only `ClaudeAgentOptions(tools=["Read", "Grep", "Glob"], ...)`), and Step 4 (code-held sequential `call_step()` chain vs model-held `while resp.stop_reason == "tool_use"` loop, `K1`/`K3`/`S1`).
- **Official `demo.docFigures`:** Added `code-review-pipeline_mz4f3f.svg` (`code.claude.com/docs/en/code-review.md#L13`) with verbatim `src`, verbatim `alt`, and bilingual EN/VI `caption` (zero `**` outside backticks).
- **2026-11-30 `refs[]` & `DOCS_REFERENCE_MAP.md#L46`:** Normalized all `refs[].doc` paths to `platform.claude.com/docs/en/...` and `code.claude.com/docs/en/...`; updated shifted line ranges in `workflows.md` (`#L7-L23`, `#L162-L195`), `claude-prompting-best-practices.md` (`#L184-L191`), `working-with-messages.md` (`#L22-L24`), and `agent-sdk/python.md` (`#L317-L371`, `#L697-L718`); added `code-review.md#L11-L39`; verified all 13 `source_url` entries; and updated `docs/DOCS_REFERENCE_MAP.md#L46`.
- **Validation:**
  - `/opt/homebrew/bin/python3 scripts/sync_manifest.py` → `Synced manifest.json (160 labs)`
  - `/opt/homebrew/bin/python3 scripts/validate_content.py ccarf/task-decomposition-strategies --strict` → `VALIDATED OK: 1 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 scripts/validate_content.py` → `VALIDATED OK: 160 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 -m unittest discover -s tests` → `Ran 41 tests in 1.147s` (`OK`)

---

## Task 1.7 Upgrade (2026-11-30) — `session-state-resumption` (Inline Code + Official Doc Figures + 2026-11-30 Refs)

- **Coverage tag:** `[Docs 100%]` (`docs/DOCS_REFERENCE_MAP.md#L47`)
- **Doc ranges read (`2026-11-30` crawl):**
  - `code.claude.com/docs/en/sessions.md#L1-L249` (`#L9-L47`, `#L120-L150`, `#L170-L185` cited)
  - `code.claude.com/docs/en/how-claude-code-works.md#L1-L15`, `#L65-L115` (`#L75-L90` cited; diagram `session-continuity_us6nuo.svg` at `#L87`)
  - `code.claude.com/docs/en/agent-sdk/sessions.md#L1-L94` (`#L15-L80`, `#L81-L94` cited)
  - `code.claude.com/docs/en/agent-sdk/python.md#L1-L60`, `#L215-L255`, `#L315-L375`, `#L690-L725` (`#L33-L49`, `#L222-L244`, `#L317-L371`, `#L697-L718` cited)
  - `code.claude.com/docs/en/agent-sdk/typescript.md#L1-L15`, `#L265-L415` (`#L298-L369` cited)
  - `code.claude.com/docs/en/best-practices.md#L1-L15`, `#L275-L320` (`#L283-L300` cited)

### Grounding Plan

| Bullet ID | Where taught | Grounding doc lines / exam pattern |
| :--- | :--- | :--- |
| `K1` | `mechanism.0`, `demo.examples.1`, `demo.prompt`, `demo.extraPrompts.0` (+ `demo.docFigures.0`) | `code.claude.com/docs/en/sessions.md#L9-L47`, `#L120-L150` (`claude -n <name>`, `/rename <name>`, `claude --resume <name>`, `/resume <name>`, non-resumable default display name `my-app-3f`); `code.claude.com/docs/en/agent-sdk/sessions.md#L15-L80` (`ResultMessage.session_id`, `resume`); `code.claude.com/docs/en/agent-sdk/python.md#L330`; `code.claude.com/docs/en/agent-sdk/typescript.md#L349`; `code.claude.com/docs/en/how-claude-code-works.md#L75-L90` (`#L87` diagram); CSV `K1` |
| `K2` | `mechanism.1`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0` (+ `demo.docFigures.0`) | Version drift grounded in `code.claude.com/docs/en/sessions.md#L170-L185` (`--fork-session` + `--resume`, `/branch` copying transcript with new session ID while keeping original intact, concurrent resume interleaving warning); `code.claude.com/docs/en/how-claude-code-works.md#L83-L89` (`#L87`); `code.claude.com/docs/en/agent-sdk/sessions.md#L31`, `#L73-L79`; `code.claude.com/docs/en/agent-sdk/python.md#L222-L244` (`fork_session()`), `#L357` (`fork_session=True`); `code.claude.com/docs/en/agent-sdk/typescript.md#L325` (`forkSession: true`); CSV `K2` |
| `K3` | `mechanism.2`, `demo.examples.0`, `demo.examples.1`, `demo.prompt`, `demo.extraPrompts.0` | `code.claude.com/docs/en/sessions.md#L27`, `#L39-L41` (passing a follow-up prompt on `claude --resume <session> "..."`; resumed session loads saved transcript history rather than disk diffs); `code.claude.com/docs/en/agent-sdk/sessions.md#L7`, `#L67`; CSV `K3` (`guideQuote`) |
| `K4` | `mechanism.3`, `demo.examples.0`, `demo.examples.1`, `demo.extraPrompts.0`, `demo.extraPrompts.1` | `code.claude.com/docs/en/agent-sdk/sessions.md#L87` (passing extracted analysis output, decisions, and file diffs into a fresh session's prompt rather than relying on resume); `code.claude.com/docs/en/best-practices.md#L287`, `#L297` (`/clear` + fresh prompt incorporating what was learned); `code.claude.com/docs/en/agent-sdk/python.md#L35` (`query()` fresh by default); CSV `K4` |
| `S1` | `mechanism.0`, `mechanism.4`, `demo.examples.1`, `demo.prompt` | `code.claude.com/docs/en/sessions.md#L17`, `#L134-L150` (`claude -n`, `/rename`, `claude --resume <name>` across work sessions); `code.claude.com/docs/en/best-practices.md#L299`; CSV `S1` |
| `S2` | `mechanism.1`, `mechanism.4`, `demo.examples.2`, `demo.examples.3`, `demo.prompt`, `demo.extraPrompts.0` (+ `demo.docFigures.0`) | `code.claude.com/docs/en/sessions.md#L170-L185`; `code.claude.com/docs/en/agent-sdk/sessions.md#L73-L79`; `code.claude.com/docs/en/agent-sdk/python.md#L222-L244`, `#L357` (`fork_session=True` / `fork_session()`); `code.claude.com/docs/en/agent-sdk/typescript.md#L325`; CSV `S2` |
| `S3` | `mechanism.3`, `mechanism.4`, `demo.examples.0`, `demo.examples.1`, `demo.prompt`, `demo.extraPrompts.0`, `demo.extraPrompts.1` | `code.claude.com/docs/en/agent-sdk/sessions.md#L17-L22`, `#L87`; `code.claude.com/docs/en/best-practices.md#L287`, `#L297`; CSV `S3` |
| `S4` | `mechanism.2`, `mechanism.4`, `demo.examples.0`, `demo.examples.1`, `demo.prompt`, `demo.extraPrompts.0` | `code.claude.com/docs/en/sessions.md#L27`; CSV `S4` (targeted delta re-analysis prompt naming changed files and edits) |

### Upgrade Notes

- **Inline code in `mechanism` (5/5 steps, EN + VI):** Refined all 5 `mechanism` steps to strict Definition Anatomy (full technical definition → keyword anatomy → failure mode/trade-off, 65–72 words per EN `p`, zero `**bold**` outside backticks) and paired every step `0..4` in both `en` and `vi` with focused 6–10 line snippets: Step 0 (`bash`, `claude -n` / `claude --resume <name>` + `ResultMessage.session_id` resume for `-p`/SDK runs), Step 1 (`python`, `ClaudeAgentOptions(resume=baseline_id, fork_session=True)` and `fork_session()`, cross-referencing CLI `--fork-session` and TS `forkSession: true`), Step 2 (`bash`, intact `--resume` vs targeted delta re-analysis prompt naming modified files), Step 3 (`markdown`, structured summary passed to a fresh `claude -n` / `/clear` / `query()` session when tool results are stale), and Step 4 (`python`, `pick_session_mode()` decision logic across the four continuation modes).
- **Official `demo.docFigures`:** Added `session-continuity_us6nuo.svg` (`code.claude.com/docs/en/how-claude-code-works.md#L87`) with verbatim `src`, verbatim `alt`, and bilingual EN/VI `caption` (zero `**` outside backticks).
- **2026-11-30 `refs[]` & `DOCS_REFERENCE_MAP.md#L47`:** Normalized all 12 `refs[].doc` paths to `code.claude.com/docs/en/...`; updated shifted line ranges in `sessions.md` (`#L9-L47`, `#L120-L150`, `#L170-L185`), `agent-sdk/sessions.md` (`#L15-L80`), `agent-sdk/python.md` (`#L33-L49`, `#L317-L371`, `#L697-L718`), `agent-sdk/typescript.md` (`#L298-L369`), and `best-practices.md` (`#L283-L300`), added `how-claude-code-works.md#L75-L90`, verified every `source_url`, and updated `docs/DOCS_REFERENCE_MAP.md#L47`.
- **Validation:**
  - `/opt/homebrew/bin/python3 scripts/validate_content.py ccarf/session-state-resumption --strict` → `VALIDATED OK: 1 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 scripts/sync_manifest.py` → `Synced manifest.json (160 labs)`
  - `/opt/homebrew/bin/python3 scripts/validate_content.py` → `VALIDATED OK: 160 labs checked, 0 errors`
  - `/opt/homebrew/bin/python3 -m unittest discover -s tests` → `Ran 41 tests in 1.091s` (`OK`)

## Đợt 02 · D3 Claude Code Configuration & Workflows · 01/12/2026

### 2.A · 3.1 · `claude-md-hierarchy`

R1–R3. Baseline strict có 12 lỗi. CSV dòng 80 có 4 Knowledge và 4 Skills; lấy tiêu đề và toàn bộ guideQuote bằng parser. Grounding plan lập trước khi sửa JSON. Các dòng dưới đây thuộc `code.claude.com/docs/en/memory.md`.

| ID | Vị trí dạy | Dòng nguồn / tình huống đề |
|---|---|---|
| K1 | mechanism.0, demo.prompt | L49–66, L94–96. Cây user/project/package; phân biệt lúc bắt đầu và khi đọc file con. |
| K2 | mechanism.1, demo.examples.0–1 | L53–66. Team nhận file qua git; file ở home chỉ dành cho user. |
| K3 | mechanism.2, demo.prompt | L86–90, L94–96. Hai package dùng đường dẫn tương đối tính từ file chứa import. |
| K4 | mechanism.3, demo.prompt | L104–112. Ba file Markdown theo chủ đề, rule không có paths được nạp lúc bắt đầu. |
| S1 | mechanism.1, demo.examples.0–1 | L53–66, L334–340 và tình huống thành viên mới. Tìm chỉ dẫn trong home, chuyển đúng quy ước chung vào file project được commit. |
| S2 | mechanism.2, demo.examples.2–3, demo.prompt | L86–96, exam 3.1 S2. Chọn riêng chuẩn API và chuẩn giao diện theo phạm vi của hai maintainer. |
| S3 | mechanism.3, demo.prompt | L104–112, exam 3.1 S3. Phân ba quy ước chung vào testing.md, api-conventions.md và deployment.md. |
| S4 | mechanism.4, demo.prompt, demo.extraPrompts.0 | L60–66, L326–340. So sánh hai checkout, giải thích entry trong /memory, kiểm file nạp ban đầu bằng /context all và nhận biết thông báo Loaded của package. |

- R4–R6. Dựng lại sơ đồ song ngữ để thể hiện hai thời điểm nạp. Hai package chọn hai file chuẩn khác nhau; demo Bash tạo hai checkout sạch ở cùng commit và một file riêng `CLAUDE.local.md` được gitignore ở checkout của tác giả. Ví dụ thành viên mới thiếu quy ước ở home được dạy riêng trong mechanism.1 và demo.examples.0–1. Ví dụ 4–5 hướng dẫn so sánh hai phiên và nêu kết quả chờ đợi.
- Nguồn và hình. Không có markdown image trong `memory.md` hoặc `overview.md`. Diagram chính thức trong `features-overview.md#L206` được chép đúng URL và alt, đối chiếu L190–192 và L221. Caption EN/VI nêu điều kiện nạp package con. Đợt 6 cần mở rộng map sang `memory.md#L104-L112`, `#L326-L340` và `features-overview.md#L190-L221`. Đề nêu /memory để xác minh đã nạp; mirror phân biệt danh sách vị trí có thể chưa tồn tại, danh sách startup tại /context all, và dòng Loaded cho CLAUDE.md nạp sau. Đề nghị chú thích drift S4 tại map. Managed policy và CLAUDE.local.md được nêu bên cạnh ba phạm vi của đề.
- R7. Đã đọc stem, từng lựa chọn và lý do, concept, terms, takeaway EN/VI của cả hai câu. `cca2-028` giữ D; sửa opts/opts_vi[3], why_en/why[3], concept_en/concept, takeaway_en/takeaway và terms[0] để phân biệt tên gọi @import trong CSV với cú pháp @path và điểm gốc của relative path. `cca2-029` giữ B; sửa q/q_vi, opts/opts_vi[1,3], các rationale EN/VI, concept và takeaway EN/VI cùng terms. Câu hỏi tập trung vào file lúc launch, đáp án dùng /memory và /context all; thay distractor biến môi trường tự đặt bằng git ls-files. Ghi rõ dòng Loaded cho file thư mục con.
- R8. Strict `VALIDATED OK: 1 labs checked, 0 errors`; `git diff --check` đạt. Đã chạy demo Bash: hai repo có cùng HEAD, working tree sạch, file team và ba rule trùng nhau, hai import mỗi checkout trỏ đúng file và đoạn chuẩn riêng, chỉ checkout tác giả có CLAUDE.local.md. Kiểm exact CSV title và guideQuote, 5 snippet song ngữ khớp, mỗi snippet 3–12 dòng, số nhãn SVG khớp bản dịch và figure khớp dòng nguồn. Kiểm offline xác nhận fixture; màn hình /memory, /context all và thông báo Loaded được đối chiếu mirror.

### 2.B · 3.2 · Create and configure custom slash commands and skills

R1–R3. CSV dòng 87, 4 Knowledge + 5 Skills. Baseline strict 13 lỗi. Tệp nguồn dưới `code.claude.com/docs/en/`.

| ID | Đoạn hoặc thao tác học viên thấy | Nguồn |
|---|---|---|
| K1 | mechanism.0 và cặp ví dụ 0–1 so đường dẫn command nhóm/cá nhân | claude-directory.md#L23-L33, #L65-L67; skills.md#L81-L101 |
| K2 | mechanism.2–4, demo.prompt dựng SKILL.md có frontmatter | skills.md#L241-L262 |
| K3 | mechanism.2 hỏi một package cụ thể và nhận tóm tắt có đường dẫn | skills.md#L460-L464, #L480-L493 |
| K4 | mechanism.1 đặt tên riêng cho bản cá nhân | skills.md#L81-L101, #L122-L129 |
| S1 | mechanism.0 tạo và commit file command, đối chiếu clone | claude-directory.md#L23-L33, #L65-L67 |
| S2 | mechanism.2 và demo.prompt đưa lần khảo sát dài vào Explore, yêu cầu trả về bằng chứng ngắn | skills.md#L460-L464, #L480-L493 |
| S3 | mechanism.3 và ví dụ 2–3 đối chiếu Read được cấp trước, Edit vẫn theo policy ngoài danh sách, disallowed-tools loại tool khỏi phiên dùng skill | skills.md#L252-L261, #L376-L380 |
| S4 | mechanism.4 và demo.prompt đối chiếu autocomplete, gọi rỗng và gọi có tên | skills.md#L252-L254, #L323-L336, #L395-L401 |
| S5 | mechanism.1 và hình L206 đặt quy ước chung vào CLAUDE.md, quy trình theo nhu cầu vào skill | skills.md#L7-L9, #L229-L239; features-overview.md#L190-L206 |

Rà hình. skills.md và overview.md không có hình Markdown. features-overview.md#L206 có sơ đồ chính thức về thời điểm nạp CLAUDE.md, skill và subagent, phù hợp cho S2/S5.

R4–R6. 5 bước EN/VI có code 3–12 dòng. Demo tạo repo tạm, package `billing` và skill `review-package`; đối chiếu tên trống với tên hợp lệ. Đã thay biểu đồ cũ vốn ngụ ý hint bắt nhập và danh sách cấp trước chặn mọi tool khác. Hình chính thức từ `features-overview.md#L206` có nguyên URL và alt.

R7. Đọc stem, cả bốn lựa chọn và lời giải, concept, terms và takeaway EN/VI cho 3 ID. `cca1-031` giữ câu hỏi và đáp án A, sửa hai lời giải mỗi ngôn ngữ và concept để làm rõ phải commit và command-file là một định dạng còn hỗ trợ. `cca2-030` sửa topic, stem, lựa chọn A, toàn bộ lời giải, concept, terms và takeaway để C đúng cho việc cấp trước Read/Grep/Glob. `cca2-031` sửa stem, lựa chọn B, hai lời giải đầu, concept, hai term và takeaway để hỏi đúng autocomplete. Đáp án vẫn là A. Tham số vị trí bắt đầu từ $0 và placeholder theo chỉ số thiếu đối số được giữ nguyên theo `skills.md#L323-L336`.

R8. Strict riêng: `VALIDATED OK: 1 labs checked, 0 errors`. Kiểm thực hành offline: chạy đoạn command trong repo Git tạm rồi clone và đọc lại đúng file. Chạy đoạn Bash demo tới trước khi mở Claude Code; kiểm YAML qua Ruby Psych, tham số có tên với hai đầu vào, nhánh trả usage, file entry/import thật ở package billing, hai trường cấp/loại tool. Kiểm 5 cặp code EN/VI, số text node của biểu đồ, 4 lựa chọn/4 lời giải mỗi ngôn ngữ và chỉ số đáp án cho cả ba câu. Các kết quả về autocomplete, permission và đầu ra Explore dựa trên mirror; thử nghiệm offline không chạy inference.

Đợt 6: bổ sung claude-directory.md#L23-L33, #L65-L67, skills.md#L7-L9, #L122-L129, #L241-L262, #L323-L336, #L376-L380, #L460-L493, features-overview.md#L190-L206. Giữ bằng chứng tài liệu cho hành vi hiện tại. Đánh dấu S3/S4 là cách diễn đạt đề đối với hạn chế/quyền cấp trước và gợi ý/hành vi thiếu tham số. Mirror ưu tiên personal hơn project khi hai skill trùng tên; tên riêng giúp giữ cả hai lệnh.

### 2.C · 3.3 · Apply path-specific rules for conditional convention loading

R1–R3. CSV dòng 95, 3 Knowledge + 3 Skills. Baseline strict 10 lỗi. Bảng grounding được ghi trước khi sửa lab. Bản đồ đánh dấu Docs 100%; ví dụ về vị trí tệp dùng đúng hai glob của CSV.

| ID | Đoạn hoặc ví dụ học viên thấy | Nguồn và dòng |
|---|---|---|
| K1 | Bước 1–2, đối chiếu file Markdown chứa quy ước chung với YAML frontmatter của terraform.md | code.claude.com/docs/en/memory.md#L104-L120, #L137-L145 |
| K2 | Bước 1–2, 4 và bảng 4 kết quả, phân biệt quy ước nạp lúc khởi động và khi công cụ truy cập file | memory.md#L106-L123 |
| K3 | Bước 3, cặp ví dụ về quy ước test nằm cạnh code ở hai package | memory.md#L110-L116, #L123-L131; CSV 3.3 K3 |
| S1 | Tạo rule terraform.md, đối chiếu đường dẫn terraform/network/main.tf với project root | memory.md#L116-L131, #L137-L145; CSV 3.3 S1 |
| S2 | Tạo rule testing.md, phân loại hai file .test.tsx và một file component trong bảng | memory.md#L116-L131; CSV 3.3 S2 |
| S3 | Quyết định giữa sao chép CLAUDE.md ở nhiều thư mục và một rule testing.md khi bổ sung package | memory.md#L104-L110, #L123-L131; CSV 3.3 K3/S3 |

R4–R6. Tên EN đúng cột task CSV; guideQuote nguyên văn từ exam_scope. Đã thay bốn bước EN/VI, thêm một rule chung, hai file Markdown với frontmatter hợp lệ và bảng phân loại file. Demo Python tạo repo mẫu tạm thời, ghi hai rule và kiểm hai glob cục bộ. Đã rà memory.md và overview.md: không có hình Markdown hay img chính thức. Đã sửa SVG và aria EN/VI của lab để phân biệt truy cập file với chỉ mở file trong IDE và bỏ khẳng định chi phí token tuyệt đối. Ref dùng source_url ở memory.md#L3 và range #L104-L145; range của map hiện tại đủ. Drift: CSV dùng “editing”, mirror #L116-L123 ghi Read/Write/Edit và Bash read đủ điều kiện, chẳng hạn head trên một file; project base là thư mục chứa .claude. Không suy ra tự gỡ rule đã nạp khi chuyển file.

R7. Đã đọc stem, mọi lựa chọn và lời giải, concept, glossary và takeaway EN/VI của cả ba câu. Giữ các đáp án theo thứ tự zero-based: cca1-033 [0], cca2-032 [1,3], cca2-033 [2].
- cca1-033: sửa why[0]/why_en[0], concept/concept_en và terms; glob xác định việc nạp hướng dẫn, còn YAML frontmatter của rule khai báo paths.
- cca2-032: sửa opts[3]/opts_vi[3], why[3–4]/why_en[3–4], concept/concept_en và terms. Ví dụ bắt đầu từ phiên mới, có thể kích hoạt khi đọc; loại bỏ giải thích sai rằng allowed-tools của skill chặn tool khác.
- cca2-033: sửa opts[2]/opts_vi[2], why[2]/why_en[2], concept/concept_en và terms. Một file .tf khớp có thể kích hoạt rule khi đọc; rule chung nạp lúc khởi động với cấu hình dự án được bật.

R8. `VALIDATED OK: 1 labs checked, 0 errors`; chạy nguyên văn demo Python rồi đối chiếu từng dòng stdout với bảng EN và VI. Kết quả lần lượt là terraform/network/main.tf → terraform.md, packages/ui/Button.test.tsx → testing.md, apps/web/Login.test.tsx → testing.md, packages/ui/Button.tsx → không kích hoạt rule nào trong hai rule theo đường dẫn. Kiểm hai glob nguyên vẹn trong frontmatter và rich() ở cả hai bản, 4/4 snippet mỗi ngôn ngữ dài 3–12 dòng, số nhãn SVG khớp bản dịch, diff --check đạt. Kiểm cục bộ đối chiếu glob, không chạy phiên Claude Code thật.

### 2.D · 3.4 · Determine when to use plan mode vs direct execution

R1–R3. CSV dòng 100, 4 Knowledge + 4 Skills. Baseline strict 12 lỗi. Bảng grounding ghi trước khi sửa lab. Nguồn dưới đây thuộc `code.claude.com/docs/en/`.

| ID | Đoạn hoặc ví dụ học viên thấy | Nguồn và dòng |
|---|---|---|
| K1 | Bước 1, chọn chiến lược cho 45+ file và hai phương án tích hợp | permission-modes.md#L193-L205, common-workflows.md#L186-L190; CSV 3.4 K1 |
| K2 | Bước 2, một điều kiện trong một hàm đã biết | common-workflows.md#L48-L56, #L74-L86; CSV 3.4 K2 |
| K3 | Bước 1 và 4, giữ nguyên source trong lúc khảo sát, duyệt kế hoạch trước khi sửa | permission-modes.md#L193-L213 |
| K4 | Bước 3, context riêng của Explore và bản tóm tắt | sub-agents.md#L7-L11, #L19-L48; common-workflows.md#L192-L196 |
| S1 | So sánh adapter với thay từng caller rồi quyết định cách bắt đầu | CSV 3.4 S1 (quy mô 45+ trong ví dụ); permission-modes.md#L42-L46, #L193-L201 |
| S2 | Chọn thực thi trực tiếp cho kiểm tra ngày và đối chiếu test biên | CSV 3.4 S2; common-workflows.md#L74-L86 |
| S3 | Giao Explore truy vết call site, chỉ trả file, phụ thuộc và ngoại lệ | sub-agents.md#L7-L11, #L19-L40; common-workflows.md#L192-L196 |
| S4 | Đọc kết quả, chọn phương án, duyệt và sửa trong phạm vi đã chốt | permission-modes.md#L205-L213; CSV 3.4 S4 |

R4–R6. Tên EN và guideQuote lấy từ CSV qua exam_scope. Bốn bước EN/VI có snippet 3–12 dòng. Fixture tạo 45 caller dùng tham số mặc định và ba caller có retry/timeout riêng, hai client cục bộ và một hàm kiểm tra ngày. Demo có prompt giao Explore khảo sát trước, báo cáo tối đa năm dòng, trình kế hoạch để người học duyệt. Tách Explore chỉ đọc khỏi Plan subagent mà plan mode cũng có thể dùng. Bước 4 dùng đúng tùy chọn duyệt sửa thủ công; duyệt kế hoạch làm phiên thoát plan mode. Sửa mũi tên SVG để đi từ kế hoạch đã duyệt đến bước sửa. Đã quét permission-modes.md, common-workflows.md, sub-agents.md và overview.md, không có hình Markdown/img chính thức. Rà source_url #L3 của cả ba doc. Đợt 6: bổ sung common-workflows.md#L186-L196 và sub-agents.md#L7-L48 vào map; giữ permission-modes.md#L42-L46, #L193-L213. Quy mô 45+ và cách chọn trong từng tình huống là ví dụ từ CSV, nên cân nhắc nhãn Docs Nền + Pattern Đề.

R7. Đã đọc stem, toàn bộ lựa chọn, lời giải, concept, terms và takeaway EN/VI. Giữ đáp án zero-based cca1-032 [0], cca2-034 [2], cca2-035 [0].
- cca1-032: sửa why/why_en[1], tập trung vào các phụ thuộc ảnh hưởng tới ranh giới service; bỏ yêu cầu phải biết toàn bộ đồ thị phụ thuộc trước.
- cca2-034: sửa why/why_en[0–2], terms[3], takeaway/takeaway_en. Ngữ cảnh khám phá nằm riêng; transcript có thể được giữ để resume (sub-agents.md#L607-L621). Lệnh /compact nhận chỉ dẫn trọng tâm (commands.md#L7), nhưng tóm tắt những chi tiết đã đi vào phiên.
- cca2-035: sửa q/q_vi, opts/opts_vi[0,2,3], why/why_en[0–1]. Chuyển thời điểm câu hỏi tới lúc chờ duyệt để diễn đạt đúng tùy chọn “Yes, manually approve edits”; sau khi duyệt không cần thao tác thứ hai để thoát plan mode.

R8. Strict `VALIDATED OK: 1 labs checked, 0 errors`; diff --check đạt. Chạy nguyên văn fixture Bash: 48/48 kết quả đạt trước và sau khi chuyển 45 caller dùng mặc định. Thử đổi luôn ba caller đặc biệt: TypeError ở tham số retries. Chạy nguyên văn ba assertion của bài ngày: phát hiện lỗi ban đầu và cả ba đạt khi dùng start <= end. Kiểm độ dài 4/4 snippet mỗi ngôn ngữ, số nhãn SVG và bản dịch khớp. Đây là kiểm tra hành vi fixture cục bộ; prompt và bước duyệt được đối chiếu mirror, chưa chạy phiên Claude Code có xác thực.

### 2.E · 3.5 · iterative-refinement

R1–R3 trước khi sửa. CSV dòng 107 có 4 Knowledge + 5 Skills. Strict baseline 13 lỗi. Hai nguồn mapped và hai overview (`code.claude.com/docs/en/overview.md`, `platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview.md`) không có ảnh Markdown, thẻ img hoặc URL Cloudinary. Giữ sơ đồ chẩn đoán EN/VI sẵn có.

| ID | Đoạn hoặc ví dụ học viên thấy | Nguồn |
|---|---|---|
| K1, S1 | mechanism.0 và demo.examples.0–1: ba cặp mã vùng trước/sau chuẩn hóa, có null | claude-prompting-best-practices.md#L52-L60; số lượng 2–3 theo CSV 3.5 |
| K2, S2 | mechanism.1 và demo.prompt: khai báo contract trước, chạy kiểm tra ca thường, biên và ngưỡng thời gian trước/sau sửa | best-practices.md#L134-L153; test trước và chỉ tiêu cụ thể theo CSV 3.5 |
| S4 | mechanism.2 và demo.prompt: gửi lại input null cùng expected/actual, chạy lại cả suite | best-practices.md#L134-L153; ca migration theo CSV 3.5 |
| K3, S3 | mechanism.3 và demo.examples.2–3: phỏng vấn về invalidation và cache failure, chọn chính sách từ hai câu trả lời | best-practices.md#L89-L91; tình huống cache theo CSV 3.5 |
| K4, S5 | mechanism.4 và demo.examples.4–7: trim/lookup chung một phản hồi, sửa log và docstring lần lượt, mỗi lượt có kiểm chứng | exam pattern, CSV 3.5 K4/S5 |

Đợt 6: đề xuất đổi nhãn `[Docs 100%]` thành `[Docs Nền + Pattern Đề]` cho quy tắc gộp/tách feedback. Bổ sung best-practices.md#L89-L91 cho interview, giữ #L134-L153 cho vòng kiểm chứng.

R7. Đã đối chiếu EN/VI của stem, từng option và lời giải, concept, thuật ngữ, takeaway. `cca2-036` giữ đáp án D; sửa `q`, `q_vi`, `why`, `why_en`, `terms`: worker commit từng dòng nhưng chỉ checkpoint sau cả batch, nên khi hết thời gian giữa chừng có thể phát lại phần đã commit. Bỏ giả định statement timeout trong một transaction làm ghi dở dang. `cca2-037` giữ đáp án B; sửa distractor đầu trong `why`, `why_en` để nêu thiếu kiểm tra regression chạy được, thay nhận định thiếu căn cứ về hành vi tự bảo vệ quyết định của agent.

R8. Strict `VALIDATED OK: 1 labs checked, 0 errors`, `git diff --check` sạch cho lab. Trích và chạy nguyên Python từ JSON. RED in `input=null expected=null actual="NONE"`; GREEN đạt ba cặp giá trị và 10.000 bản ghi trong ngân sách 1 giây (đo trên máy tại chỗ, 0,0008s). Mẫu interview gắn hai câu trả lời với invalidation sau commit và fallback trong outage. Cặp trim/lookup dùng chung đầu vào “ cal ”, hai lỗi log/docstring có phép kiểm riêng. S1–S5 đều có tình huống đầu vào, quyết định và kết quả quan sát được ở hai ngôn ngữ; phần hội thoại cache là ví dụ mô phỏng.

### 3.6 · cicd-integration

Baseline R1–R2 ngày 01/12/2026: strict trả 13 lỗi. CSV L115–122 có 4 K và 5 S. Đã quét hình trong headless.md, github-actions.md, best-practices.md và overview.md của Claude Code; không có hình Markdown/Cloudinary phù hợp.

| ID | Vị trí và thao tác dự kiến | Nguồn trong mirror / exam pattern |
|---|---|---|
| K1 | mechanism.0, demo.prompt — đưa diff từ stdin vào job dùng print mode, kiểm exit status | headless.md#L11-L25, #L94-L96 |
| K2 | mechanism.1, demo.prompt — tách envelope khỏi object, xử lý thiếu structured_output | headless.md#L98-L110 |
| K3 | mechanism.2, demo.extraPrompts.0 — ghi tiêu chí review, quy tắc test và fixture vào CLAUDE.md | headless.md#L23-L25, github-actions.md#L162-L164 |
| K4 | mechanism.3 — phân biệt ngữ cảnh phiên sinh test và phiên review mới | headless.md#L231-L237, best-practices.md#L343-L354 |
| S1 | mechanism.0, demo.prompt — chạy lệnh CI không tương tác với diff đầu vào | headless.md#L11-L21, #L94-L96 |
| S2 | mechanism.1, demo.prompt — truyền nội dung schema, xác thực field và tọa độ diff trước khi tạo comment | headless.md#L98-L110, github-actions.md#L39-L44; bộ chuyển đổi cục bộ minh họa mục tiêu thi |
| S3 | mechanism.4, demo.prompt — ghép diff mới với danh sách cũ, dùng ID ổn định và danh sách comment đã đăng để kiểm tra chạy lại | exam pattern CSV L120; headless.md#L94-L110 cho input/output |
| S4 | mechanism.2, demo.extraPrompts.0 — cung cấp test thực và fixture cho phiên sinh test, tìm hành vi đã bao phủ rồi chạy ca biên còn thiếu | exam pattern CSV L121; github-actions.md#L162-L164 cho project context |
| S5 | mechanism.2, demo.extraPrompts.0 — chọn ca biên có thể phát hiện sai phí theo quy tắc ở CLAUDE.md, dùng factory chung | github-actions.md#L162-L164, tiêu chí/fixture cụ thể là exam pattern CSV L122 |

Đợt 6: bổ sung các range nói trên, đặc biệt headless.md#L108-L110 cho structured_output và trường hợp thiếu dữ liệu; đề xuất nhãn Docs Nền + Pattern Đề vì quy trình phân loại finding sau commit và chọn ca test chưa có đến từ CSV.

R7. Đối chiếu đủ stem, đáp án, distractor, lời giải, thuật ngữ và takeaway EN/VI của cả 3 câu. `cca1-046` giữ nguyên, đáp án `-p` đúng với log chờ tương tác. `cca2-038` sửa opts[3], opts_vi[3], why_en/why[0,1,3], terms: CLAUDE.md được tự nạp trong lượt CI thông thường, --bare bỏ qua; review độc lập giảm nguy cơ lặp lại giả định cũ, verdict là kết luận review. `cca2-039` sửa why_en/why[2], concept_en/concept, takeaway_en/takeaway, terms cho --json-schema: kết quả trong structured_output, field có thể thiếu, kiểm tra trước khi dùng. Giữ nguyên các đáp án.

R8. Strict riêng trả `VALIDATED OK: 1 labs checked, 0 errors`. Chạy Bash trích trực tiếp từ lab: empty-fee được sửa ở dòng 2–3, free-threshold còn tồn tại dòng 4, pickup-fee mới ở dòng 6. Lần đầu tạo đúng một comment ở fees.py:6, lần chạy lại tạo 0. Kiểm tra 17 envelope/finding lỗi (gồm JSON hỏng, field thiếu, dòng ngoài diff, ID trùng); dừng trước khi xuất comment. Danh sách rỗng hợp lệ. CLI mô phỏng xác nhận các flag, nội dung schema, diff/tiêu chí/finding cũ, exit code lỗi và phiên độc lập. Test 6000 cent đạt; test mới đúng 5000 cent bắt lỗi `500 != 0`, sửa phép so sánh `>` thành `>=` rồi chạy lại cả hai test đạt. Dùng fixture ghi sẵn và danh sách comment cục bộ; chưa gọi dịch vụ Claude hay đăng comment thật.

### Checkpoint D3 · 01/12/2026

| Lab | Kiểm chứng nội dung | Trang nguồn đã mở từ learn.html |
|---|---|---|
| 3.1 | Hai checkout cùng commit; đường dẫn import của từng package và phạm vi file cá nhân | How Claude remembers your project · HTTP 200 |
| 3.2 | Clone repo có command chung; fixture có skill nhận tên package và hai file để Explore tìm | Explore the .claude directory · HTTP 200 |
| 3.3 | Đối chiếu bốn file với hai glob; hai file test ở hai package nhận cùng rule | How Claude remembers your project · HTTP 200 |
| 3.4 | 48 caller vượt qua các assertion trước và sau migration theo giai đoạn; test ngày phát hiện ca lỗi và xác nhận bản sửa | Choose a permission mode · HTTP 200 |
| 3.5 | Ca null ghi rõ expected/actual; bản sửa vượt ba ca giá trị và phép kiểm 10.000 bản ghi | Prompting best practices · HTTP 200 |
| 3.6 | Fixture CI phân loại finding theo diff, đối chiếu ID đã đăng; ca biên 5.000 phát hiện lỗi mà test cũ bỏ sót | Run Claude Code programmatically · HTTP 200 |

Trên Chrome, đã chuyển EN/VI cho sáu bài và so đoạn giải thích, snippet, nhãn sai/đúng, ví dụ và danh sách nguồn với dữ liệu lab. Hai hình chính thức trong bài 3.1 và 3.2 đều tải thành công. Kiểm chứng CLI tương tác dựa trên mirror. Demo chạy offline; chưa dùng tài khoản Claude để chạy một phiên tương tác hoặc đăng comment lên PR thật.

Đã đối chiếu 23 Knowledge + 26 Skills và 16 câu hỏi liên kết. Chỉnh nội dung EN/VI của 15 câu; đáp án giữ nguyên. Với cca2-028, đường dẫn import trong đáp án tính từ api/CLAUDE.md theo cấu trúc thư mục ngay trong câu hỏi. Review độc lập còn đối chiếu trường paths của skill ở skills.md#L264 với việc nạp rule trong cca1-033, chỉnh ví dụ đọc danh sách /memory và đồng bộ chính sách miễn phí cho đơn rỗng, đơn tự nhận và đơn đạt ngưỡng ở mọi fixture CI. Các khác biệt giữa đề và phiên bản docs, cùng range cần đồng bộ ở Đợt 6, được ghi trong từng task phía trên.

Strict D3: 6 lab, 0 lỗi; validator thường: 160 lab, 0 lỗi; unit test: 41 test, OK. Manifest đã đồng bộ và đối chiếu với cả sáu lab.

## Đợt 03 · D4 Prompt Engineering & Structured Output · 01/12/2026

### 3.A · 4.1 · explicit-criteria-precision

| Mục CSV | Vị trí dự kiến | Chứng cứ |
|---|---|---|
| K1, K2, S1 | Bước 1–2, so cùng diff theo hai prompt và quyết định báo/bỏ | claude-prompting-best-practices.md#L35-L44; câu mẫu là tình huống đề |
| S3 | Bước 2, phân mức theo hành vi và ví dụ code | develop-tests.md#L64-L67; rubric minh họa của bài |
| K3, S2 | Bước 3–4, bảng nhãn từng category và quyết định tạm dừng/mở lại | develop-tests.md#L11-L44; cách khôi phục niềm tin thuộc exam pattern 4.1 |

### 3.B · 4.2 · few-shot-consistency

| Mục CSV | Vị trí dự kiến | Chứng cứ |
|---|---|---|
| K1, S2 | Bước 1, định dạng finding, bộ ví dụ review | increase-consistency.md#L11-L21 |
| K2, S1, S3 | Bước 2, ví dụ có bằng chứng và lựa chọn đối chứng | claude-prompting-best-practices.md#L52-L64; số 2–4 thuộc đề |
| K3 | Bước 4, chấm ca giữ lại | develop-tests.md#L39-L57; phép thử transfer thuộc mục tiêu đề |
| K4, S4, S5 | Bước 3–4 và prompt extraction có hai layout, lượng gần đúng, bản thiếu dữ liệu | claude-prompting-best-practices.md#L52-L64; chính sách trích xuất là fixture của bài |

**R7, 4.1.** Đọc stem, tất cả lựa chọn, lời giải, thuật ngữ và takeaway EN/VI của cca2-040 (C), cca2-041 (B/D). Giữ đáp án. Sửa lời giải về ngưỡng tự báo chưa hiệu chuẩn, tránh khẳng định rubric bảo đảm precision hoặc việc tắt category tức khắc khôi phục lòng tin. Rubric severity và chính sách tạm ngừng là ví dụ theo CSV. Range cho Đợt 6: develop-tests.md#L64-L67 chứng minh chấm theo rubric cụ thể.

**R7, 4.2.** Đối chiếu cca2-042 (A), cca2-043 (D) ở cả hai ngôn ngữ. 042 làm rõ tăng token budget không giải quyết chuẩn hóa lượng mơ hồ. 043 sửa diễn giải và takeaway cho phép kiểm khả năng vận dụng trên layout chưa dùng. Đề lấy 2–4 ví dụ; docs hướng dẫn về tính đại diện, đa dạng và thẻ XML. Mỗi bộ review/extraction trong bài có ba ví dụ, mỗi ví dụ nêu bằng chứng cho quyết định.

**R8, 4.1.** Demo Python replay dữ liệu gán nhãn, nhóm documentation đạt 1/4 ở baseline, tạm dừng làm bỏ sót L2 trong mẫu, chạy lại với rubric mới đạt 1/1 và vẫn báo lỗi logic L3. Tách số finding đúng / số báo khỏi false-positive rate trên tất cả ca âm. Bài yêu cầu thử ca chưa từng dùng trước khi áp dụng. Kết quả minh họa dùng fixture, không đo phản hồi model thật.

**R8, 4.2.** Kiểm hai prompt độc lập, mỗi prompt có ba example và ca mới; ca review thiếu test nhánh từ chối tuổi 17. Chạy Python grading fixture cho caption có số đo, bản bỏ số đo và giá trị tự bịa từ năm citation. Cả ba assertion đạt. Đáp án mẫu là kỳ vọng; chưa chạy inference thật. Mapped docs và overview prompt-engineering không có ảnh kiến trúc liên quan. Hai sơ đồ nội bộ đã đối chiếu số nhãn SVG, dịch và parse XML. Strict gộp: 2 labs checked, 0 errors.

### 3.C · 4.3 · Extraction có schema

| ID | Vị trí dạy | Nguồn |
|---|---|---|
| K1/S1 | Bước 1, demo tools, đọc block.input | define-tools.md L14–25; strict-tool-use.md, structured-outputs.md L68–80; handle-tool-calls.md L13–37 |
| K2/S2 | Bước 2, demo chọn schema theo loại tài liệu | define-tools.md L66–94, parallel-tool-use.md về disable_parallel_tool_use |
| S3 | Bước 2 và ví dụ metadata trước enrichment | define-tools.md L66–94; handle-tool-calls.md L23–37 |
| K3 | Bước 5 và fixture 40+60/105 | structured-outputs.md L16–31; kiểm nghiệp vụ theo CSV |
| K4/S4 | Bước 3, schema optional/nullable | strict-tool-use.md, CSV 4.3 |
| S5 | Bước 3, ví dụ unclear/other | enum và detail là thiết kế bài tập |
| S6 | Bước 4, ví dụ chuẩn hóa theo ngữ cảnh | CSV 4.3 S6, quy tắc ứng dụng |

### 3.D · 4.4 · Validation và retry

| ID | Vị trí dạy | Nguồn |
|---|---|---|
| K1/S1 | Bước 1–2, request sửa có source, bản trích và lỗi | handle-tool-calls.md L23–51; exam pattern |
| K2/S2 | Bước 3, fixture thiếu phụ lục | CSV 4.4, giới hạn retry theo ứng dụng |
| K3/S3 | Bước 5, tổng hợp dismissal theo detected_pattern | CSV 4.4, schema ứng dụng |
| K4/S4 | Bước 4, fixture tổng in 105 trong khi tổng tính 100 | structured-outputs.md L16–31, L128–156; field thuộc ứng dụng |

**R4–R8 (4.3).** Chọn đúng file Messages API của platform cho strict (strict-tool-use.md L9–52), lấy điều kiện chọn chính xác một tool từ parallel-tool-use.md L31–41. Không tìm thấy diagram nội dung trong các trang mapped; overview tool use chỉ có icon model. Sơ đồ lab EN/VI hiển thị tổng in 105 và reference null. Chạy Python trực tiếp từ JSON: hóa đơn 40+60 với stated_total=105 vẫn trích thành 105, tổng tính ra 100; thiếu reference, enum ngoài danh mục, other thiếu detail đều bị ứng dụng phát hiện; end_turn không có tool bị chặn. Fixture giữ call ID khi dựng follow-up nhận kết quả rồi mở enrichment. Đây là response mô phỏng, không gọi API. cca2-044 giữ key, đồng bộ schema nullable, normalization theo locale và glossary sau review; cca2-045 giữ key, nêu rõ điều kiện tắt song song và object tool_choice trong các lựa chọn. Đã rà stem, lựa chọn, lời giải, thuật ngữ và takeaway của cả hai ngôn ngữ.

**R4–R8 (4.4).** Chạy nguyên demo Python từ JSON: ngày sai định dạng được sửa một lượt, thiếu phụ lục dừng với 0 lượt, nguồn in 105 khác tổng tính 100 tạo conflict_detected=true với 0 lượt. Nhóm 2 dismissed findings của null_guard bằng Counter. Cơ chế repair có trần một lượt; phản hồi sửa được mô phỏng. Không tìm thấy hình quy trình trong hai nguồn mapped và tool-use overview; giữ sơ đồ học tập với nhánh kiểm lại đầu ra. cca2-046 giữ hai đáp án, sửa giải thích field placement là nhầm nghĩa dù đúng kiểu; cca2-047 giữ key, sửa giải thích về đọc mẫu và diễn giải số lượt bác. Cả bốn câu đã đối chiếu nguồn/CSV ở EN–VI. Strict gộp: VALIDATED OK: 2 labs checked, 0 errors. Handoff Đợt 6: bổ sung strict-tool-use.md L9–52, parallel-tool-use.md L31–41 và phân biệt một call với any trên request tắt song song.

### 3.E · 4.5 · Batch processing

R1–R3 trước khi sửa. CSV L152, baseline 12 lỗi. Nguồn batch-processing.md thuộc platform.claude.com/docs/en/build-with-claude/.

| ID | Chỗ dạy và phép kiểm | Nguồn |
|---|---|---|
| K1/S2 | Bước 2, tính ngân sách 4 + 24 = 28 và xử lý expired | batch-processing.md#L18-L48, #L75-L78; tình huống SLA trong CSV |
| K2/S1 | Bước 1, phân tuyến pre-merge và báo cáo chịu trễ | batch-processing.md#L18-L48 |
| K3 | Bước 3, theo dõi đời sống yêu cầu cần client tool result | batch-processing.md#L24-L31, #L53-L74; CSV |
| K4/S3 | Bước 4 và demo đối soát custom_id, kết quả đảo thứ tự, lên lịch lại phần thích hợp | batch-processing.md#L495-L505, #L596-L605; chia chunk theo tình huống CSV |
| S4 | Bước 5 và cặp ví dụ pilot trên dữ liệu gán nhãn | develop-tests.md#L39-L51; CSV |

### 3.F · 4.6 · Review độc lập

R1–R3 trước khi sửa. CSV L159, baseline 10 lỗi. Nguồn dưới code.claude.com/docs/en/.

| ID | Chỗ dạy và phép kiểm | Nguồn |
|---|---|---|
| K1/K2/S1 | Bước 1, chọn session mới, phân biệt fork và subagent nhận prompt riêng; gói diff, yêu cầu, test, rubric | sub-agents.md#L675-L684; best-practices.md#L343-L354; features-overview.md#L193-L206; CSV |
| K3/S2 | Bước 2–3, local pass rồi kiểm hợp đồng producer/consumer, đối soát finding trùng/mâu thuẫn | ultrareview.md#L7-L15 và exam pattern 4.6 |
| S3 | Bước 4, đối chiếu confidence với nhãn đúng/sai rồi quyết định chuyển người kiểm khi thiếu evidence | exam pattern CSV, ca gán nhãn minh họa |

**4.5 R4–R8.** Tên EN và quote trích theo CSV, đủ 8 ID và 5 cặp code inline. Fixture offline trả c/expired và d/canceled sang hold, giữ a/succeeded, tạo b-part-1 và b-part-2 với parent b cho b/errored. 4h + 24h = 28h, còn 2h dự phòng; kết quả gán nhãn của pilot là dữ liệu mô phỏng. Ảnh trong bảng giá ở batch-processing.md là icon model. Đề nghị ghi exam pattern cho cadence, cách chia chunk và pilot ở Đợt 6. Đối chiếu câu và key EN/VI: cca1-047 A thêm điều kiện báo cáo chịu chậm; cca2-048 B nêu ngân sách 36h theo cửa sổ lần gửi đầu, chưa bao hàm retry; cca2-049 C bỏ hàm ý mọi kết quả đều bị tính phí và luôn phải mất gần một ngày. Mỗi đáp án và rationale đã được đối chiếu với các tình huống trong bài.

**4.6 R4–R8.** Tên EN và quote lấy từ CSV, 6 ID và 4 cặp code inline. Demo chạy hai module Python tạm: producer chấp nhận 0, đường đi ID hợp lệ 7 gây KeyError('id') ở consumer; hai nhận định mâu thuẫn về rename hợp nhất thành một finding có bằng chứng hai file. Cache confidence cao nhưng thiếu bằng chứng được chuyển người kiểm. Precision nhóm confidence cao 2/3 trong mẫu nhãn minh họa. Nội dung review dựa trên mẫu phản hồi offline; chưa chạy phiên model độc lập. Figure features-overview.md#L206 dùng đúng alt, src và caption phân biệt fork. cca2-050 A giữ key, chỉnh lời giải để yêu cầu thêm test/hợp đồng khi diff không đủ bằng chứng; cca2-051 D giữ nguyên, đáp án và phân tích EN/VI phù hợp với handoff field. Hai lab cùng đạt strict: 2 labs checked, 0 errors.

### Checkpoint D4 · 01/12/2026

Đã kiểm 22 Knowledge, 25 Skills, 13 câu hỏi liên kết và 6 stub trong manifest. Mười hai câu được chỉnh EN/VI; giữ các đáp án. Sáu bài đạt strict với 0 lỗi, validator thường đạt 160 lab và bộ unit test đạt 41 test.

| Lab | Kết quả kiểm chứng cục bộ | Nguồn mở từ learn.html |
|---|---|---|
| 4.1 | Replay cùng dữ liệu đã gán nhãn, so precision và ca bị bỏ khi tạm dừng category | Prompting best practices · 200 |
| 4.2 | Chấm extraction trên tài liệu có bố cục mới; phát hiện thiếu dữ kiện và giá trị suy diễn | Prompting best practices · 200 |
| 4.3 | Trích 105, giữ null và phát hiện sai nghĩa dù payload đúng schema | Define tools · 200 |
| 4.4 | Retry một lần cho ngày sai định dạng, không retry khi thiếu nguồn hoặc tổng mâu thuẫn | Handle tool calls · 200 |
| 4.5 | Ghép kết quả theo custom_id; phần gửi lại truy ngược được về tài liệu lỗi | Batch processing · 200 |
| 4.6 | Test tái hiện lỗi producer/consumer và phân luồng finding theo bằng chứng | Create custom subagents · 200 |

Đã chuyển EN/VI trong Chrome và đối chiếu các bước, snippet, ví dụ, nhãn, hình và liên kết. Hình chính thức của bài 4.6 tải thành công. Demo dùng fixture offline; không gọi Messages API, gửi batch tính phí hoặc đo độ chính xác của model trên dữ liệu thực.

## Đợt 05 · D5 Context Management & Reliability · 01/12/2026

### 5.A · 5.1 · Context trong hội thoại dài

| ID | Vị trí dạy / ca kiểm | Grounding |
|---|---|---|
| K1/S1/S2 | Bước 1–2, demo hai order qua hai lần rút gọn; lấy lại số tiền, tỷ lệ, ngày, cam kết theo ID | compaction.md L7–28; memory-tool.md L7–27; cấu trúc case facts thuộc CSV L164 |
| K3/S3 | Bước 1, 45 field thành đúng 5 field, giữ riêng lời khách | context-editing.md L25–30, L125–139; phép chiếu là logic ứng dụng |
| K4 | Bước 3, history đầy đủ qua Messages và request mới dùng snapshot khi chủ động nén | working-with-messages.md L20–27 |
| K2/S4 | Bước 4, key findings đầu khối tổng hợp và header chi tiết | prompting best practices L75–84; lost in the middle là exam pattern |
| S5/S6 | Bước 5, hợp đồng đầu ra ngắn có ngày, vị trí nguồn, phương pháp, trích dẫn, điểm liên quan | prompting best practices L75–84; field/score là thiết kế ứng dụng |

### 5.B · 5.2 · Escalation và ambiguity

| ID | Vị trí dạy / ca kiểm | Grounding |
|---|---|---|
| K1/K2/S1/S2 | Bước 1–2, system prompt và few-shot; yêu cầu gặp người được đáp ứng trước lookup | working-with-messages.md & prompting best practices L35–60; trigger là CSV L173 |
| K3/S3 | Bước 2, hai yêu cầu cùng vấn đề khác mong muốn; sentiment/score không quyết định tuyến | CSV 5.2, few-shot L52–60 |
| S4/K1 | Bước 3, policy own-site đối chiếu competitor; lần thử sau khi không còn tiến triển | CSV 5.2 |
| K4/S5 | Bước 4, nhiều record → yêu cầu mã đơn, chỉ tiếp tục khi phân giải được | CSV 5.2 |

### 5.C · 5.3 · Phục hồi lỗi giữa các agent

R1–R3 trước khi sửa, baseline 12 lỗi, CSV dòng 181. Hợp đồng subagent → coordinator và cách gắn coverage là thiết kế ứng dụng theo đề.

| ID | Vị trí, quyết định và kết quả | Mirror / đề |
|---|---|---|
| K1/K3/S1 | Bước 2 và demo: giữ query, failure type, partials, alternatives và số lần thử để coordinator chọn hướng | agent-sdk/custom-tools.md L132–141; CSV |
| K2/S2 | Bước 1: tập rỗng khi truy vấn đã chạy xong; stop_reason thuộc lượt API | handling-stop-reasons.md L131–145; CSV |
| S3 | Bước 3: retry cục bộ một lần trên trang timeout, giữ dữ liệu trang trước | custom-tools.md L134–141; chính sách retry của fixture |
| K4/S4 | Bước 4: synthesis tách finding, truy vấn không có match và phần chưa đọc | CSV; so với hai anti-pattern trong ví dụ |

### 5.D · 5.4 · Khảo sát codebase, nén và phục hồi

R1–R3 trước khi sửa, baseline 13 lỗi, CSV dòng 188.

| ID | Vị trí, quyết định và kết quả | Mirror / đề |
|---|---|---|
| K1/K2/S2 | Bước 1–2: tìm lại symbol, path và kết luận từ scratchpad qua ranh giới ngữ cảnh | large-codebases.md L7–24, context-window.md L93–119; scratchpad là exam pattern |
| K3/S1 | Bước 1: chia hai câu hỏi tìm test và trace refund, Explore read-only | sub-agents.md L19–39, L588–596 |
| S3 | Bước 2–3: coordinator đưa kết luận có đường dẫn phase trước vào prompt sau | sub-agents.md L588–596; CSV |
| K4/S4 | Bước 4 và demo: xuất artifact trước khi cập nhật manifest, restart không có RAM, phát hiện artifact thiếu | exam pattern |
| S5 | Bước 5: dùng /compact với focus rồi đọc lại scratchpad | context-window.md L93–119 |

### 5.E · 5.5 · Confidence và human review

| ID | Đoạn học viên thấy | Nguồn |
|---|---|---|
| K1/K4/S2 | Bước 1: 97/100, bảng mẫu số theo document type × field, chặn nhóm yếu | develop-tests.md L39–59; ca 97% theo CSV |
| K3/S3 | Bước 2: chọn ngưỡng theo field trên validation, khóa và kiểm holdout | develop-tests.md L41–59; calibration/threshold là exam pattern |
| K2/S1 | Bước 3: sampling có seed trong từng tầng auto-approved; tổng N, n, lỗi | CSV 5.5; develop-tests.md L41–46 cho phân bố đại diện |
| S4 | Bước 4: hàng chờ giới hạn, ưu tiên nguồn mâu thuẫn, giữ suất audit | reduce-hallucinations.md L10–17 và CSV; chính sách định tuyến minh họa |

### 5.F · 5.6 · Nguồn và tổng hợp

| ID | Đoạn học viên thấy | Nguồn |
|---|---|---|
| K1/K2/S1 | Bước 1–2, mapping từng claim tới ID, URL, excerpt và locator, merge nhiều nguồn | citations.md L17–55; reduce-hallucinations.md L10–17; ứng dụng lưu mapping |
| K3/K4/S3/S4 | Bước 3, đối chiếu cùng metric/phạm vi/kỳ thu thập rồi giữ cả hai số và phương pháp | CSV 5.6; metadata/phân giải thuộc ứng dụng |
| S2/S5 | Bước 4, báo cáo established/contested; bảng tài chính, đoạn tin, bullet kỹ thuật và citation ngược về excerpt | citations.md L34–55, L67–73; bố cục theo đề |

### Checkpoint D5 · 01/12/2026

| Lab | Kết quả chạy demo từ JSON | Nguồn đã mở trên learn.html |
|---|---|---|
| 5.1 | Giữ tiền, tỷ lệ, ngày và cam kết riêng cho A17/B24 sau hai vòng nén mô phỏng; chiếu 45 field xuống 5. Bản tổng hợp đưa phát hiện ở vị trí 51/101 lên đầu cùng citation và giữ nguyên chi tiết. | Context editing · HTTP 200 |
| 5.2 | Chạy bảy ca với hai cặp sentiment/confidence. Yêu cầu người thật được handoff trước lookup; match trùng dẫn đến hỏi mã đơn. | Customer support agent · HTTP 200 |
| 5.3 | Search thành công rỗng được ghi nhận riêng. Timeout ở trang 2 giữ T1, ghi coverage gap và hướng thay thế; khi retry thành công thu đủ T1, T2. | Give Claude custom tools · HTTP 200 |
| 5.4 | Coordinator khởi động lại, khôi phục cạnh refund → credit từ artifact, phát hiện artifact test thiếu và khảo sát lại đúng phần đó trước phase 2. | Create custom subagents · HTTP 200 |
| 5.5 | Đếm 97/100 tổng thể, trong đó declaration/total chỉ đạt 7/10. Holdout có ca confidence cao bị sai. Lấy mẫu có seed phát hiện lỗi currency, hàng chờ giữ một ca cho lượt sau. | Define success criteria and build evaluations · HTTP 200 |
| 5.6 | Hai analyst cung cấp nguồn khác nhau cho cùng tin; bản tổng hợp giữ cả A/B. Hai số Q2 khác nhau vào mục tranh luận, Q3 tách riêng và claim thiếu source bị giữ lại trước khi xuất báo cáo. | Citations · HTTP 200 |

Đã kiểm 24 Knowledge và 29 Skills, 11 câu hỏi EN/VI, tên EN theo CSV, URL frontmatter theo từng ref, manifest và 6 demo offline. Chrome đã hiển thị cả hai ngôn ngữ và tải hình chính thức trong 5.3/5.4. Việc định tuyến dùng nhãn giả lập; stress test vị trí thông tin, hành vi model thật và lệnh /compact trong phiên xác thực chưa được đo bằng các fixture này.

**R7–R8.** Đã chỉnh cả 11 câu D5, giữ toàn bộ key. 055 về case facts; 003/056 về điều kiện chuyển người thật và định danh. 017/057 phân biệt retry tại chỗ với lỗi cần coordinator xử lý; 052–054 làm rõ compaction, fork và kiểm artifact khi resume. 058 phân biệt chọn ngưỡng với audit ngẫu nhiên theo tầng; 059/060 phân biệt nguồn của claim, ngày công bố và kỳ thu thập. Strict D5 6/6, strict CCAR-F 30/30, validator thường 160/160, unit test 41/41.

**Bàn giao Đợt 6.** Baseline D5 là 77 lỗi. Sau biên tập, strict riêng D5 và toàn bộ CCAR-F phải tiếp tục được chạy trước khi đổi mặc định. Lấy range thực tế từ bảng grounding và refs của sáu lab. Trong 5.4, scratchpad và manifest phục hồi là exam pattern; xem lại nhãn Docs 100%. Trong 5.1, tách nguyên tắc tổ chức prompt khỏi kết luận thực nghiệm về vị trí. Trong 5.5/5.6, ngưỡng review và schema claim-source do ứng dụng định nghĩa. Ghi backlog soạn thêm câu cho 5.1 và 5.5, hiện mỗi bài chỉ có một câu.

---

*Made by Anh Tu - Share to be share*

