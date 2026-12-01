# Single-Source Docs, Inline Mechanism Code & Official Doc Figures Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Mọi task sửa lab PHẢI đọc `.agents/skills/claude-certified-author/SKILL.md`.

**Goal:** Chuyển toàn bộ nguồn đối chiếu tài liệu sang kho duy nhất `/Users/anhtus/Documents/Development/Documentary/vuanhtu1993.github.io/sources/documentations` (bản crawl `2026-11-30`), nâng cấp UI + Validator hỗ trợ **inline code ngay trong từng bước `mechanism`** kèm **sơ đồ chính thức `demo.docFigures`**, và nâng cấp toàn bộ 7 bài Domain 1 (`1.1 → 1.7`) theo chuẩn mới.

**Architecture:**
1. **Đợt A (Hạ tầng Nguồn Duy Nhất & Validator — 2 task):** `scripts/exam_scope.py` và `scripts/validate_content.py` đọc tài liệu từ `CLAUDE_DOCS_ROOT` (mặc định `/Users/anhtus/Documents/Development/Documentary/vuanhtu1993.github.io/sources/documentations`), tự động chuẩn hoá path `<domain>/docs/en/<subpath>.md`; xoá 2 thư mục cũ `certification-review-platform/docs/platform.claude.com` & `code.claude.com`. Mở rộng `validate_strict` bắt buộc: (a) `mechanism.en` / `mechanism.vi` có inline `code` + `syntax` (tối thiểu 3 bước/bài, khớp EN↔VI, pass `ast.parse`/`json.loads`), và (b) mỗi phần tử `demo.docFigures` phải trỏ tới dòng `#L<n>` có thật trong file nguồn chứa thẻ `![` với đúng URL `src`.
2. **Đợt B (UI `learn.html` / `app.js` / `app.css` — 1 task):** `renderGuide(lab)` render inline code block (`.code.inline`) ngay bên dưới từng bước `mechanism[i]` bằng Highlight.js + nút Copy; `renderDemo(lab)` render khung sơ đồ chính thức `.doc-figs` từ `demo.docFigures` (kèm xử lý nền sáng nhẹ cho SVG/PNG trong Dark mode).
3. **Đợt C (Nâng cấp 7 bài Domain 1 `1.1 → 1.7` — 7 task):** Cập nhật khoảng dòng `refs[]` + `DOCS_REFERENCE_MAP.md` theo bản crawl `2026-11-30`, bổ sung Definition Anatomy + inline `code`/`syntax` cho từng bước `mechanism`, và gắn sơ đồ chính thức `demo.docFigures` từ `sources/documentations`.

**Tech Stack:** Python 3 (`/opt/homebrew/bin/python3`, stdlib `ast`, `json`, `os`, `re`, `unittest`), Vanilla JS (`assets/js/app.js`, Highlight.js v11.11.1 self-hosted), CSS Variables (`assets/css/app.css`), Node.js v22 `vm`.

**Spec:**
- Authoring skill mới: `.agents/skills/claude-certified-author/SKILL.md`
- Kho tài liệu chuẩn duy nhất: `/Users/anhtus/Documents/Development/Documentary/vuanhtu1993.github.io/sources/documentations`
- Đánh giá & thiết kế: artifact `domain1-evaluation.md`

## Global Constraints

- Mọi đường dẫn code trong plan tính từ `certification-review-platform/`.
- Nguồn docs duy nhất: `/Users/anhtus/Documents/Development/Documentary/vuanhtu1993.github.io/sources/documentations` (hỗ trợ override qua biến môi trường `CLAUDE_DOCS_ROOT`).
- Không bịa URL ảnh: `demo.docFigures[i].src` bắt buộc lấy nguyên văn từ thẻ `![alt](url)` tại đúng dòng `demo.docFigures[i].doc` trong `sources/documentations/`.
- Mỗi bước `mechanism` có `code` phải có `"syntax"` ∈ `{"python", "typescript", "bash", "json", "yaml", "markdown", "text"}`; `mechanism.en[i]` có `code` thì `mechanism.vi[i]` cũng phải có `code` và cùng `syntax`.
- `rich()` fields (`lead`, `mechanism.*.h/p`, `demo.caption`, `demo.examples`, `demo.docFigures.*.caption`) chỉ dùng inline backticks `` `code` ``, CẤM `**bold**` ngoài backtick.
- Footer mọi tài liệu markdown mới: `Made by Anh Tu - Share to be share`.

## Review Focus

