# CCDV-F v1.1 Review & Reference Grounding Log

> **Mục tiêu:** Ghi nhận quá trình đồng bộ blueprint **CCDV-F** từ **Exam Guide v1.0 (effective July 2026)** lên **Exam Guide v1.1 (effective December 7, 2026)** và neo tài liệu gốc Anthropic (`platform.claude.com/` & `code.claude.com/`) cho toàn bộ **29 bài học** (24 skill chính v1.1 + 5 bài bổ trợ bảo toàn từ v1.0).

---

## 1. Baseline trước khi cập nhật (2026-12-23)

- Lệnh kiểm tra: `/opt/homebrew/bin/python3 scripts/validate_content.py ccdv`
- Kết quả baseline:
  ```text
  VALIDATED OK: 25 labs checked, 0 errors
  ```
- Tình trạng nội dung baseline:
  - Số bài học: **25 labs** (khớp 25 skill của v1.0)
  - Số bài có `refs`: **0 / 25** (0%)
  - Số câu hỏi trong `data/ccdv/questions.json`: **150 câu** (`ccdv-001` → `ccdv-150`)
  - `data/practice.json` (`bp.ccdv`): `guideVersion: "1.0 · effective July 2026"`, `items: 53`

---

## 2. Bảng đối chiếu v1.0 ↔ v1.1 (Format & Trọng số Domain)

### 2.1 Định dạng đề thi

| Thuộc tính | v1.0 (July 2026) | v1.1 (December 7, 2026) | Thay đổi |
| :--- | :--- | :--- | :--- |
| **Tổng số câu hỏi** | 53 items | **70 items** | +17 câu |
| **Cơ cấu chấm điểm** | Không nêu rõ unscored | **60 scored + 10 unscored** | Tách rõ câu thử nghiệm không tính điểm |
| **Item format** | Multiple-choice & multiple-response | **Scenario-based multiple-choice items; each item states how many responses to select** | Nhấn mạnh tình huống thực tế (scenario-based) |
| **Thời gian làm bài** | 120 phút | 120 phút | Giữ nguyên |
| **Điểm đậu** | Scaled score 720 / (100–1,000) | Scaled score 720 / (100–1,000) | Giữ nguyên |
| **Lệ phí** | $125 USD | $125 USD | Giữ nguyên |
| **Thời hạn chứng chỉ** | 12 tháng kể từ ngày cấp | 12 tháng kể từ ngày cấp | Giữ nguyên |
| **Số Domain / Skill** | 8 domains / 25 skills (có sub-weight) | **8 domains / 24 skills** (chỉ có weight cấp domain) | Giảm 1 skill tổng thể, tái cấu trúc mạnh D2/D3/D4/D6 |

### 2.2 Trọng số 8 Domain (Tổng = 100%)

| Domain | Tên Domain (v1.1) | v1.0 | v1.1 | Biến động |
| :---: | :--- | :---: | :---: | :---: |
| **D1** | Agents and Workflows | 14.7% | **17%** | +2.3% |
| **D2** | Applications and Integration | 33.1% | **20%** | -13.1% |
| **D3** | Claude Code | 3.1% | **8%** | +4.9% |
| **D4** | Eval, Testing, and Debugging | 2.6% | **10%** | +7.4% |
| **D5** | Model Selection and Optimization | 16.8% | **12%** | -4.8% |
| **D6** | Prompt and Context Engineering | 11.0% | **15%** | +4.0% |
| **D7** | Security and Safety | 8.1% | **8%** | -0.1% |
| **D8** | Tools and MCP *(v1.0: Tools and MCPs)* | 10.6% | **10%** | -0.6% |
| | **Tổng** | **100.0%** | **100%** | — |

---

## 3. Ánh xạ 24 Skill v1.1 vs 25 Skill v1.0 (29 Labs)

- **4 bài chính MỚI cần tạo** (cùng 4–5 câu hỏi scenario-based mỗi bài, bắt đầu từ `ccdv-151`):
  1. `2.4` `integration-resilience` (**Integration Resilience**)
  2. `3.2` `claude-code-customization` (**Claude Code Customization and Extension**)
  3. `4.1` `evaluation-design` (**Evaluation Design**)
  4. `6.4` `grounding-and-source-citation` (**Grounding and Source Citation**)
