# CCAR-F Content Review (6 đợt) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Mọi task sửa lab PHẢI đọc thêm skill `.agents/skills/claude-certified-author/SKILL.md`.

**Goal:** Đưa 30/30 bài CCAR-F trong `data/ccarf/labs/` về trạng thái phủ 100% bullet Knowledge + Skills của đề cương chính thức và có `refs` kiểm chứng được tới từng dòng trong `docs/`, được khóa bằng validator `--strict`.

**Architecture:** Đợt 0 xây "cổng kiểm" máy móc: module `scripts/exam_scope.py` đọc CSV đề cương + `DOCS_REFERENCE_MAP.md`, và `validate_content.py --strict` bắt buộc mỗi lab có `guideQuote` nguyên văn, bản đồ `coverage` (mỗi bullet K/S → vị trí trong bài), `refs` có `u` khớp `source_url` của file docs, và code mẫu có `syntax` parse được. Đợt 1–5 review cuốn chiếu theo trọng số domain, mỗi lab là 1 task theo cùng một **Quy trình Review chuẩn (R1–R9)**; task chỉ "xong" khi `--strict` pass cho lab đó.

**Tech Stack:** Python 3 (`/opt/homebrew/bin/python3`, stdlib `csv`, `json`, `ast`, `re`, `unittest`), JSON lab files, `learn.html` + `assets/js/app.js` (renderer có sẵn mục "Official references" tại `app.js:623`).

**Spec:** Không có design doc riêng; plan lập luận từ 4 nguồn, executor đọc cả 4:
- Đề cương chính thức: `docs/CCA-F Question banks - CCARF instruction.csv` (cột 4 = Knowledge, cột 5 = Skills)
- Bản đồ docs: `docs/DOCS_REFERENCE_MAP.md` (đã kiểm chứng 2026-11-27: 0 file thiếu, 0 range vượt biên, mọi file có `source_url`)
- Quy tắc biên tập: `.agents/skills/claude-certified-author/SKILL.md`
- Bài mẫu chuẩn: `data/ccarf/labs/agentic-loop-lifecycle.json` (task 1.1, bài duy nhất đã có `refs`)

## Global Constraints

- Mọi đường dẫn trong plan tính từ `certification-review-platform/`.
- Chỉ sửa `data/ccarf/labs/<slug>.json` và (nếu cần) `data/ccarf/questions.json`; KHÔNG nhét dữ liệu vào `learn.html`.
- Không bịa: mọi tham số API, `stop_reason`, CLI flag, hook name/exit code, frontmatter key, model ID phải có trong khoảng dòng `docs/...#Lx-Ly` được trích ở `refs`.
- `[Docs 100%]` → khớp từng ký tự với docs. `[Docs Nền + Pattern Đề]` → primitive lấy từ docs, phần pattern nghiệp vụ ghi rõ là "exam pattern", không gán cho API.
- EN viết trước từ docs tiếng Anh, VI dịch sau; giữ thuật ngữ kỹ thuật tiếng Anh; VI không thêm claim mới.
- Field render qua `rich()` (`lead`, `mechanism.*.h/p`, `demo.caption`, `demo.examples`) chỉ dùng backtick, CẤM `**`.
- `demo.examples`: index chẵn = broken/bad, index lẻ = fixed/good.
- `mechanism.en` 4–5 bước, mỗi `p` ~45–70 từ; số bước EN = VI.
- Model ID trong code mẫu dùng dạng dateless 4.6+ (ví dụ `claude-sonnet-4-6`) như bài 1.1.
- Footer mọi tài liệu mới: `Made by Anh Tu - Share to be share`.
- Git trong sandbox lỗi `xcode-select` → bước Commit chạy ngoài sandbox (hoặc để Anh Tú commit tay).

## Review Focus

1. Bullet Skills bị "đánh dấu phủ" trong `coverage` nhưng đoạn được trỏ tới không thực sự dạy bullet đó → reviewer đọc từng cặp `id → where` và gạch chéo với text CSV, không chỉ tin validator.
2. Code mẫu parse được nhưng gọi hàm/tham số không tồn tại (pseudo-code "hợp lệ cú pháp" như `allow(process_refund)` ở 1.4) → R5 bắt buộc mọi lời gọi SDK/CLI/hook có dòng docs tương ứng trong `refs`.
3. Lệch phiên bản đề thi ↔ docs (`Task`→`Agent`, `fork_session`, 3 vs 4 cấp CLAUDE.md, commands gộp vào skills) bị "sửa" theo docs làm học viên chọn sai đáp án → phải dạy tên theo đề + ghi chú tên mới, không xóa tên đề.
4. Sửa nội dung lab làm `why_en`/`takeaway_en` của câu hỏi liên kết (`questionIds`) mâu thuẫn với bài → R7 đọc lại từng câu.
5. Ref trỏ đúng file nhưng sai đoạn (range không chứa claim) → reviewer mở đúng `#Lx-Ly` và tìm được câu gốc cho từng claim kỹ thuật.