1. **Chuẩn hoá đường dẫn doc giữa format cũ và mới:** `normalize_doc_relpath` phải xử lý đúng cả 3 dạng (`docs/code.claude.com/hooks.md`, `code.claude.com/hooks.md`, `code.claude.com/docs/en/hooks.md`) về cùng một path `code.claude.com/docs/en/hooks.md` để `DOCS_REFERENCE_MAP.md` và `refs[].doc` khớp 100%.
2. **Chống bịa hình minh hoạ (`docFigures` provenance):** validator phải mở đúng dòng `#L<n>` của file markdown trong `sources/documentations` và kiểm tra dòng đó có chứa `fig["src"]`, tránh việc subagent tự chế URL Cloudinary.
3. **Inline code trong `mechanism` bị lỗi cú pháp hoặc lệch EN/VI:** `validate_strict` phải chạy `_validate_code_block` cho cả `mechanism.en[i]` và `mechanism.vi[i]`, đồng thời kiểm tra `bool(en[i].get("code")) == bool(vi[i].get("code"))` và `en[i].get("syntax") == vi[i].get("syntax")`.
4. **Sơ đồ SVG trong suốt bị chìm trên nền Dark mode:** hầu hết SVG từ `code.claude.com` (`hooks-lifecycle.svg`, `agent-loop-diagram.svg`, `subagents-vs-agent-teams-light.png`) được thiết kế cho nền sáng → `.doc-fig-img` trong Dark mode cần nền sáng dịu hoặc viền/surface phù hợp để chữ đen trong SVG/PNG vẫn đọc rõ.
5. **Test `sw.js` bị gãy mỗi lần bump `CACHE` version:** sửa `tests/test_subpath_readiness.py`, `tests/test_sw_cache.py`, `tests/test_highlight.py` đọc/kiểm regex `luyende-cf-local-v\d+` để nâng `v6 → v7` không làm gãy test cũ.

---

## File Structure

| File | Trách nhiệm | Đợt |
| :--- | :--- | :---: |
| Modify `scripts/exam_scope.py` | Thêm `DEFAULT_DOCS_ROOT` (`CLAUDE_DOCS_ROOT`), `normalize_doc_relpath(doc: str) -> str`, `resolve_doc_fullpath(doc: str, docs_root: str) -> str`; dùng `normalize_doc_relpath` khi parse `DOCS_REFERENCE_MAP.md` | A |
| Modify `scripts/validate_content.py` | Dùng `DEFAULT_DOCS_ROOT` & `normalize_doc_relpath`; mở rộng `validate_strict` kiểm inline `code`/`syntax` trong `mechanism` (≥ 3 bước có code, parity EN/VI) và kiểm `demo.docFigures` (tồn tại đúng dòng `#L<n>` & `src` khớp file nguồn); kiểm `**bold**` trên `docFigures[].caption` | A |
| Delete `docs/platform.claude.com/` & `docs/code.claude.com/` | Xoá bản crawl cũ để giữ đúng 1 nguồn duy nhất | A |
| Modify `tests/test_validate_content.py` | Thêm unit test cho `normalize_doc_relpath`, inline `mechanism` code validation, và `docFigures` validation | A |
| Modify `assets/js/app.js` | Tách helper `renderCodeBox(title, syntax, code, isInline)`; gọi trong `renderGuide` (khi `st.code` tồn tại) và `renderDemo`; render `demo.docFigures` trong `renderDemo` | B |
| Modify `assets/css/app.css` | Style `.step .code.inline`, `.doc-figs`, `.doc-fig`, `.doc-fig-img` (hỗ trợ đọc rõ SVG/PNG nền sáng trong Dark mode) | B |
| Modify `sw.js` & `tests/test_*.py` | Bump `CACHE = 'luyende-cf-local-v7'`; nới assertion version trong test thành regex `luyende-cf-local-v\d+`; thêm test render `mechanism` inline code & `docFigures` trong `tests/test_highlight.py` | B |
| Modify `docs/DOCS_REFERENCE_MAP.md` | Cập nhật đường dẫn & số dòng `#Lstart-Lend` của 30 bài theo kho `sources/documentations` (`2026-11-30`) | A & C |
| Modify `data/ccarf/labs/*.json` (7 bài Domain 1) | Bổ sung Definition Anatomy + inline `code`/`syntax` cho `mechanism`, thêm `demo.docFigures`, cập nhật số dòng `refs[]` theo `sources/documentations` | C |

---

## Đợt A — Hạ tầng Nguồn Docs Duy Nhất & Validator Mới