- **5 bài bổ trợ BẢO TOÀN từ v1.0** (tránh gãy `questionIds` và tiến độ học viên):
  1. `2.5` `requirements-functional-infra` *(từ v1.0 `2.1` Understanding Requirements)*
  2. `2.6` `systems-life-cycle` *(từ v1.0 `2.2` Systems Life Cycle)*
  3. `2.7` `software-engineering-foundations` *(từ v1.0 `2.4` Software Engineering Foundations)*
  4. `5.4` `realtime-vs-batch-mechanics` *(từ v1.0 `5.2` Technical Fundamentals — nội dung chính đã nhập vào `2.1` & `5.3`)*
  5. `7.4` `hook-safety-controls` *(từ v1.0 `7.3` Claude Hooks — nội dung chính đã nhập vào `7.2`)*

| Domain | Task v1.1 | Slug | Trạng thái | Skill v1.1 (hoặc Bổ trợ v1.0) | Skill v1.0 tương ứng |
| :---: | :---: | :--- | :--- | :--- | :--- |
| D1 | `1.1` | `workflow-vs-agent` | Nâng cấp | Architecture and Runtime Selection | `1.1` Agent Architecture |
| D1 | `1.2` | `agent-construction-methods` | Nâng cấp | Agent SDK Construction and Hooks | `1.2` Agent Construction with Claude |
| D1 | `1.3` | `agent-patterns-frameworks` | Nâng cấp | Agent Pattern Diagnosis | `1.3` Agent Patterns and Frameworks |
| D2 | `2.1` | `messages-api-tool-use` | Nâng cấp | Messages API Mechanics | `2.3` Claude API Mechanics |
| D2 | `2.2` | `claude-application-design` | Nâng cấp | Application Boundary and Surface Behavior | `2.5` Claude Application Design |
| D2 | `2.3` | `configuration-management` | Nâng cấp | Configuration and SDLC Integration | `2.6` Configuration Management |
| D2 | `2.4` | `integration-resilience` | **MỚI** | Integration Resilience | *(Mới trong v1.1)* |
| D2 | `2.5` | `requirements-functional-infra` | Bổ trợ | *(Supplementary v1.0)* | `2.1` Understanding Requirements |
| D2 | `2.6` | `systems-life-cycle` | Bổ trợ | *(Supplementary v1.0)* | `2.2` Systems Life Cycle |
| D2 | `2.7` | `software-engineering-foundations` | Bổ trợ | *(Supplementary v1.0)* | `2.4` Software Engineering Foundations |
| D3 | `3.1` | `claude-code-operation` | Nâng cấp | Claude Code Operation | `3.1` Claude Code Operation |
| D3 | `3.2` | `claude-code-customization` | **MỚI** | Claude Code Customization and Extension | *(Mới trong v1.1)* |
| D4 | `4.1` | `evaluation-design` | **MỚI** | Evaluation Design | *(Mới trong v1.1)* |
| D4 | `4.2` | `debugging-error-handling` | Nâng cấp | Failure-Mode Diagnosis | `4.1` Debugging and Error Handling |
| D5 | `5.1` | `next-token-generation-basics` | Nâng cấp | Generation Mechanics and Model Options | `5.1` LLM Fundamentals |
| D5 | `5.2` | `model-tier-tradeoffs` | Nâng cấp | Model Tier Selection and Release Planning | `5.3` Model Selection and Tradeoffs |
| D5 | `5.3` | `prompt-caching-and-token-budget` | Nâng cấp | Cost Diagnosis and Optimization | `5.4` Cost and Token Management |
| D5 | `5.4` | `realtime-vs-batch-mechanics` | Bổ trợ | *(Supplementary v1.0)* | `5.2` Technical Fundamentals |
| D6 | `6.1` | `context-window-management` | Nâng cấp | Context Management for Long-Running Sessions | `6.1` Context Engineering |
| D6 | `6.2` | `prompt-structure-and-constraints` | Nâng cấp | Prompt Revision | `6.2` Prompt Engineering |
| D6 | `6.3` | `structured-output-and-validation` | Nâng cấp | Structured Output and Defensive Parsing | `6.3` Output Handling |
| D6 | `6.4` | `grounding-and-source-citation` | **MỚI** | Grounding and Source Citation | *(Mới trong v1.1)* |
| D7 | `7.1` | `untrusted-input-defense` | Nâng cấp | Prompt Injection and Jailbreak Defense | `7.1` AI Application Security |
| D7 | `7.2` | `guardrail-layering` | Nâng cấp | Deterministic Guardrails and Least Privilege | `7.2` Guardrails and Safe Deployment |
| D7 | `7.3` | `secrets-and-key-management` | Nâng cấp | API Key and Credential Handling | `7.4` Identity, Secrets, and Key Management |
| D7 | `7.4` | `hook-safety-controls` | Bổ trợ | *(Supplementary v1.0)* | `7.3` Claude Hooks |
| D8 | `8.1` | `tool-schema-and-errors` | Nâng cấp | Tool Design and Response Shaping | `8.1` Tool Implementation |
| D8 | `8.2` | `mcp` | Nâng cấp | MCP Server Development and Integration | `8.2` MCP Server Development |
| D8 | `8.3` | `tool-skill-mcp-tradeoffs` | Nâng cấp | Capability Mechanism Selection | `8.3` Agentic Customization |

