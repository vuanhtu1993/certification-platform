# Self-Hosted Highlight.js Code Highlighting Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nâng cấp hiển thị code mẫu (`demo.prompt`, `demo.extraPrompts`) trên `learn.html` bằng **Highlight.js v11 (self-hosted, offline-ready)** cho 6 ngôn ngữ (`python`, `json`, `bash`, `yaml`, `markdown`, `typescript`), kèm **nhãn ngôn ngữ**, **nút Copy**, **cuộn ngang giữ đúng thụt lề**, và **bảng màu Light/Dark đồng bộ `app.css`**.

**Architecture:** Tải bản chính thức Highlight.js v11 (`core.min.js` + 6 grammar `python`, `json`, `bash`, `yaml`, `markdown`, `typescript`) từ CDN chính thức (jsDelivr/cdnjs), gộp thành **1 file duy nhất** `assets/js/hljs-bundle.min.js` (~35 KB, 1 HTTP request, chạy offline 100%). `learn.html` nạp `assets/js/hljs-bundle.min.js` trước `assets/js/app.js`. Trong `app.js`, `renderDemo(lab)` đọc `pr.syntax`: nếu khớp ngôn ngữ đã đăng ký thì gọi `hljs.highlight(pr.code, { language, ignoreIllegals: true }).value`; nếu `text` hoặc chưa có `syntax` thì giữ nguyên fallback an toàn (không auto-detect bừa trên prompt văn bản tiếng Anh). `app.css` định nghĩa bảng màu `.hljs-*` bằng CSS variables cho cả Light và Dark mode, cùng header bar có badge + nút Copy. `sw.js` thêm `assets/js/hljs-bundle.min.js` vào `ASSETS` và nâng `CACHE` lên `luyende-cf-local-v6`.

**Tech Stack:** Highlight.js v11 (UMD self-hosted), Vanilla JS (`assets/js/app.js`), CSS Variables (`assets/css/app.css`), Python 3 `unittest` + Node.js v22 `vm` để test render thực tế.

**Spec:** Theo yêu cầu Phương án B (self-host Highlight.js) của Anh Tú và cấu trúc `demo.prompt` / `demo.extraPrompts` (`syntax` ∈ `{"python", "typescript", "bash", "json", "yaml", "markdown", "text"}`) đã chuẩn hóa ở Đợt 0–1.

## Global Constraints

- Mọi đường dẫn tính từ `certification-review-platform/`.
- **100% self-hosted / offline-ready:** không có `<script src="https://...">` hay `<link href="https://...">` trong `learn.html` — toàn bộ chạy cục bộ và được cache bởi `sw.js`.
- Giữ nguyên khả năng hoạt động ở cả root (`/`) và subpath (`/certification/`).
- Không làm hỏng các bài cũ chưa có `pr.syntax` (153 block across 4 certs): chỉ tô màu bằng Highlight.js khi `pr.syntax` được khai báo và khác `"text"`; các block chưa có `pr.syntax` giữ fallback cũ.
- Escape HTML tuyệt đối an toàn (Highlight.js tự escape `<`, `>`, `&`; nhánh fallback dùng `esc()`).
- Giữ toàn bộ test hiện có (`tests/`) xanh 100%.

## Review Focus

1. **Chuỗi chứa `#` trong Python (`"Order #1234"`):** phải tô màu `.hljs-string`, tuyệt đối không bị cắt thành `.hljs-comment`.
2. **XSS / HTML escaping:** đoạn code chứa `<script>alert(1)</script>` hoặc `<svg>` phải được escape thành `&lt;script&gt;`, không inject DOM thật.
3. **Thụt lề Python trên màn hình nhỏ:** `.code pre` dùng `white-space: pre; overflow-x: auto; tab-size: 4` để không bị `word-break` làm lệch indentation.
4. **Độ tương phản Light & Dark mode:** kiểm tra đủ cả `@media (prefers-color-scheme:dark)` và `[data-theme="dark"]` (và `[data-theme="light"]`) giống cấu trúc sẵn có trong `app.css`.
5. **PWA Cache & Export:** `assets/js/hljs-bundle.min.js` phải có trong `sw.js` `ASSETS`, `CACHE` nâng lên `luyende-cf-local-v6`, `tests/test_subpath_readiness.py` + `tests/test_sw_cache.py` cập nhật khớp `v6`, và `export_to_site.py` tự động copy `assets/js/hljs-bundle.min.js`.