---

## File Structure

| File | Trách nhiệm | Đợt |
| :--- | :--- | :---: |
| Create `scripts/exam_scope.py` | Parse CSV đề cương → `TaskScope`; parse `DOCS_REFERENCE_MAP.md` → `RefMapEntry`; đọc `source_url` frontmatter; CLI in `guideQuote` + ID bullet cho 1 task | 0 |
| Modify `scripts/validate_content.py` | Thêm `validate_strict(...)`, `check_svg_duplicate_attrs(...)`, cờ `--strict` | 0 |
| Create `tests/test_validate_content.py` | Unit test cho 2 file trên bằng lab fixture dạng dict | 0 |
| Modify `data/ccarf/labs/*.json` (30 file) | Nội dung bài + field mới `coverage`, `refs`, `demo.prompt.syntax` | 0 (2 file), 1–5 |
| Modify `data/ccarf/questions.json` | Chỉ khi R7 phát hiện mâu thuẫn | 1–5 |
| Modify `data/manifest.json` | Sinh lại bằng `scripts/sync_manifest.py` | mỗi task |
| Modify `docs/DOCS_REFERENCE_MAP.md` | Bổ sung range mới phát hiện trong quá trình review | 6 |
| Create `docs/CCARF_REVIEW_LOG.md` | Nhật ký mỗi lab: drift ghi nhận, câu hỏi đã sửa, claim "cần kiểm chứng" | 1 (tạo), 1–6 |

**Schema field mới (renderer bỏ qua field lạ, không cần sửa `app.js`):**

```json
"coverage": [
  {"id": "K1", "where": ["mechanism.0"]},
  {"id": "S2", "where": ["mechanism.2", "demo.examples.1"]}
],
"demo": {"prompt": {"title": {...}, "syntax": "python", "code": "..."},
         "extraPrompts": [{"title": {...}, "syntax": "json", "code": "..."}]},
"refs": [{"t": {"en": "...", "vi": "..."}, "u": "https://...", "doc": "docs/<path>.md#L10-L40"}]
```

- `id`: `K<n>` = bullet thứ n cột Knowledge, `S<n>` = bullet thứ n cột Skills (đánh số từ 1 theo thứ tự trong CSV).
- `where` path hợp lệ: `mechanism.<i>` (index vào `mechanism.en`), `demo.examples.<i>`, `demo.prompt`, `demo.extraPrompts.<i>`.
- `syntax` ∈ `{"python", "typescript", "bash", "json", "yaml", "markdown", "text"}`.

---

## Quy trình Review chuẩn (R1–R9) — áp dụng cho MỌI task lab ở Đợt 1–5