---

## 4. Nhật ký thực hiện từng Task

### Task 0 — Blueprint v1.1 Sync & `CCDV_DOCS_REFERENCE_MAP.md`
- Đã cập nhật `data/practice.json` (`bp.ccdv`) lên v1.1 (`items: 70`, 60 scored / 10 unscored, 8 domains trọng số nguyên, 24 skill nguyên văn PDF, bỏ trường `w` con do v1.1 không cung cấp sub-weight).
- Đã cập nhật `data/manifest.json` (`certs.ccdv.domains`) khớp trọng số v1.1 và đổi tên Domain 8 `en` thành `"Tools and MCP"`.
- Đã tạo `docs/CCDV_DOCS_REFERENCE_MAP.md` neo 29/29 labs (24 skill chính + 5 bài bổ trợ) tới kho tài liệu local Anthropic (`platform.claude.com/` & `code.claude.com/`), không sử dụng URL ngoài Anthropic.

### Task 1 — Domain 1: Agents and Workflows (17%)
- Đã nâng cấp 3 lab Domain 1 theo chuẩn C1–C7 (`weight: "17%"`, `objective` & `guideQuote` nguyên văn v1.1 từ `data/practice.json` `bp.ccdv` `OBJECTIVES[1]`, 100% `refs` trỏ local Anthropic docs kèm `source_url` khớp frontmatter, VI 1–1 với EN, không dùng `**bold**` ngoài backtick):
  - `1.1` `workflow-vs-agent`: bổ sung tách orchestrator/subagent (tối đa 25 child thread một cấp, dynamic workflows) và chọn runtime (self-hosted harness vs Managed Agents cloud environment vs self-hosted sandbox vs `cma-server`). **4 refs** (`managed-agents/overview`, `choosing-an-environment`, `multiagent-orchestration`, `self-hosted`). `questionIds` (`ccdv-001`–`004`, `006`, `007`): khớp, không mâu thuẫn.
  - `1.2` `agent-construction-methods`: bổ sung 5 loại message Agent SDK, giới hạn cứng (`max_turns`/`error_max_turns`, `max_budget_usd`), kiểm soát quyền tool, và hook tất định (`PreToolUse`, `matcher`, `permissionDecision`, `on_failure="block"` / `onFailure: "block"`). **4 refs** (`agent-sdk/overview`, `agent-sdk/agent-loop`, `agent-sdk/hooks`, `hooks`). `questionIds` (`ccdv-008`–`011`, `015`): khớp, không mâu thuẫn.
  - `1.3` `agent-patterns-frameworks`: chuyển trọng tâm sang chẩn đoán trace agent lỗi (`stop_reason` / `pause_turn`, khớp `tool_use_id`, iteration cap + circuit breaker, cô lập subagent, memory xuyên phiên, cắt tỉa context, giữ trade-off framework ngoài). **4 refs** (`how-tool-use-works`, `agent-sdk/subagents`, `sub-agents`, `workflows`). `questionIds` (`ccdv-005`, `012`–`014`, `016`–`022`): khớp, không mâu thuẫn.