---

## File Structure

| File | Trách nhiệm |
| :--- | :--- |
| Create `assets/js/hljs-bundle.min.js` | Bundle self-hosted Highlight.js v11 core + 6 grammar (`python`, `json`, `bash`, `yaml`, `markdown`, `typescript`) kèm header comment ghi rõ phiên bản & license BSD-3-Clause |
| Modify `learn.html:46-53` | Nạp `<script src="assets/js/hljs-bundle.min.js"></script>` trước `assets/js/app.js` |
| Modify `assets/js/app.js:610-625` & click handler | Render `.code` với header (title + language badge + nút Copy), gọi `hljs.highlight(...)` khi có `pr.syntax`, và gắn sự kiện Copy (delegated trên `#view`) |
| Modify `assets/css/app.css:1-35, 268-274` | Thêm CSS variables `--syn-*` cho Light/Dark mode, style `.hljs-*`, `.code .hd` (flex + badge + copy button), và `.code pre` (`white-space: pre; overflow-x: auto`) |
| Modify `sw.js:11-12` | Nâng `CACHE` → `luyende-cf-local-v6`, thêm `"assets/js/hljs-bundle.min.js"` vào `ASSETS` |
| Create `tests/test_highlight.py` | Unit test chạy `hljs-bundle.min.js` trong Node `vm`: kiểm đủ 6 ngôn ngữ, Python string có `#`, JSON/Bash/Markdown, HTML escaping, và tích hợp trong `learn.html` + `sw.js` |
| Modify `tests/test_subpath_readiness.py` & `tests/test_sw_cache.py` | Cập nhật assertion `luyende-cf-local-v6` |

---

### Task 1: Tạo bundle self-hosted `assets/js/hljs-bundle.min.js` + test `tests/test_highlight.py`

**Files:**
- Create: `assets/js/hljs-bundle.min.js`
- Create: `tests/test_highlight.py`

- [ ] **Step 1: Tải Highlight.js v11.11.1 (core + 6 grammar) và ghép thành `assets/js/hljs-bundle.min.js`**
  - Tải từ jsDelivr (`https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.11.1/build/...`):
    `highlight.min.js` (hoặc `core.min.js` + `languages/python.min.js`, `json.min.js`, `bash.min.js`, `yaml.min.js`, `markdown.min.js`, `typescript.min.js`).
  - Ghép thành `assets/js/hljs-bundle.min.js` có header `/* Highlight.js v11.11.1 (BSD-3-Clause) — core + python, json, bash, yaml, markdown, typescript */`.
  - *(Bước tải cần chạy ngoài sandbox `BypassSandbox: true` vì cần truy cập mạng).*

- [ ] **Step 2: Viết unit test trong `tests/test_highlight.py`**
  - Dùng Node `vm` nạp `assets/js/hljs-bundle.min.js` và kiểm tra:
    - `test_six_languages_registered`: `hljs.listLanguages()` chứa đủ `python`, `json`, `bash`, `yaml`, `markdown`, `typescript`.
    - `test_python_highlighting_and_hash_in_string`: highlight `def f(x):\n    msg = "Order #1234"  # real comment\n    return msg` → có `hljs-keyword` cho `def`/`return`, `hljs-string` bọc trọn `"Order #1234"`, `hljs-comment` chỉ bọc `# real comment`.
    - `test_json_bash_markdown_and_xss_escape`: JSON key có `hljs-attr`, `<script>alert(1)</script>` được escape thành `&lt;script&gt;` (không còn `<script>` thô).

- [ ] **Step 3: Chạy test → PASS**
  Run: `/opt/homebrew/bin/python3 -m unittest tests.test_highlight -v`
  Expected: 3/3 PASS.