### Task A.1: Chuyển `exam_scope.py` & `validate_content.py` sang nguồn `sources/documentations` và xoá bản crawl cũ

**Files:**
- Modify: `scripts/exam_scope.py`
- Modify: `scripts/validate_content.py`
- Modify: `docs/DOCS_REFERENCE_MAP.md` (cập nhật các khoảng dòng bị dịch chuyển trong bản crawl `2026-11-30`)
- Delete: `docs/platform.claude.com/`, `docs/code.claude.com/`
- Test: `tests/test_validate_content.py`

**Interfaces:**
- Produces in `scripts/exam_scope.py`:
  - `DEFAULT_DOCS_ROOT = os.environ.get("CLAUDE_DOCS_ROOT", "/Users/anhtus/Documents/Development/Documentary/vuanhtu1993.github.io/sources/documentations")`
  - `normalize_doc_relpath(doc: str) -> str`:
    - Bỏ fragment `#...` nếu có; bỏ tiền tố `docs/` nếu có.
    - Nếu bắt đầu bằng `code.claude.com/` hoặc `platform.claude.com/` mà phần sau chưa có `docs/en/`, chèn `docs/en/` ngay sau tên domain (ví dụ `code.claude.com/hooks.md` → `code.claude.com/docs/en/hooks.md`).
  - `load_ref_map(map_path)` lưu `files` đã qua `normalize_doc_relpath`.

- [ ] **Step 1: Viết test thất bại trong `tests/test_validate_content.py`**
  - Test `normalize_doc_relpath` với 3 dạng đầu vào đều trả về `"code.claude.com/docs/en/hooks.md"`.
  - Test mọi đường dẫn và khoảng dòng `#Lstart-Lend` trong `docs/DOCS_REFERENCE_MAP.md` đều tồn tại và nằm trong giới hạn số dòng của file thật trong `DEFAULT_DOCS_ROOT`.

- [ ] **Step 2: Chạy test → xác nhận FAIL (RED)**
  Run: `/opt/homebrew/bin/python3 -m unittest tests.test_validate_content -v` (chạy `BypassSandbox: true` khi cần đọc ngoài workspace `/Users/anhtus/Documents/Development/...`).

- [ ] **Step 3: Implement `normalize_doc_relpath`, cập nhật `DOCS_REFERENCE_MAP.md` và xoá 2 thư mục cũ**
  - Cập nhật `scripts/exam_scope.py` và `scripts/validate_content.py` dùng `DEFAULT_DOCS_ROOT` + `normalize_doc_relpath`.
  - Kiểm tra và cập nhật các khoảng dòng `#Lstart-Lend` bị dịch chuyển trong `docs/DOCS_REFERENCE_MAP.md` (ví dụ `hooks.md` đã tăng lên 2191 dòng) để 30/30 dòng trong bảng đều hợp lệ trên kho `2026-11-30`.
  - Xoá `certification-review-platform/docs/platform.claude.com` và `certification-review-platform/docs/code.claude.com`.

- [ ] **Step 4: Chạy test → xác nhận PASS (GREEN)**
  Run: `/opt/homebrew/bin/python3 -m unittest tests.test_validate_content -v`

### Task A.2: Mở rộng `validate_strict` cho Inline `mechanism` Code và `demo.docFigures`

**Files:**
- Modify: `scripts/validate_content.py`
- Test: `tests/test_validate_content.py`

**Interfaces:**
- Additional rules in `validate_strict(cert, lab, scope, ref_entry)`:
  - **Rule 6 (Inline code in `mechanism`):**
    - Đếm số bước trong `mechanism.en` có trường `"code"` không rỗng: phải `>= 3` (error message chứa `"mechanism inline code"`).
    - Với mỗi index `i`, `bool(en[i].get("code")) == bool(vi[i].get("code"))` và `en[i].get("syntax") == vi[i].get("syntax")` (error message chứa `"mechanism.vi[i]"`).
    - Mọi bước có `"code"` trong `en` và `vi` phải qua `_validate_code_block(prefix, f"mechanism.{lang}[{i}]", st)`.
  - **Rule 7 (`demo.docFigures` validation):**
    - Nếu `demo.get("docFigures")` có mặt: phải là `list`; với mỗi phần tử `fig` tại `i`:
      - `fig.get("src")` bắt đầu bằng `"https://"` hoặc `"assets/img/docs/"`.
      - `fig.get("alt")` là chuỗi không rỗng.
      - `fig.get("caption")` có cả `"en"` và `"vi"` không rỗng, và không chứa `**` ngoài backtick (thêm vào `rich_fields` trong `validate_lab_and_questions`).
      - `fig.get("doc")` có định dạng `<path>#L<line>` (hoặc `#L<s>-L<e>`), file tồn tại trong `DOCS_ROOT`, và khoảng dòng đó trong file markdown thật **phải chứa `fig["src"]`** (error message chứa `"docFigures"`).