- [ ] **R1 – Lấy phạm vi đề:** `/opt/homebrew/bin/python3 scripts/exam_scope.py <task>` → ghi lại danh sách `K1..Kn`, `S1..Sm` và `guideQuote` chuẩn.
- [ ] **R2 – Lấy phạm vi docs:** mở dòng `<task>` trong `docs/DOCS_REFERENCE_MAP.md`, đọc ĐÚNG các range `#Lx-Ly` (không đọc cả file). Nếu một bullet cần primitive nằm ngoài range → `grep -n` trong file đó, đọc tối đa 60 dòng quanh kết quả, ghi range mới vào `docs/CCARF_REVIEW_LOG.md`.
- [ ] **R3 – Grounding Plan (viết vào REVIEW_LOG trước khi sửa):** bảng 3 cột `bullet ID | sẽ dạy ở đâu | dòng docs chứng minh (hoặc "exam pattern")`. Bullet nào không có docs và không phải pattern → ghi "cần kiểm chứng", không viết claim.
- [ ] **R4 – Viết EN:** set `guideQuote` = output R1 nguyên văn; viết lại `mechanism.en` (4–5 bước) sao cho mọi K/S có chỗ; `demo.examples` chẵn-hỏng/lẻ-đúng; điền `coverage`.
- [ ] **R5 – Code mẫu thật:** `demo.prompt.code` (+ `extraPrompts` nếu cần) là SDK/CLI/config thật, có `syntax`, comment giải thích *Why*; mỗi lời gọi API/flag/key trong code phải xuất hiện trong một range của `refs`. Xóa mọi hàm giả định (`allow(...)`, `find_tool_result(...)`, …) hoặc đổi thành hàm người dùng tự định nghĩa có `def` ngay trong snippet.
- [ ] **R6 – `refs`:** mỗi file docs được dùng → 1 entry; `u` = `source_url` trong frontmatter file đó (bỏ dấu `"`); `doc` = `docs/<path>#Lx-Ly`. Ít nhất 1 ref thuộc file có trong map của slug.
- [ ] **R7 – Dịch VI + đối chiếu câu hỏi:** dịch `lead/mechanism/demo/title` sang VI; đọc từng câu trong `questionIds` (`data/ccarf/questions.json`), nếu `why_en`/`takeaway_en` mâu thuẫn bài mới thì sửa và ghi vào REVIEW_LOG.
- [ ] **R8 – Validate:** `/opt/homebrew/bin/python3 scripts/validate_content.py ccarf/<slug> --strict` → Expected: `VALIDATED OK: 1 labs checked, 0 errors`; sau đó `/opt/homebrew/bin/python3 scripts/sync_manifest.py`.
- [ ] **R9 – Commit:** `git add data/ccarf docs/CCARF_REVIEW_LOG.md data/manifest.json && git commit -m "content(ccarf): review <task> <slug> against exam guide + docs"`.

---

## Đợt 0 — Cổng kiểm tự động

### Task 0.1: `exam_scope.py` — parse đề cương & bản đồ docs

**Files:**
- Create: `scripts/exam_scope.py`
- Test: `tests/test_validate_content.py`

**Interfaces:**
- Produces:
  - `@dataclass TaskScope: task: str; title: str; knowledge: list[str]; skills: list[str]`
  - `load_exam_scope(csv_path: str) -> dict[str, TaskScope]` — key `"1.4"`; bullet đã bỏ tiền tố `- ` và khoảng trắng/`\r`.
  - `expected_guide_quote(scope: TaskScope) -> str` — `" ".join(k.rstrip(".") + "." for k in scope.knowledge)`.
  - `@dataclass RefMapEntry: task: str; slug: str; coverage: str; files: list[str]` — `coverage` ∈ `{"docs100", "pattern"}`, `files` là path tương đối trong `docs/` không kèm `#L`.
  - `load_ref_map(map_path: str) -> dict[str, RefMapEntry]` — key là slug; parse các dòng bảng bắt đầu bằng `| **`.
  - `read_source_url(doc_path: str) -> str | None` — dòng `source_url:` trong 15 dòng đầu, bỏ ngoặc kép.
  - CLI: `python3 scripts/exam_scope.py <task>` in `guideQuote` rồi từng dòng `K1: ...`, `S1: ...`.

- [ ] **Step 1: Viết test thất bại**

```python
from exam_scope import load_exam_scope, expected_guide_quote, load_ref_map, read_source_url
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

    def test_ref_map_has_30_slugs_and_coverage_tags(self):
        m = load_ref_map(MAP)
        self.assertEqual(len(m), 30)
        self.assertEqual(m["workflow-enforcement-handoff"].coverage, "docs100")
        self.assertEqual(m["task-decomposition-strategies"].coverage, "pattern")
        self.assertIn("code.claude.com/hooks.md", m["workflow-enforcement-handoff"].files)

    def test_read_source_url(self):
        self.assertEqual(read_source_url(os.path.join(ROOT, "docs", "code.claude.com", "hooks.md")),
                         "https://code.claude.com/docs/en/hooks")
```

- [ ] **Step 2: Chạy test → FAIL**
Run: `/opt/homebrew/bin/python3 -m unittest tests.test_validate_content -v` · Expected: `ModuleNotFoundError: No module named 'exam_scope'`

- [ ] **Step 3: Implement các hàm trên trong `scripts/exam_scope.py`** — CSV đọc bằng `csv.reader` (ô nhiều dòng có ngoặc kép), task ID = token đầu của cột 3.

- [ ] **Step 4: Chạy test → PASS** (cùng lệnh Step 2).

- [ ] **Step 5: Commit** `git add scripts/exam_scope.py tests/test_validate_content.py && git commit -m "feat(validator): parse CCAR-F exam scope and docs reference map"`

### Task 0.2: `validate_content.py --strict`

**Files:**
- Modify: `scripts/validate_content.py` (thêm hàm sau `validate_lab_and_questions`, sửa `main()` tại dòng 71–115)
- Test: `tests/test_validate_content.py`