### Task 2 — Domain 2: Applications and Integration (20%)
- Đã nâng cấp 3 lab chính (`2.1`–`2.3`), tạo mới 1 lab chính (`2.4` `integration-resilience`), thêm 5 câu hỏi tình huống (`ccdv-151`–`ccdv-155`), và gắn nhãn bổ trợ v1.0 cho 3 lab (`2.5`–`2.7`):
  - `2.1` `messages-api-tool-use`: nâng cấp `weight: "20%"`, bổ sung `guideQuote` v1.1, làm rõ assistant prefill (chỉ pre-4.6), streaming SSE, vision (`file_id`, 100/600 ảnh), adaptive thinking (`budget_tokens` deprecated/400), xử lý `pause_turn`/`refusal` và chọn realtime vs batch. **5 refs** (`working-with-messages`, `streaming`, `vision`, `thinking`, `handling-stop-reasons`).
  - `2.2` `claude-application-design`: nâng cấp `weight: "20%"`, bổ sung `guideQuote` v1.1, cập nhật hành vi surface (CLI, Desktop, IDE, Web, Mobile, Projects, API/SDK), content boundary, schema có kiểu và hosting/session scope. **4 refs** (`overview`, `platforms`, `features-overview`, `agent-sdk/hosting`).
  - `2.3` `configuration-management`: nâng cấp `weight: "20%"`, sửa đúng thứ tự ưu tiên `settings.json` (`Managed > CLI --settings > settings.local.json > settings.json > ~/.claude/settings.json`), làm rõ pre-4.6 dated IDs vs 4.6+ dateless pinned snapshot IDs, `allowCrossMarketplaceDependenciesOn` và CI GitHub Actions. **5 refs** (`memory`, `settings`, `model-ids-and-versions`, `plugins/dependencies`, `github-actions`). `ccdv-065` & `ccdv-066`: đã rà soát, không mâu thuẫn.
  - `2.4` `integration-resilience` *(MỚI)*: `weight: "20%"`, bao phủ vòng đời sự kiện streaming (`message_start` → `content_block_delta` → `message_delta` → `message_stop`), phân loại lỗi Anthropic (`400`/`401`/`402`/`403`/`404`/`413` vs `408`/`409`/`429`/`500`/`504`/`529`), mặc định retry SDK (`max_retries=2`, `x-should-retry`, `retry-after`, spend-cap `429`, lỗi giữa stream sau HTTP 200), và Files API (`document`/`image`/`container_upload`). **5 refs** (`api/errors`, `api/handle-errors`, `api/rate-limits`, `streaming`, `files`). Kèm SVG + `dgvi` (19 nhãn) và 5 câu hỏi mới `ccdv-151`–`ccdv-155`.
  - `2.5` `requirements-functional-infra`, `2.6` `systems-life-cycle`, `2.7` `software-engineering-foundations` *(Bổ trợ v1.0)*: đánh số lại `task`, đặt `weight: "Supplementary (v1.0)"`, thêm ghi chú tương thích ngược EN/VI, giữ `refs: []` (không gán URL ngoài Anthropic).

### Task 3 — Domain 3: Claude Code (8%)
- Đã nâng cấp 1 lab chính (`3.1`), tạo mới 1 lab chính (`3.2` `claude-code-customization`), và thêm 5 câu hỏi tình huống (`ccdv-156`–`ccdv-160`):
  - `3.1` `claude-code-operation`: nâng cấp `weight: "8%"`, gỡ wording cũ `"3.1%"` và `"smallest domain"`, bổ sung `guideQuote` nguyên văn v1.1 từ `data/practice.json` `bp.ccdv` `OBJECTIVES[3]`, bao phủ đủ 5 surface (CLI, Desktop, IDE, Web, Mobile), quản lý session & lệnh tích hợp (`/clear`, `/compact`, `/init`, `/permissions`, `/model`, `/status`, `/context`), thứ bậc `CLAUDE.md` và thứ tự ưu tiên `settings.json`, permission modes (`default`, `acceptEdits`, `plan`, `dontAsk`, `bypassPermissions`), headless và streaming (`-p`, `--output-format stream-json`, `--allowedTools`). **7 refs** (`sessions`, `permission-modes`, `headless`, `desktop`, `vs-code`, `claude-code-on-the-web`, `mobile`). Đã rà soát `ccdv-073`–`ccdv-077`: khớp, không mâu thuẫn.
  - `3.2` `claude-code-customization` *(MỚI)*: `weight: "8%"`, `status: "ready"`, bao phủ chọn cơ chế mở rộng theo workflow (Rules file, Skill, slash command, subagent, hook, plugin), cấu trúc/frontmatter `SKILL.md` (`name`, `description`, `disable-model-invocation: true`), subagent/hook/command, và đóng gói/phân phối plugin (`.claude-plugin/plugin.json` + component directories tại root + marketplace). **5 refs** (`skills`, `plugins`, `plugins/create`, `plugins/components`, `plugins/manifest-reference`). Kèm SVG (`arw-claude-code-customization`) + `dgvi` (14 nhãn) và 5 câu hỏi mới `ccdv-156`–`ccdv-160`.
  - Lưu ý kiểm chứng nguồn: lệnh unsandboxed đọc kho local `sources/documentations` bị timeout chờ phê duyệt quyền trong phiên subagent này; vui lòng coordinator chạy lại `validate_content.py ccdv` (unsandboxed) để xác nhận khớp từng ký tự `source_url:` và `#Lx-Ly` của 12 ref Domain 3.