- [ ] **Step 1: Viết unit test thất bại trong `TestStrict` (`tests/test_validate_content.py`)**
  - `test_missing_mechanism_inline_code_fails`
  - `test_mechanism_en_vi_code_mismatch_fails`
  - `test_mechanism_invalid_python_syntax_fails`
  - `test_doc_figure_verifies_src_at_doc_line` (test cả case khớp thật trên `hooks.md#L17` → PASS và case bịa URL / sai dòng → FAIL).

- [ ] **Step 2: Chạy test → xác nhận FAIL (RED).**
- [ ] **Step 3: Implement Rule 6 & Rule 7 trong `scripts/validate_content.py`.**
- [ ] **Step 4: Chạy test → xác nhận PASS (GREEN).**

---

## Đợt B — Nâng cấp UI `learn.html` (`app.js`, `app.css`, `sw.js`)

### Task B.1: Render Inline Code trong `mechanism` + Khung sơ đồ chính thức `demo.docFigures`

**Files:**
- Modify: `assets/js/app.js:397-412, 602-635`
- Modify: `assets/css/app.css:240-295`
- Modify: `sw.js:11`
- Modify: `tests/test_highlight.py`, `tests/test_subpath_readiness.py`, `tests/test_sw_cache.py`

**Interfaces:**
- In `assets/js/app.js`:
  - `renderCodeBox(title, syntax, rawCode, isInline)`:
    - Dùng chung cho cả `mechanism[i]` (`isInline = true`, class `"code inline"`) và `demo.prompt` / `extraPrompts` (`isInline = false`, class `"code"`).
    - Khi `isInline === true` và không có `title`, header vẫn hiển thị gọn nhãn ngôn ngữ `<span class="code-lang">PYTHON</span>` + nút Copy `<button class="code-copy" type="button" data-ccopy>Copy / Sao chép</button>`.
  - `renderGuide(lab)`: trong mỗi `.step`, sau `<p>'+rich(st.p)+'</p>`, nếu `st.code` tồn tại thì nối thêm `renderCodeBox(st.codeTitle ? T(st.codeTitle) : "", st.syntax, st.code, true)`.
  - `renderDemo(lab)`: nếu `dm.docFigures && dm.docFigures.length`, render `<div class="doc-figs">` gồm các `<figure class="doc-fig">` với `<div class="doc-fig-img"><img src="'+esc(fg.src)+'" alt="'+esc(fg.alt||"")+'" loading="lazy"></div><figcaption><span class="doc-fig-tag">'+L("Official Anthropic Diagram","Sơ đồ chính thức Anthropic")+'</span>'+rich(T(fg.caption))+(fg.doc?'<span class="docpath">'+esc(fg.doc)+'</span>':'')+'</figcaption></figure>`.

- [ ] **Step 1: Viết test thất bại trong `tests/test_highlight.py` và đổi assertion cache version sang regex `luyende-cf-local-v\d+`**
  - Kiểm `app.js` có `renderCodeBox`, hỗ trợ `st.code` trong `renderGuide` và `dm.docFigures` trong `renderDemo`.
  - Cập nhật `tests/test_subpath_readiness.py` và `tests/test_sw_cache.py` đọc/khớp `luyende-cf-local-v\d+`.
- [ ] **Step 2: Chạy test → xác nhận FAIL (RED).**
- [ ] **Step 3: Implement trong `assets/js/app.js`, `assets/css/app.css` (bao gồm `.doc-fig-img` nền sáng dịu trong Dark mode để đọc rõ SVG chữ tối), và bump `sw.js` `CACHE = 'luyende-cf-local-v7'`.**
- [ ] **Step 4: Chạy toàn bộ test suite (`unittest discover -s tests -v`) → PASS (GREEN).**

---

## Đợt C — Nâng cấp 7 bài Domain 1 (`1.1 → 1.7`) theo Skill mới

Mỗi task trong Đợt C thực hiện trên 1 file `data/ccarf/labs/<slug>.json` theo đúng `.agents/skills/claude-certified-author/SKILL.md` và phải đạt `validate_content.py ccarf/<slug> --strict` (`0 errors`):