**Interfaces:**
- Consumes: `TaskScope`, `RefMapEntry`, `expected_guide_quote`, `read_source_url` từ Task 0.1.
- Produces:
  - `check_svg_duplicate_attrs(svg: str) -> list[str]` — mỗi thẻ có attr trùng tên → 1 lỗi `"duplicate attribute '<name>' in <tag>"`.
  - `validate_strict(cert: str, lab: dict, scope: TaskScope, ref_entry: RefMapEntry) -> list[str]` — các luật:
    1. `normalize(lab.guideQuote) == normalize(expected_guide_quote(scope))` (normalize = gộp whitespace).
    2. `coverage` phủ đủ `K1..Kn`, `S1..Sm`; không có ID lạ; mỗi `where` resolve được trong lab.
    3. `refs` ≥ 1; mỗi ref: `u == read_source_url(doc_file)`; ≥ 1 ref có file ∈ `ref_entry.files`.
    4. `demo.prompt` và mọi `extraPrompts[i]` có `syntax` hợp lệ; `python` → `ast.parse` OK; `json` → `json.loads` OK.
    5. `check_svg_duplicate_attrs(lab.diagram)` rỗng.
  - CLI: `validate_content.py [targets...] [--strict]`; `--strict` chỉ áp cho cert `ccarf` (các cert khác giữ luật cũ).

- [ ] **Step 1: Viết test thất bại** (fixture = deep copy của `data/ccarf/labs/agentic-loop-lifecycle.json` rồi chỉnh)

```python
class TestStrict(unittest.TestCase):
    def setUp(self):
        self.scope = load_exam_scope(CSV); self.refmap = load_ref_map(MAP)
        self.lab = json.load(open(os.path.join(ROOT, "data/ccarf/labs/agentic-loop-lifecycle.json")))
        self.lab["guideQuote"] = expected_guide_quote(self.scope["1.1"])
        self.lab["coverage"] = [{"id": i, "where": ["mechanism.0"]} for i in ("K1","K2","K3","S1","S2","S3")]
        self.lab["demo"]["prompt"]["syntax"] = "python"
        self.lab["demo"]["extraPrompts"][0]["syntax"] = "python"
    def errs(self): return validate_strict("ccarf", self.lab, self.scope["1.1"], self.refmap["agentic-loop-lifecycle"])

    def test_valid_lab_passes(self): self.assertEqual(self.errs(), [])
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
        self.assertEqual(check_svg_duplicate_attrs('<svg a="1" aria-label="x"aria-label="y">'),
                         ["duplicate attribute 'aria-label' in <svg>"])
```

- [ ] **Step 2: Chạy → FAIL** `/opt/homebrew/bin/python3 -m unittest tests.test_validate_content -v` · Expected: `ImportError: cannot import name 'validate_strict'`
- [ ] **Step 3: Implement** — import `exam_scope` qua `sys.path` thư mục `scripts/`; `where` resolve: `mechanism.i` → `i < len(mechanism.en)`, `demo.examples.i`, `demo.prompt` (tồn tại), `demo.extraPrompts.i`. Regex thẻ SVG: `<([a-zA-Z]\w*)[^>]*>`, tên attr: `([\w:-]+)="`.
- [ ] **Step 4: Chạy → PASS**, rồi `/opt/homebrew/bin/python3 -m unittest discover -s tests` · Expected: `OK` (11 test cũ + test mới).
- [ ] **Step 5: Chạy baseline strict** `/opt/homebrew/bin/python3 scripts/validate_content.py ccarf --strict | head -1` · Expected: `VALIDATION FAILED (...)` — đây là backlog của Đợt 1–5, lưu output vào `docs/CCARF_REVIEW_LOG.md` mục "Baseline".
- [ ] **Step 6: Commit** `git commit -am "feat(validator): add --strict exam-coverage and refs checks for ccarf"`

### Task 0.3: Dọn lỗi non-strict có sẵn (baseline xanh)

**Files:** Modify `data/ccarf/labs/path-specific-rules.json` (8 lỗi `**`), `data/ccarf/labs/builtin-tool-selection.json` (2 lỗi `**`); Create `docs/CCARF_REVIEW_LOG.md` (nếu Step 5 Task 0.2 chưa tạo).