### Task 4 — Domain 4: Eval, Testing, and Debugging (10%)
- Đã tạo mới 1 lab chính (`4.1` `evaluation-design`), nâng cấp 1 lab chính (`4.2` `debugging-error-handling`), và thêm 5 câu hỏi tình huống (`ccdv-161`–`ccdv-165`):
  - `4.1` `evaluation-design` *(MỚI)*: `weight: "10%"`, `status: "ready"`, bổ sung `guideQuote` nguyên văn v1.1 từ `data/practice.json` `bp.ccdv` `OBJECTIVES[4]`, bao phủ tiêu chí thành công đo lường được/đa chiều, chọn grader (code-based vs human vs LLM-as-judge), hiệu chuẩn LLM-as-judge theo dữ liệu gán nhãn người, rubric tường minh + thang định lượng + reasoning/thinking trước khi chấm, golden set, regression test, behavioral check (`'not found'`, refusal) và metric bảo vệ được trên dữ liệu mất cân bằng. **3 refs** (`develop-tests`, `plugin-evals`, `optimizing-for-cost-and-intelligence`). Kèm SVG (`arw-evaluation-design`) + `dgvi` (14 nhãn) và 5 câu hỏi mới `ccdv-161`–`ccdv-165`.
  - `4.2` `debugging-error-handling`: nâng cấp `task: "4.2"`, `weight: "10%"`, gỡ wording cũ `"2.6%"` và `"smallest domain"`, bổ sung `guideQuote` nguyên văn v1.1, mở rộng đủ 6 chế độ lỗi cốt lõi (hallucination, refusal gồm streaming refusal, under-acting, context loss, format drift, inconsistent output), trace analysis (`tool_use_id`), cô lập ranh giới integration layer vs model output và chọn recovery trị tận gốc. **4 refs** (`troubleshooting-tool-use`, `refusals-and-fallback`, `handle-streaming-refusals`, `troubleshooting`). Đã rà soát `ccdv-078`–`ccdv-081`: khớp, không mâu thuẫn.
  - Lưu ý kiểm chứng nguồn: `develop-tests.md` đã xác nhận trực tiếp `source_url:` trong sandbox; 6 file còn lại của Domain 4 bị giới hạn quyền đọc sandbox nên vui lòng coordinator chạy lại `validate_content.py ccdv` (unsandboxed) để xác nhận khớp từng ký tự `source_url:` và `#Lx-Ly` của cả 7 ref Domain 4.