| Task | Bài học | Sơ đồ chính thức bắt buộc đưa vào `demo.docFigures` (từ `sources/documentations/`) | Yêu cầu Inline Code trong `mechanism` (5 bước) |
| :--- | :--- | :--- | :--- |
| **C.1** | `1.4 workflow-enforcement-handoff` *(Pilot)* | • `code.claude.com/docs/en/hooks.md#L17` (`hooks-lifecycle_tsgxbc.svg`)<br>• `code.claude.com/docs/en/hooks.md#L79` (`hook-resolution_ku7goe.svg`) | Bước 1 (`json`: `.claude/settings.json` hook vs prompt), Bước 2 (`python`: exit code `2` fail-closed vs prompt marker), Bước 3 (`python`: `PostToolUse` + `PreToolUse` prerequisite gate), Bước 4 (`python`: parallel multi-concern investigation), Bước 5 (`json`: 4-field structured handoff payload). Cập nhật `refs[]` theo dòng mới của `hooks.md` (`2026-11-30`). |
| **C.2** | `1.1 agentic-loop-lifecycle` | • `code.claude.com/docs/en/agent-sdk/agent-loop.md#L13` (`agent-loop-diagram_q1yvfm.svg`)<br>• `code.claude.com/docs/en/how-claude-code-works.md#L13` (`agentic-loop_o6cima.svg`) | Thêm inline `python` snippet cho cả 5 bước (bao gồm Bước 3 `K3` model-driven vs pre-configured decision tree đang thiếu code) + cập nhật `refs[]` theo kho `2026-11-30`. |
| **C.3** | `1.2 agentic-architecture` | • `code.claude.com/docs/en/agent-teams.md#L24` (`subagents-vs-agent-teams-light_jxtezf.png`) | Thêm Definition Anatomy + inline `python` / `markdown` snippet cho các bước `mechanism` + cập nhật `refs[]`. |
| **C.4** | `1.3 subagent-spawning-context` | • `code.claude.com/docs/en/agent-teams.md#L24` (`subagents-vs-agent-teams-light_jxtezf.png`)<br>• `code.claude.com/docs/en/features-overview.md#L206` (`context-loading_rxu92s.svg`) | Thêm Definition Anatomy + inline `python` / `json` snippet cho các bước `mechanism` (`Task` vs `Agent` alias, `AgentDefinition`, structured claim/metadata, parallel single-turn calls, `fork_session`) + cập nhật `refs[]`. |
| **C.5** | `1.5 hooks-tool-interception` | • `code.claude.com/docs/en/hooks.md#L79` (`hook-resolution_ku7goe.svg`)<br>• `code.claude.com/docs/en/agent-sdk/permissions.md#L33` (6-step permission evaluation flow SVG) | Thêm Definition Anatomy + inline `python` / `json` snippet cho cả 5 bước (bao gồm `K3`/`S3` đang thiếu code riêng) + cập nhật `refs[]` theo `hooks.md` `2026-11-30`. |
| **C.6** | `1.6 task-decomposition-strategies` | • `code.claude.com/docs/en/code-review.md#L13` (`code-review-pipeline_mz4f3f.svg`) | Thêm Definition Anatomy + inline `python` snippet cho các bước `mechanism` (prompt chaining vs adaptive decomposition, per-file + cross-file pass, legacy test plan) + cập nhật `refs[]`. |
| **C.7** | `1.7 session-state-resumption` | • `code.claude.com/docs/en/how-claude-code-works.md#L87` (`session-continuity_us6nuo.svg`) | Thêm Definition Anatomy + inline `bash` / `python` / `markdown` snippet cho các bước `mechanism` (`--resume`, `--fork-session` / `fork_session=True`, targeted delta prompt, fresh session summary) + cập nhật `refs[]`. |

**Checkpoint cuối Đợt C:**
```bash
/opt/homebrew/bin/python3 scripts/validate_content.py ccarf/agentic-loop-lifecycle ccarf/agentic-architecture ccarf/subagent-spawning-context ccarf/workflow-enforcement-handoff ccarf/hooks-tool-interception ccarf/task-decomposition-strategies ccarf/session-state-resumption --strict
/opt/homebrew/bin/python3 scripts/sync_manifest.py
/opt/homebrew/bin/python3 -m unittest discover -s tests -v
```
Expected: `VALIDATED OK: 7 labs checked, 0 errors` và toàn bộ unit test PASS.

---
*Made by Anh Tu - Share to be share*