- [ ] **Step 1:** `/opt/homebrew/bin/python3 scripts/validate_content.py ccarf` · Expected hiện tại: `VALIDATION FAILED (10 errors)`.
- [ ] **Step 2:** thay `**X**` bằng `` `X` `` nếu X là identifier/path, ngược lại bỏ dấu `**`.
- [ ] **Step 3:** chạy lại · Expected: `VALIDATED OK: 30 labs checked, 0 errors` (chế độ thường, mọi cert).
- [ ] **Step 4: Commit** `git commit -am "fix(ccarf): remove forbidden markdown bold from rich() fields"`

---

## Đợt 1 — Domain 1: Agentic Architecture & Orchestration (27%) — 7 task

Mỗi task: **Files** = `data/ccarf/labs/<slug>.json` (+ `data/ccarf/questions.json` nếu R7 cần) · **Steps** = R1–R9 · **Done** = R8 pass. Cột "Baseline" lấy từ quét ngày 2026-11-27 (`K a/n` = số bullet Knowledge có trong `guideQuote`; `S` = Skills; `syntax` = code mẫu có parse được như Python không).

| Task | Task đề | Slug | CSV dòng | Baseline | Quyết định riêng / lưu ý drift |
| :--- | :---: | :--- | :---: | :--- | :--- |
| 1.A | 1.4 | `workflow-enforcement-handoff` | L20 | K2/3 S0/3, SVG trùng `aria-label`, code giả (`allow`, `find_tool_result`) | **Pilot — làm đầu tiên, Anh Tú duyệt trước khi chạy tiếp.** Code mẫu = cấu hình `PreToolUse` hook matcher cho tool refund trong `.claude/settings.json` (syntax `json`) + script hook Python đọc JSON từ stdin, chặn bằng exit code `2` hoặc `permissionDecision: "deny"` (kiểm tại `hooks.md#L880-L960`). Gate dựa trên dữ kiện thật: nếu `hooks.md#L373-L415` xác nhận input có `transcript_path` → đọc kết quả `get_customer` từ transcript; nếu không → `PostToolUse` của `get_customer` ghi file state, `PreToolUse` đọc file đó. S2 (decompose + parallel) là exam pattern, ghi rõ. S3 handoff: JSON gồm đúng 4 field của CSV `customer_id, root_cause, refund_amount, recommended_action`. Xóa `aria-label` trùng. |
| 1.B | 1.1 | `agentic-loop-lifecycle` | L1 | K3/3 S0/3, đã có refs | Chỉ bổ sung: `guideQuote` nguyên văn (hiện đã cắt ngoặc "(Claude reasons…)"), `coverage`, `syntax: "python"` cho prompt + extraPrompts. Không viết lại nội dung. |
| 1.C | 1.2 | `agentic-architecture` | L6 | K2/4 S0/4, prompt không phải Python | Phủ K4 (risk overly narrow decomposition) + S3 (iterative refinement loop coordinator → re-delegate → re-synthesize). Primitive: subagent context cô lập (`sub-agents.md#L519-L609`). Gắn `syntax` đúng loại thực tế. |
| 1.D | 1.3 | `subagent-spawning-context` | L13 | K2/4 S0/4 | Drift bắt buộc ghi trong mechanism: đề dùng `Task` + `allowedTools` có `"Task"`; docs mới là `Agent`, `Task` còn là alias (`agent-sdk/python.md#L1067-L1083`). Code `AgentDefinition` lấy đúng field từ `agent-sdk/python.md#L456-L475`. S3: nhiều lời gọi Task trong MỘT response để chạy song song. |
| 1.E | 1.5 | `hooks-tool-interception` | L25 | K3/3 S0/3 | S1 normalize Unix timestamp / ISO 8601 / status code bằng `PostToolUse` (`updatedMCPToolOutput` — kiểm tại `hooks.md#L1160-L1205`). S2 chặn refund > $500 và chuyển escalation. Tránh lặp nội dung 1.A: 1.A = thứ tự prerequisite, 1.E = biến đổi dữ liệu + ngưỡng chính sách. |
| 1.F | 1.6 | `task-decomposition-strategies` | L30 | K3/3 S0/3, `pattern` | Primitive "khi nào prompt chaining" từ `claude-prompting-best-practices.md#L295-L300`; per-file pass + cross-file integration pass và "add tests to legacy codebase" là exam pattern. |
| 1.G | 1.7 | `session-state-resumption` | L35 | K2/4 S0/4, prompt không phải Python | Drift: CSV viết `fork_session`; CLI là `--fork-session`, SDK Python `fork_session=True` / TS `forkSession: true` (kiểm `agent-sdk/sessions.md#L24-L80`, `agent-sdk/python.md#L222-L244`). Code chính `syntax: "bash"` cho `--resume <session-name>`; extraPrompt Python SDK. |