### Task 5 — Domain 5: Model Selection and Optimization (12%)
- Đã nâng cấp 3 lab chính (`5.1`–`5.3`) và cập nhật nhãn bổ trợ v1.0 cho 1 lab (`5.4`) theo chuẩn C1–C7 (`weight: "12%"` cho `5.1`–`5.3`, `"Supplementary (v1.0)"` cho `5.4`, gỡ toàn bộ trọng số cũ v1.0 `16.8%`, `5.2%`, `6.1%`, `2.7%`, `2.8%`, bổ sung `objective` & `guideQuote` nguyên văn v1.1 từ `data/practice.json` `bp.ccdv` `OBJECTIVES[5]`, VI 1–1 với EN, không dùng `**bold**` ngoài backtick):
  - `5.1` `next-token-generation-basics`: nâng cấp `weight: "12%"`, bao phủ next-token generation, `stop_reason` (`end_turn` vs `max_tokens`), context window, đo `usage` & `token-counting`, streaming/TTFT, sampling/non-determinism, và các tùy chọn model (adaptive thinking, effort levels, fast mode). **4 refs** (`context-windows`, `effort`, `token-counting`, `fast-mode`). Đã rà soát `ccdv-091`, `096`, `098`, `106`: khớp, không mâu thuẫn.
  - `5.2` `model-tier-tradeoffs`: đánh số lại `task: "5.2"` (từ `5.3`), nâng cấp `weight: "12%"`, bao phủ đánh đổi chất lượng/độ trễ/chi phí giữa Haiku/Sonnet/Opus theo ràng buộc thực tế, phân biệt trần năng lực vs lỗi prompt, và lập kế hoạch thay đổi hành vi qua release bằng regression evaluations (thêm ví dụ `release-eval`). **3 refs** (`choosing-a-model`, `optimizing-for-cost-and-intelligence`, `migration-guide`). Đã rà soát 11 câu (`ccdv-082`–`093`): khớp, không mâu thuẫn.
  - `5.3` `prompt-caching-and-token-budget`: đánh số lại `task: "5.3"` (từ `5.4`), nâng cấp `weight: "12%"`, bao phủ chẩn đoán yếu tố chi phí chủ đạo từ `usage` đo được, **single, layered, và rolling prompt-cache breakpoints & checkpoint placement** (khớp Sample 2 trong Exam Guide v1.1), `cache-diagnostics`, `max_tokens` / `task-budgets` / tỉa output tool, batch processing và định lượng tác động chi phí. **5 refs** (`prompt-caching` 2 dải dòng, `cache-diagnostics`, `task-budgets`, `pricing`). Đã rà soát `ccdv-094`, `100`, `101`, `103`, `104`: khớp, không mâu thuẫn.
  - `5.4` `realtime-vs-batch-mechanics` *(Bổ trợ v1.0)*: đánh số lại `task: "5.4"` (từ `5.2`), đặt `weight: "Supplementary (v1.0)"`, thêm ghi chú tương thích ngược EN/VI nêu rõ nội dung chính đã gộp vào `2.1` và `5.3` trong v1.1, gắn **2 refs** Anthropic local (`batch-processing`, `streaming`). Đã rà soát `ccdv-095`, `097`, `099`, `102`, `105`: khớp, không mâu thuẫn.
  - Lưu ý kiểm chứng nguồn: kho local `sources/documentations` ngoài sandbox (`Operation not permitted`); vui lòng coordinator chạy lại `validate_content.py ccdv` (unsandboxed) để xác nhận khớp từng ký tự `source_url:` và `#Lx-Ly` của cả 14 ref Domain 5.

### Task 6 — Domain 6: Prompt and Context Engineering (15%)
- Đã nâng cấp 3 lab chính (`6.1`–`6.3`), tạo mới 1 lab chính (`6.4` `grounding-and-source-citation`), và thêm 5 câu hỏi tình huống (`ccdv-166`–`ccdv-170`) theo chuẩn C1–C7 (`weight: "15%"`, `objective` & `guideQuote` nguyên văn v1.1 từ `data/practice.json` `bp.ccdv` `OBJECTIVES[6]`, gỡ toàn bộ trọng số cũ v1.0 `11.0%`, `3.8%`, `4.6%`, `2.6%`, VI 1–1 với EN, không dùng `**bold**` ngoài backtick):
  - `6.1` `context-window-management`: nâng cấp `weight: "15%"`, bổ sung server-side compaction (`compact-2026-09-04`, on-demand vs threshold, giữ preserved thinking), context editing (`clear_tool_uses_20250919`, `clear_thinking_20251015`, `clear_at_least` để bù chi phí cache invalidation), subagent isolation và tiêu chí bắt đầu phiên mới (đổi tác vụ, vòng lặp debug ngõ cụt, drift kéo dài). **3 refs** (`compaction`, `context-editing`, `context-window`). Đã rà soát `ccdv-107`–`ccdv-111`: khớp, không mâu thuẫn.
  - `6.2` `prompt-structure-and-constraints`: nâng cấp `weight: "15%"`, chuyển trọng tâm sang Prompt Revision đóng lỗ hổng từ regression evals (đặt luật ổn định ở system prompt, dữ liệu dài ở đầu user message, ví dụ zero/single/multi-shot trong `<examples>`, diễn đạt tích cực, thẻ XML & input sanitization; ghi rõ assistant prefill ở lượt cuối chỉ còn dùng cho pre-4.6 vì Claude 4.6+ trả HTTP 400). **2 refs** (`claude-prompting-best-practices`, `increase-consistency`). Đã rà soát `ccdv-112`–`ccdv-118`: khớp, không mâu thuẫn.
  - `6.3` `structured-output-and-validation`: nâng cấp `weight: "15%"`, bổ sung Structured Outputs (`output_config.format`), strict tool use (`strict: true`), kiểm tra `stop_reason` (`max_tokens`/`refusal`) trước khi parse, validation ngữ nghĩa/miền, defensive parsing cho fallback văn bản tự do và giữ cảnh giác với câu trả lời nghe tự tin. **2 refs** (`structured-outputs`, `strict-tool-use`). Đã rà soát `ccdv-119`–`ccdv-122`: khớp, không mâu thuẫn.
  - `6.4` `grounding-and-source-citation` *(MỚI)*: `weight: "15%"`, `status: "ready"`, bao phủ neo câu trả lời vào tài liệu cung cấp, Citations API (`citations: {"enabled": true}`, `cited_text`), xử lý `'not found'` tường minh, và chọn full-context (kèm prompt caching) vs retrieval (`search_result` blocks) theo kích thước corpus, chi phí và độ tươi dữ liệu. **3 refs** (`citations`, `search-results`, `reduce-hallucinations`). Kèm SVG (`arw-grounding-and-source-citation`) + `dgvi` (11 nhãn) và 5 câu hỏi mới `ccdv-166`–`ccdv-170`.
  - Lưu ý kiểm chứng nguồn: 4/10 file local đã xác nhận trực tiếp `source_url:` trong sandbox (`compaction.md`, `context-editing.md`, `claude-prompting-best-practices.md`, `increase-consistency.md`); 6 file còn lại (`context-window.md`, `structured-outputs.md`, `strict-tool-use.md`, `citations.md`, `search-results.md`, `reduce-hallucinations.md`) bị giới hạn quyền đọc sandbox (`Operation not permitted`) — vui lòng coordinator chạy lại `validate_content.py ccdv` (unsandboxed) để xác nhận khớp từng ký tự `source_url:` và `#Lx-Ly` của cả 10 ref Domain 6.