---

### Task 2: Tích hợp Highlight.js + Header Badge/Copy + Light/Dark theme vào `learn.html`, `app.js`, `app.css`, `sw.js`

**Files:**
- Modify: `learn.html:46-53`
- Modify: `assets/js/app.js:610-625` (và delegated click handler trong `app.js`)
- Modify: `assets/css/app.css:1-35, 268-274`
- Modify: `sw.js:11-12`
- Modify: `tests/test_subpath_readiness.py:36-41`, `tests/test_sw_cache.py`

- [ ] **Step 1: Thêm test tích hợp vào `tests/test_highlight.py` và cập nhật `luyende-cf-local-v6` trong `tests/test_subpath_readiness.py` & `tests/test_sw_cache.py` (RED)**
  - Thêm `test_learn_html_and_sw_load_hljs_bundle` kiểm `learn.html` nạp `assets/js/hljs-bundle.min.js` trước `assets/js/app.js`, và `sw.js` có `assets/js/hljs-bundle.min.js` trong `ASSETS`.
  - Chạy `/opt/homebrew/bin/python3 -m unittest tests.test_highlight tests.test_subpath_readiness -v` → xác nhận FAIL (RED).

- [ ] **Step 2: Cập nhật `learn.html`, `assets/js/app.js`, `assets/css/app.css`, `sw.js`**
  - `learn.html`: thêm `<script src="assets/js/hljs-bundle.min.js"></script>` ngay trước `<script src="assets/js/app.js"></script>`.
  - `assets/js/app.js`:
    - Thêm helper `highlightCode(code, syntax)`: nếu `window.hljs && syntax && syntax !== "text" && hljs.getLanguage(syntax)` → trả `hljs.highlight(code, { language: syntax, ignoreIllegals: true }).value`; ngược lại fallback `esc(code)` (+ comment `#` như cũ cho bài legacy chưa có `syntax`).
    - Trong `renderDemo(lab)`: render header `.code .hd` gồm tiêu đề bên trái + `.code-tools` bên phải (badge `<span class="code-lang">PYTHON</span>` nếu có `syntax` + nút `<button class="code-copy" type="button">Copy / Sao chép</button>`), và thân `<pre><code class="hljs language-...">...</code></pre>`.
    - Gắn click handler cho `.code-copy`: copy `pre.textContent` qua `navigator.clipboard.writeText(...)` (fallback `execCommand` nếu cần), đổi nhãn sang `Copied / Đã chép` trong 1.5s.
  - `assets/css/app.css`:
    - Định nghĩa token màu `--syn-kw`, `--syn-str`, `--syn-cm`, `--syn-num`, `--syn-fn`, `--syn-attr`, `--syn-meta` cho cả Light mode (`:root`) và Dark mode (`@media (prefers-color-scheme:dark)` + `[data-theme="dark"]`).
    - Map `.hljs-keyword`, `.hljs-string`, `.hljs-comment`, `.hljs-number`, `.hljs-literal`, `.hljs-title.function_`, `.hljs-attr`, `.hljs-meta`, `.hljs-built_in`, `.hljs-section`, `.hljs-variable` tới các token đó.
    - Cập nhật `.code .hd` (`display:flex; justify-content:space-between; align-items:center; gap:8px`), `.code-lang`, `.code-copy`, và `.code pre` (`white-space:pre; overflow-x:auto; tab-size:4`).
  - `sw.js`: bump `CACHE` → `'luyende-cf-local-v6'`, thêm `"assets/js/hljs-bundle.min.js"` vào `ASSETS`.

- [ ] **Step 3: Chạy toàn bộ test suite & validator (GREEN)**
  Run: `/opt/homebrew/bin/python3 -m unittest discover -s tests -v && /opt/homebrew/bin/python3 scripts/validate_content.py`
  Expected: toàn bộ test PASS (33+ tests OK) và `VALIDATED OK: 160 labs checked, 0 errors`.

---
*Made by Anh Tu - Share to be share*