**Checkpoint Đợt 1:** `/opt/homebrew/bin/python3 scripts/validate_content.py ccarf/agentic-loop-lifecycle ccarf/agentic-architecture ccarf/subagent-spawning-context ccarf/workflow-enforcement-handoff ccarf/hooks-tool-interception ccarf/task-decomposition-strategies ccarf/session-state-resumption --strict` · Expected: `VALIDATED OK: 7 labs checked, 0 errors`. Mở `learn.html` → Domain 1, kiểm khối "Tài liệu tham chiếu chính thức" hiện ở cả 7 bài, bấm thử 1 link/bài.

## Đợt 2 — Domain 3: Claude Code Configuration & Workflows (20%) — 6 task

| Task | Task đề | Slug | CSV dòng | Baseline | Quyết định riêng / lưu ý drift |
| :--- | :---: | :--- | :---: | :--- | :--- |
| 2.A | 3.1 | `claude-md-hierarchy` | L80 | K1/4 S0/4 | Drift: đề nêu 3 cấp (user/project/directory); docs `memory.md#L49-L103` có thêm Managed policy và `CLAUDE.local.md` → dạy 3 cấp theo đề, ghi chú cấp bổ sung. S4: `/memory` để xem file đang nạp. Code `syntax: "markdown"` (CLAUDE.md với `@import`). |
| 2.B | 3.2 | `slash-commands-skills` | L87 | K1/4 S0/5 | Drift: custom commands đã gộp vào skills (`slash-commands.md` là bản sao `skills.md`) → giữ `.claude/commands/` theo đề + ghi chú. Frontmatter `context: fork`, `allowed-tools`, `argument-hint` kiểm tại `skills.md#L226-L322`. Code `syntax: "markdown"` (SKILL.md có YAML frontmatter). |
| 2.C | 3.3 | `path-specific-rules` | L95 | K1/3 S0/3 (lỗi `**` đã dọn ở 0.3) | Ví dụ bắt buộc từ CSV: `paths: ["terraform/**/*"]` và `**/*.test.tsx`. Kiểm cú pháp `paths:` tại `memory.md#L104-L155`. |
| 2.D | 3.4 | `plan-mode-vs-direct` | L100 | K1/4 S0/4 | K4/S3 Explore subagent: thêm ref `code.claude.com/sub-agents.md#L19-L65` (đã có trong map của 5.4). S4: plan cho migration rồi direct execution. |
| 2.E | 3.5 | `iterative-refinement` | L107 | K1/4 S0/5 | Interview pattern và "một message cho lỗi tương tác vs tuần tự cho lỗi độc lập": R2 phải tìm trong `best-practices.md#L134-L166`; không thấy → đánh dấu exam pattern trong REVIEW_LOG (map đang ghi `[Docs 100%]`, cần hạ nhãn ở Đợt 6 nếu đúng). |
| 2.F | 3.6 | `cicd-integration` | L115 | K1/4 S0/5 | Flag `-p`/`--print`, `--output-format json`, `--json-schema` từ `headless.md#L11-L44`, `#L94-L107`. K4 session isolation khi review (liên kết 4.6). Code `syntax: "bash"` hoặc `yaml` (GitHub Actions). |

**Checkpoint Đợt 2:** lệnh `--strict` với 6 slug trên · Expected: `VALIDATED OK: 6 labs checked, 0 errors`.

## Đợt 3 — Domain 4: Prompt Engineering & Structured Output (20%) — 6 task