### Task 7 — Domain 7: Security and Safety (8%)
- Đã nâng cấp 3 lab chính (`7.1`–`7.3`) và cập nhật nhãn bổ trợ v1.0 cho 1 lab (`7.4`) theo chuẩn C1–C7 (`weight: "8%"` cho `7.1`–`7.3`, `"Supplementary (v1.0)"` cho `7.4`, gỡ toàn bộ trọng số cũ v1.0 `3.2%`, `2.3%`, `1.6%`, `1.0%`, bổ sung `objective` & `guideQuote` nguyên văn v1.1 từ `data/practice.json` `bp.ccdv` `OBJECTIVES[7]`, VI 1–1 với EN, không dùng `**bold**` ngoài backtick):
  - `7.1` `untrusted-input-defense`: nâng cấp `weight: "8%"`, bổ sung lớp phòng chống prompt leak, allowlist kênh đầu ra/exfiltration và kết hợp tool quyền tối thiểu để bảo mật mà không phá hỏng chức năng hợp lệ của agent. **3 refs** (`mitigate-jailbreaks`, `reduce-prompt-leak`, `security`). Đã rà soát `ccdv-123`–`127`: khớp, không mâu thuẫn.
  - `7.2` `guardrail-layering`: nâng cấp `weight: "8%"`, bổ sung cưỡng chế tất định qua permission allow/deny rules, OS-level sandboxing và `PreToolUse` hooks (exit code `2` / deny decision) để hành động phá hủy không thể chạy ngay cả khi có chỉ dẫn đối nghịch. **4 refs** (`permissions`, `sandboxing`, `agent-sdk/permissions`, `hooks`). Đã rà soát `ccdv-128`–`130`: khớp, không mâu thuẫn.
  - `7.3` `secrets-and-key-management`: đánh số lại `task: "7.3"` (từ `7.4`), nâng cấp `weight: "8%"`, gỡ wording cũ `"narrowest skill in this domain by weight"`, mở rộng 5 mục EN/VI bao phủ server-side proxy thay vì nhúng client, workspace-scoped API key vs Admin API key (`sk-ant-admin...`), tách biệt môi trường (dev/staging/prod), xoay vòng (rotation) + thu hồi ngay khi lộ, và giám sát truy cập qua Usage & Cost API. **5 refs** (`get-api-key`, `admin-api-keys`, `workspaces`, `authentication`, `usage-cost-api`). Đã rà soát `ccdv-133`–`134`: khớp, không mâu thuẫn.
  - `7.4` `hook-safety-controls` *(Bổ trợ v1.0)*: đánh số lại `task: "7.4"` (từ `7.3`), đặt `weight: "Supplementary (v1.0)"`, thêm ghi chú tương thích ngược EN/VI nêu rõ nội dung chính đã gộp vào `1.2` và `7.2` trong v1.1, bổ sung ghi chú exit code `2` / deny decision trong `PreToolUse`, gắn **2 refs** Anthropic local (`hooks` `#L363-L450`, `agent-sdk/hooks` `#L149-L208`). Đã rà soát `ccdv-131`–`132`: khớp, không mâu thuẫn.
  - Lưu ý kiểm chứng nguồn: kho local `sources/documentations` ngoài sandbox (`PermissionError: Operation not permitted`); vui lòng coordinator chạy lại `validate_content.py ccdv` (unsandboxed) để xác nhận khớp từng ký tự `source_url:` và `#Lx-Ly` của cả 14 ref Domain 7.

### Task 8 — Domain 8: Tools and MCP (10%) & Final Wiring
- Đã nâng cấp 3 lab chính (`8.1`–`8.3`) và hoàn tất wiring cuối (`assets/js/review.js`, `index.html`) theo chuẩn C1–C7 (`domainLabel.en: "Tools and MCP"`, `weight: "10%"`, gỡ toàn bộ trọng số cũ v1.0 `10.6%`, `4.4%`, `2.1%`, `4.1%`, bổ sung `objective` & `guideQuote` nguyên văn v1.1 từ `data/practice.json` `bp.ccdv` `OBJECTIVES[8]`, VI 1–1 với EN, không dùng `**bold**` ngoài backtick):
  - `8.1` `tool-schema-and-errors`: nâng cấp `weight: "10%"`, mở rộng 6 mục EN/VI bao phủ `input_schema`, mô tả tool phân biệt rõ ràng, `tool_choice`/gọi song song/bộ tool tinh gọn, response shaping (nhỏ gọn, hành động được), chọn phía thực thi (client-side vs server-side) + lỗi có cấu trúc (`is_error: true`), và approval pattern cho hành động phá hủy. **4 refs** (`define-tools`, `handle-tool-calls`, `server-tools`, `manage-tool-context`). Đã rà soát `ccdv-135`–`141`: khớp, không mâu thuẫn.
  - `8.2` `mcp`: nâng cấp `weight: "10%"`, mở rộng 5 mục EN/VI bao gồm mục mới về xác thực (OAuth 2.0 / bearer token có phạm vi, nạp từ biến môi trường/secret manager) bên cạnh kiến trúc client/server, transport `stdio` vs Streamable HTTP, và `tools` / `resources` / `prompts`. **5 refs** (`mcp.md` 2 dải dòng, `agent-sdk/mcp.md`, `mcp-connector.md`, `remote-mcp-servers.md`). Đã rà soát `ccdv-142`–`144`, `146`, `148`: khớp, không mâu thuẫn.
  - `8.3` `tool-skill-mcp-tradeoffs`: nâng cấp `weight: "10%"`, mở rộng 5 mục EN/VI bao gồm tiêu chí lập luận theo nơi đặt năng lực, ai bảo trì, và cách Claude khám phá/gọi (built-in vs custom tool vs Skill vs MCP server + tool search trì hoãn). **4 refs** (`agent-skills/overview.md`, `tools-reference.md`, `agent-sdk/custom-tools.md`, `tool-search-tool.md`). Đã rà soát `ccdv-145`, `147`, `149`, `150`: khớp, không mâu thuẫn.
  - `assets/js/review.js`: thêm 4 lab mới vào `REVIEW_MAP.LAB` (`integration-resilience`, `claude-code-customization`, `evaluation-design`, `grounding-and-source-citation`) và 4 dòng tên skill v1.1 vào `REVIEW_MAP.ROWS.ccdv` (giữ nguyên toàn bộ dòng v1.0 để tương thích ngược).
  - `index.html`: cập nhật số câu hỏi CCDV-F hiển thị và trong `APPS` từ `150` lên `170` (khớp `len(data/ccdv/questions.json)`).
  - Lưu ý kiểm chứng nguồn: kho local `sources/documentations` ngoài sandbox (`DOCS_ROOT readable: False`); vui lòng coordinator chạy lại `validate_content.py` (unsandboxed) + kiểm tra `source_url:` + `python3 -m unittest discover -s tests` trước khi commit.

---
Made by Anh Tu - Share to be share