| Task | Task đề | Slug | CSV dòng | Baseline | Quyết định riêng / lưu ý drift |
| :--- | :---: | :--- | :---: | :--- | :--- |
| 3.A | 4.1 | `explicit-criteria-precision` | L123 | K1/3 S0/3, `pattern` | Câu ví dụ nguyên văn đề: "flag comments only when claimed behavior contradicts actual code behavior". S2 tắt tạm category false-positive cao là exam pattern. |
| 3.B | 4.2 | `few-shot-consistency` | L128 | K1/4 S0/5 | 2–4 ví dụ, có reasoning vì sao chọn A thay vì B; thẻ `<examples>` theo `claude-prompting-best-practices.md#L52-L70`. |
| 3.C | 4.3 | `prompt-structured-output` | L136 | K2/4 S0/6 (nhiều Skills nhất) | `tool_choice`: `"auto"`, `"any"`, `{"type": "tool", "name": "extract_metadata"}`; docs có thêm `"none"` → ghi chú. K3: schema đúng cú pháp vẫn sai ngữ nghĩa (tổng không khớp). S4–S5: field nullable, enum `"unclear"` / `"other"` + detail. Kiểm `define-tools.md#L64-L93`, `structured-outputs.md#L16-L80`. |
| 3.D | 4.4 | `validation-retry-feedback` | L145 | K1/4 S0/4, `pattern` | Retry kèm lỗi validation cụ thể (`is_error` tại `handle-tool-calls.md#L47-L51`); retry vô ích khi dữ liệu không có trong nguồn; `detected_pattern`, `calculated_total` vs `stated_total`, `conflict_detected` là field do người thiết kế schema đặt (ghi rõ không phải field API). |
| 3.E | 4.5 | `batch-processing-strategy` | L152 | K1/4 S0/4 | Số liệu kiểm tại `batch-processing.md#L18-L78`: giảm 50%, tối đa 24 giờ, `custom_id`; không multi-turn tool calling trong 1 request. S2 phép tính: cửa sổ 4 giờ + xử lý 24 giờ ≤ SLA 30 giờ. |
| 3.F | 4.6 | `multi-instance-review` | L159 | K1/3 S0/3, `pattern` | Instance review độc lập không có reasoning context của generator; S3 self-reported confidence để định tuyến là exam pattern. Liên kết chéo 3.6 và 1.6 (per-file + integration pass), không lặp nội dung. |

**Checkpoint Đợt 3:** `--strict` 6 slug · Expected: `VALIDATED OK: 6 labs checked, 0 errors`.

## Đợt 4 — Domain 2: Tool Design & MCP Integration (18%) — 5 task

| Task | Task đề | Slug | CSV dòng | Baseline | Quyết định riêng / lưu ý drift |
| :--- | :---: | :--- | :---: | :--- | :--- |
| 4.A | 2.1 | `tool-design-mcp` | L42 | K2/4 S0/4 | Ví dụ bắt buộc từ CSV: `analyze_content` → `extract_web_results`; tách `analyze_document` → `extract_data_points`, `summarize_content`, `verify_claim_against_source`. K4/S4: từ khóa trong system prompt lấn át tool description. |
| 4.B | 2.2 | `mcp-error-responses` | L49 | K2/4 S0/4, `pattern` | `isError` (MCP/TS) vs `"is_error": True` (Messages API/Python) theo `custom-tools.md#L124-L134`. `errorCategory`, `isRetryable` là payload do mình thiết kế bên trong content lỗi — ghi rõ, không trình bày như field chuẩn MCP. S4 access failure vs kết quả rỗng hợp lệ. |
| 4.C | 2.3 | `scoped-tool-choice` | L56 | K2/4 S0/5, prompt không phải Python | 18 vs 4–5 tool là exam pattern; primitive `tools`/`disallowedTools` (`sub-agents.md#L225-L275`), `tool_choice` (`define-tools.md#L64-L93`). S2 `fetch_url` → `load_document`; S3 `verify_fact` cho synthesis agent. |
| 4.D | 2.4 | `mcp-server-scoping` | L64 | K2/4 S0/5 | Project `.mcp.json` / user `~/.claude.json` + `${GITHUB_TOKEN}` (`mcp.md#L419-L502`); docs có thêm local scope → ghi chú. K4/S5 MCP resources nằm ngoài range map → R2 grep `resources` trong `mcp.md`, thêm ref và ghi range mới vào REVIEW_LOG. |
| 4.E | 2.5 | `builtin-tool-selection` | L72 | K3/4 S0/5 (lỗi `**` đã dọn) | K4/S3: Edit thất bại do anchor không duy nhất → Read + Write. S4–S5: Grep tìm entry point rồi Read theo import; truy wrapper module qua tên export. Ví dụ `**/*.test.tsx` cho Glob. |

**Checkpoint Đợt 4:** `--strict` 5 slug · Expected: `VALIDATED OK: 5 labs checked, 0 errors`.

## Đợt 5 — Domain 5: Context Management & Reliability (15%) — 6 task

| Task | Task đề | Slug | CSV dòng | Baseline | Quyết định riêng / lưu ý drift |
| :--- | :---: | :--- | :---: | :--- | :--- |
| 5.A | 5.1 | `case-facts-context` | L164 | K1/4 S0/6, chỉ 1 câu hỏi | Block "case facts" ngoài lịch sử đã tóm tắt; trim 40+ field còn 5; "lost in the middle" → R2 tìm trong `claude-prompting-best-practices.md` (long-context tips), không có thì exam pattern. Ghi vào REVIEW_LOG: lab cần thêm câu hỏi (ngoài phạm vi plan này). |
| 5.B | 5.2 | `escalation-ambiguity` | L173 | K2/4 S0/5, `pattern` | 3 trigger: khách đòi người thật, policy gap/exception, không tiến triển; sentiment và self-reported confidence không đáng tin; nhiều khách khớp → hỏi thêm định danh. Ví dụ price-match đối thủ khi policy chỉ nói giá own-site. |
| 5.C | 5.3 | `error-propagation-recovery` | L181 | K1/4 S0/4, `pattern` | Phân vai rõ với 2.2: 2.2 = format lỗi của một tool; 5.3 = subagent → coordinator (failure type, query đã thử, partial results, alternatives) + coverage annotations trong synthesis. |
| 5.D | 5.4 | `codebase-exploration-context` | L188 | K1/4 S0/5 | Explore subagent (`sub-agents.md#L19-L65`), scratchpad, `/compact` (`context-window.md#L58-L91`), manifest crash recovery là exam pattern. |
| 5.E | 5.5 | `confidence-calibration-review` | L196 | K1/4 S0/4, `pattern`, chỉ 1 câu hỏi | Ví dụ "97% overall" che lỗi theo loại tài liệu; stratified random sampling; calibrate ngưỡng bằng labeled validation set. Primitive eval từ `develop-tests.md#L39-L70`. |
| 5.F | 5.6 | `provenance-multi-source-synthesis` | L203 | K1/4 S0/5, `pattern` | `citations` (`citations.md#L17-L94`) là primitive; claim-source mapping, annotate số liệu mâu thuẫn, ngày xuất bản, render theo loại nội dung (bảng/prose/list) là exam pattern. |

**Checkpoint Đợt 5:** `--strict` 6 slug · Expected: `VALIDATED OK: 6 labs checked, 0 errors`.

---

## Đợt 6 — Khóa cổng & đồng bộ tài liệu

### Task 6.1: Bật strict làm mặc định cho CCAR-F và cập nhật bản đồ

**Files:** Modify `scripts/validate_content.py`, `docs/DOCS_REFERENCE_MAP.md`, `docs/CCARF_REVIEW_LOG.md`, `.agents/skills/claude-certified-author/SKILL.md` (Step 4 workflow); Test `tests/test_validate_content.py`.

- [ ] **Step 1: Test thất bại** `test_ccarf_strict_by_default`: gọi `main()` với `argv=["ccarf"]` trên một bản copy lab thiếu `coverage` trong thư mục tạm → exit code `1`.
- [ ] **Step 2: Chạy → FAIL.**
- [ ] **Step 3: Implement** — cert `ccarf` luôn chạy `validate_strict`; cờ `--strict` giữ để tương thích.
- [ ] **Step 4: Toàn bộ kiểm tra** `/opt/homebrew/bin/python3 scripts/validate_content.py && /opt/homebrew/bin/python3 -m unittest discover -s tests` · Expected: `VALIDATED OK: 123 labs checked, 0 errors` và `OK`.
- [ ] **Step 5: Đồng bộ tài liệu** — chép các range mới từ REVIEW_LOG vào cột 4 của `DOCS_REFERENCE_MAP.md`; đổi nhãn độ phủ những bài R2/R3 kết luận là pattern (ví dụ 3.5 nếu đúng); cập nhật SKILL.md: thêm `coverage`, `syntax`, `--strict` vào Hard Rules.
- [ ] **Step 6: Commit** `git commit -am "chore(ccarf): enforce strict validation by default; sync reference map"`

---

## Thứ tự & điểm dừng

```mermaid
flowchart LR
    D0["Đợt 0<br/>Cổng kiểm"] --> P["Pilot 1.4<br/>Anh Tú duyệt"]
    P --> D1["Đợt 1<br/>Domain 1 (6 bài còn lại)"]
    D1 --> D2["Đợt 2<br/>Domain 3"] --> D3["Đợt 3<br/>Domain 4"] --> D4["Đợt 4<br/>Domain 2"] --> D5["Đợt 5<br/>Domain 5"] --> D6["Đợt 6<br/>Khóa strict"]
```

- Dừng bắt buộc sau Pilot 1.4: nếu Anh Tú muốn đổi phong cách/độ sâu, sửa Quy trình R1–R9 trước khi nhân ra 28 bài còn lại.
- Mỗi checkpoint đợt: Anh Tú xem trên `learn.html` trước khi sang đợt sau.

---
*Made by Anh Tu - Share to be share*

