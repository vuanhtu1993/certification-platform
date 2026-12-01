# Kế Hoạch Review Chất Lượng Đợt 04 — CCAR-F Domain 2: Tool Design & MCP Integration (18%)

> **Mục đích:** Đánh giá độc lập (Independent QA & Pedagogical Audit) toàn bộ sản phẩm đã triển khai ở Đợt 04 (5 lab Domain 2 + 13 câu hỏi liên kết + log/manifest) trước khi chốt nghiệm thu và chuyển sang Đợt 2/3. Không chỉ tin kết quả pass của `--strict` validator — tập trung phát hiện các lỗi ngữ nghĩa, độ lệch đề ↔ docs, rủi ro sư phạm và trải nghiệm hiển thị trên `learn.html`.

**Phạm vi kiểm định:**
- **5 lab JSON (`data/ccarf/labs/`):** `tool-design-mcp` (2.1), `mcp-error-responses` (2.2), `scoped-tool-choice` (2.3), `mcp-server-scoping` (2.4), `builtin-tool-selection` (2.5) — tổng **20 Knowledge + 23 Skills = 43 bullets**.
- **13 câu hỏi liên kết (`data/ccarf/questions.json`):** đặc biệt **7 câu đã chỉnh sửa** (`cca2-019`, `cca2-021`, `cca2-022`, `cca2-023`, `cca2-024`, `cca2-025`, `cca2-027`) và 6 câu giữ nguyên (`cca2-017`, `cca2-018`, `cca1-002`, `cca2-020`, `cca1-018`, `cca2-026`).
- **Tài liệu đồng bộ:** `docs/CCARF_REVIEW_LOG.md` (mục 4.A–4.E & Checkpoint D2), `docs/DOCS_REFERENCE_MAP.md` (Domain 2, dòng 55–59), `data/manifest.json`.
- **Nguồn đối chiếu chuẩn (Single Source of Truth):**
  - Đề cương chính thức: `docs/CCA-F Question banks - CCARF instruction.csv`
  - Docs gốc (`2026-11-30` crawl): `/Users/anhtus/Documents/Development/Documentary/vuanhtu1993.github.io/sources/documentations/`
  - Quy tắc biên tập: `.agents/skills/claude-certified-author/SKILL.md`
  - Tiêu chuẩn review tổng: `docs/superpowers/plans/2026-11-27-ccarf-content-review.md` (mục *Review Focus*)

---

## 1. Quy Trình Review Chất Lượng (5 Cổng Kiểm)

```mermaid
flowchart LR
    G1["Cổng 1<br/>Automated Gate<br/>--strict + Unit Tests"] --> G2["Cổng 2<br/>Exam Coverage &<br/>Grounding Audit"]
    G2 --> G3["Cổng 3<br/>Code, Drift &<br/>Pedagogy Audit"]
    G3 --> G4["Cổng 4<br/>Question Bank &<br/>EN/VI Parity"]
    G4 --> G5["Cổng 5<br/>UI/UX learn.html &<br/>Sign-off"]
```

### Phân loại mức độ lỗi (Severity Rubric)

| Mức độ | Ý nghĩa | Hành động bắt buộc |
| :--- | :--- | :--- |
| **P0 — Blocker** | Sai sự thật kỹ thuật; bịa API/flag/field không có trong docs; mâu thuẫn đáp án câu hỏi thi; xóa thuật ngữ đề thi do version drift; lỗi `--strict` hoặc vỡ layout/JS trên `learn.html`. | Bắt buộc sửa ngay trước khi đóng Đợt 04. |
| **P1 — Major** | Bullet K/S có trong `coverage` nhưng đoạn trỏ tới chỉ nhắc lướt, chưa dạy đủ bản chất; gán nhầm exam pattern thành tính năng API/MCP; `demo.examples` sai quy ước chẵn=hỏng/lẻ=đúng; `mechanism` thiếu Definition Anatomy hoặc VI dịch máy/thêm claim mới. | Bắt buộc sửa trong vòng fix của Đợt 04. |
| **P2 — Minor** | `refs` bị chia nhỏ quá nhiều dòng cho cùng 1 file docs; nhãn `kind` ở `demo.examples` trùng lặp làm giảm độ tương phản; comment code giải thích *What* thay vì *Why*; đề xuất đồng bộ `DOCS_REFERENCE_MAP.md`. | Ghi nhận vào Review Report; sửa nhanh nếu rủi ro thấp hoặc chuyển backlog Đợt 6. |

---

## 2. Ảnh Chụp Nhanh Dấu Hiệu Cần Chú Ý (Pre-Audit Signals)

Quét sơ bộ 5 file JSON Đợt 04 cho thấy cấu trúc cơ bản đạt chuẩn (đủ inline code, số từ EN trong khoảng 49–63 từ/bước, `<text>` SVG khớp 100% `dgvi.t`), nhưng nổi lên **6 điểm nóng** cần ưu tiên soi kỹ:

| Lab | Dấu hiệu phát hiện sơ bộ | Rủi ro cần kiểm chứng |
| :--- | :--- | :--- |
| **2.1** `tool-design-mcp` | Chỉ có **4** bước `mechanism`, **1** `ref` (`define-tools.md#L14-L63`), `docFigures: 0`. | K4/S4 (từ khóa system prompt lấn át tool description) có được dạy sâu và gắn nhãn rõ là exam pattern hay bị gán cho docs không? |
| **2.2** `mcp-error-responses` | `K1`, `S1` chỉ map vào 1 vị trí (`single-where`); đã sửa `cca2-019`. | Phân tách ranh giới `isError` (MCP/TS) vs `is_error` (Python/Messages API) và payload tự thiết kế (`errorCategory`, `isRetryable`) có đủ rõ, không gây hiểu nhầm thành chuẩn MCP? |
| **2.3** `scoped-tool-choice` | `demo.examples` có 6 mục, cặp cuối là `examples[4]` (`kind: "any"`) vs `examples[5]` (`kind: "forced tool selection"`); đã sửa `cca2-021`, `cca2-022`. | **Điểm nóng UI/Ngữ nghĩa:** Index chẵn (`4`) hiển thị badge lỗi `.wf` — `examples[4]` có thực sự minh họa ca *dùng sai* `"any"` hay đang mô tả trung lập `"any"` nhưng bị gắn nhãn đỏ? |
| **2.4** `mcp-server-scoping` | `refs` có **10** mục (riêng `mcp.md` lặp 6 dòng); `demo.examples` lặp `kind` giống nhau (`scope`/`scope`, `resource`/`resource`, `tool-selection`/`tool-selection`); `K3` chỉ 1 `where`; **cả 3 câu hỏi đều bị sửa**. | Kiểm tra độ rối của khối "Tài liệu tham chiếu" trên `learn.html`, độ rõ của cặp bad/good khi `kind` trùng tên, và đối chiếu sâu toàn bộ diff của `cca2-023`, `cca2-024`, `cca2-025`. |
| **2.5** `builtin-tool-selection` | `refs` có **7** mục (riêng `tools-reference.md` lặp 5 dòng); `S4`, `S5` chỉ có 1 `where`; đã sửa `cca2-027`. | Kiểm tra xem `S4` (truy import tăng dần) và `S5` (truy wrapper/export alias) có đủ sâu cho câu hỏi thực tế (`cca2-026`) và drift "Bash default trên macOS/Linux" có làm nhiễu kiến thức thi không. |
| **Toàn Đợt 04** | `docs/DOCS_REFERENCE_MAP.md#L55-L59` vẫn giữ đường dẫn & range cũ (`code.claude.com/mcp.md#L419-L502`, `custom-tools.md#L124-L134`...). | Quyết định đồng bộ `DOCS_REFERENCE_MAP.md` cho Domain 2 ngay sau review (giống Domain 1 đã đồng bộ `2026-11-30`) hay giữ đến Đợt 6 — cần đảm bảo `validate_strict` không bị lệch `ref_entry.files`. |

---

## 3. Kế Hoạch Thực Thi Chi Tiết Theo 5 Cổng Kiểm

### Cổng 1: Tái Kiểm Chứng Tự Động (Automated Gate — Ngoài Sandbox)

> **Lưu ý môi trường:** Vì `sources/documentations/` nằm ngoài workspace sandbox, chạy lệnh `--strict` và `unittest` với quyền đọc thư mục docs gốc (ngoài sandbox).

- [ ] **1.1 Strict validator riêng cho 5 lab Đợt 04:**
  ```bash
  /opt/homebrew/bin/python3 certification-review-platform/scripts/validate_content.py \
    ccarf/tool-design-mcp ccarf/mcp-error-responses ccarf/scoped-tool-choice \
    ccarf/mcp-server-scoping ccarf/builtin-tool-selection --strict
  ```
  *Kỳ vọng:* `VALIDATED OK: 5 labs checked, 0 errors`.
- [ ] **1.2 Full repository validator + Unit tests + Manifest check:**
  ```bash
  /opt/homebrew/bin/python3 certification-review-platform/scripts/validate_content.py
  /opt/homebrew/bin/python3 -m unittest discover -s certification-review-platform/tests -v
  ```
  *Kỳ vọng:* `VALIDATED OK: 160 labs checked, 0 errors`, toàn bộ unit test `OK`, `data/manifest.json` đồng bộ không thiếu/thừa lab.
- [ ] **1.3 Kiểm tra định dạng sạch:** không còn `**bold**` ngoài backtick, không có thuộc tính SVG trùng lặp, mọi globstar (`**/*.test.tsx`) đã bọc trong backtick.

---

### Cổng 2: Kiểm Định Độ Phủ Đề Cương & Chứng Cứ Docs (Coverage & Grounding Audit)

Thực hiện **độc lập từng lab** (không chỉ đọc `CCARF_REVIEW_LOG.md`, phải mở trực tiếp file JSON + CSV đề cương + đúng range `#Lx-Ly` trong `sources/documentations/`):

- [ ] **2.1 Đối chiếu chéo 43 bullets (`K1..Kn`, `S1..Sm`):**
  - Chạy `/opt/homebrew/bin/python3 certification-review-platform/scripts/exam_scope.py <2.1..2.5>`.
  - Với từng cặp `coverage[].id → where[]`, mở đúng `mechanism.en[i]`, `demo.examples[i]`, `demo.prompt` để xác nhận đoạn đó **thực sự dạy kỹ năng/kiến thức của bullet** (không đánh dấu hình thức).
  - Đặc biệt kiểm tra các bullet chỉ có 1 `where`: `2.2` (`K1`, `S1`), `2.4` (`K3`), `2.5` (`S4`, `S5`).
- [ ] **2.2 Xác minh dòng trích dẫn (`refs[].doc`):**
  - Mở từng range `#Lx-Ly` của cả 27 `refs` trong 5 lab, xác nhận **claim kỹ thuật trong bài thực sự nằm trong khoảng dòng đó** (không bị lệch dòng sau bản crawl `2026-11-30`).
  - Xác minh không có tham số/field tự bịa được trình bày như tính năng chính thức của Anthropic API / MCP / Claude Code.
- [ ] **2.3 Kiểm tra phân định `[Docs 100%]` vs `[Docs Nền + Pattern Đề]`:**
  - Mọi pattern đề thi (`errorCategory`/`isRetryable`, `18 vs 4–5 tools`, `community vs custom MCP`, `Read → Write` fallback, `system prompt keyword override`, `per-wrapper alias tracing`) phải được ghi rõ là **exam pattern / application schema**, không gán cho spec chính thức.

---

### Cổng 3: Kiểm Định Chuyên Sâu Từng Lab (Code, Drift & Pedagogy Audit)

Áp dụng 3 tiêu chí sư phạm cho mọi bước `mechanism`: **(1) Definition Anatomy** (định nghĩa chuẩn → giải phẫu từ khóa → trade-off/failure mode), **(2) Inline code 3–12 dòng** gắn đúng bước kỹ thuật với comment giải thích *Why*, **(3) Bảo toàn tên thuật ngữ đề thi** kèm ghi chú version drift.

#### Lab 4.A · 2.1 · `tool-design-mcp`
- [ ] Kiểm tra đầy đủ ví dụ bắt buộc của CSV: đổi tên `analyze_content` → `extract_web_results`; tách `analyze_document` → `extract_data_points`, `summarize_content`, `verify_claim_against_source`.
- [ ] Kiểm tra 4 bước `mechanism` + JSON tool definitions (`input_examples`, `required`, input/output format, edge cases, boundary).
- [ ] Kiểm tra `K4/S4`: có minh họa rõ cùng một từ khóa trong 2 yêu cầu khác loại nguồn và chỉ ra câu system prompt gây định tuyến sai không?
- [ ] Xác minh có thiếu `docFigures` nào từ docs gốc không (nếu không có ảnh kiến trúc thực sự trong docs gốc, xác nhận ghi chú rõ).

#### Lab 4.B · 2.2 · `mcp-error-responses`
- [ ] Xác minh phân biệt giao diện: `isError: true` (MCP / TypeScript SDK) vs `"is_error": True` (Python SDK / Messages API `tool_result`).
- [ ] Kiểm tra đủ 4 loại lỗi (`transient`, `validation`, `business`, `permission`), cách map `retriable` / `isRetryable` và thông báo thân thiện cho khách khi gặp lỗi business/policy.
- [ ] Kiểm tra demo Python: chạy thử logic mô phỏng (không gọi API tính phí) để xác nhận bounded local retry + partial results handoff cho coordinator hoạt động đúng như mô tả.
- [ ] Kiểm tra `S4`: cặp `demo.examples[2]` vs `[3]` có đối chiếu rõ *access failure trả 0 bản ghi* với *valid empty query trả 0 bản ghi* không?

#### Lab 4.C · 2.3 · `scoped-tool-choice`
- [ ] Xác minh điều kiện model/settings hỗ trợ `tool_choice` (`auto`, `any`, `{"type": "tool", "name": "..."}`, ghi chú thêm `"none"` từ docs) khớp `define-tools.md` & `overview.md`.
- [ ] Kiểm tra ví dụ bắt buộc: `18 vs 4–5` (ghi rõ exam pattern), thu hẹp `fetch_url` → `load_document`, cấp `verify_fact` cho synthesis agent (85% kiểm nhanh) và đẩy 15% phức tạp về coordinator.
- [ ] **Soi kỹ điểm nóng `demo.examples[4]` vs `[5]`:** Kiểm tra xem `examples[4]` (`kind: "any"`) có thực sự là ca **sai/không phù hợp** (ví dụ: dùng `"any"` khi cần ép `extract_metadata` chạy trước) để khớp badge `.wf` hay không. Nếu không, đề xuất sửa nội dung hoặc `kind` cho rõ tương phản bad/good.
- [ ] Kiểm tra code demo: xác nhận lượt 1 ép `extract_metadata`, trả `tool_result`, lượt 2 mới mở `auto` cho enrichment (không gộp sai 1 lượt).

#### Lab 4.D · 2.4 · `mcp-server-scoping`
- [ ] Xác minh 3 scope MCP: Project (`.mcp.json`), User (`~/.claude.json`), và ghi chú **Local scope** theo docs mới mà không làm rối kiến thức đề thi (2 scope chính + env var expansion `${GITHUB_TOKEN}` / `${VAR:-default}`).
- [ ] Kiểm tra `K3` (drift quan trọng): đề nói "available upon connection", docs mới có Tool Search nạp definition theo nhu cầu → bài học đã dung hòa cả hai mà không làm học viên chọn sai đáp án thi chưa?
- [ ] Kiểm tra `S3/S4/S5`: lựa chọn Grep vs community Jira MCP vs custom MCP; dùng MCP resources (catalog/schema) trước khi gọi tool thao tác.
- [ ] **Soi kỹ điểm nóng `demo.examples` & `refs`:**
  - 3 cặp `examples` đang lặp tên `kind` (`scope`/`scope`, `resource`/`resource`, `tool-selection`/`tool-selection`) → kiểm tra khả năng phân biệt bad/good trên UI.
  - 10 `refs` (6 dòng trỏ cùng `mcp.md`) → đánh giá xem có cần gộp range gọn lại theo từng file (chuẩn R6) để bảng tham chiếu trên `learn.html` dễ đọc hơn không.

#### Lab 4.E · 2.5 · `builtin-tool-selection`
- [ ] Kiểm tra tên field input của `Grep`, `Glob`, `Read`, `Edit`, `Write` trong inline code & demo khớp từng ký tự với `tools-reference.md` / `hooks.md`.
- [ ] Kiểm tra ví dụ bắt buộc: `**/*.test.tsx` cho `Glob`, phân biệt tìm nội dung (`Grep`) vs tìm đường dẫn (`Glob`).
- [ ] Kiểm tra `S4` (truy từ entry point → `Read` theo import) và `S5` (truy wrapper/barrel export alias để tìm đủ caller) — vì mỗi bullet chỉ có 1 `where`, cần chắc chắn nội dung đủ sâu, có ví dụ cụ thể.
- [ ] Kiểm tra `K4/S3`: kịch bản `Edit` fail do anchor trùng → `Read` toàn bộ file → `Write` đổi đúng 1 vị trí, kèm lưu ý drift (docs ưu tiên mở rộng anchor của `Edit`, còn `Read → Write` là fallback của đề).
- [ ] Đánh giá `refs` (5 dòng lặp `tools-reference.md`) tương tự 2.4.

---

### Cổng 4: Đối Chiếu Ngân Hàng Câu Hỏi & Song Ngữ EN/VI

- [ ] **4.1 Kiểm toán 7 câu hỏi đã sửa trong `data/ccarf/questions.json`:**
  - `cca2-019` (2.2), `cca2-021`, `cca2-022` (2.3), `cca2-023`, `cca2-024`, `cca2-025` (2.4), `cca2-027` (2.5).
  - Kiểm tra cho mỗi câu:
    1. Đáp án (`ans`) không bị thay đổi sai lệch so với đề gốc.
    2. Toàn bộ `why_en` và `why` (VI) khớp 100% với lab đã sửa, không có khẳng định mâu thuẫn (ví dụ: không nói model *tự thực thi* tool, không nói MCP tự kết nối không cần phê duyệt khi clone repo).
    3. `concept_en`/`concept` và `takeaway_en`/`takeaway` đồng nhất giữa EN và VI.
- [ ] **4.2 Kiểm tra nhanh 6 câu hỏi giữ nguyên:** `cca2-017`, `cca2-018`, `cca1-002` (2.1), `cca2-020` (2.2), `cca1-018` (2.3), `cca2-026` (2.5) — xác nhận không bị mâu thuẫn với nội dung mới của lab.
- [ ] **4.3 Kiểm tra chất lượng dịch VI (5 lab):**
  - Không thêm claim kỹ thuật mới ngoài bản EN.
  - Giữ nguyên thuật ngữ kỹ thuật tiếng Anh (`tool_choice`, `isError`, `is_error`, `Grep`, `Glob`, `Edit`, `Read`, `Write`, `.mcp.json`, `MCP resources`, `Tool Search`...).
  - Văn phong sư phạm tự nhiên, dễ hiểu với sinh viên/junior, không dịch word-for-word cứng nhắc.

---

### Cổng 5: Nghiệm Thu Hiển Thị Trên `learn.html` & Đồng Bộ Tài Liệu

- [ ] **5.1 Kiểm tra trực quan trên trình duyệt (`learn.html` — Domain 2, cả EN và VI):**
  - Mở lần lượt 5 lab `2.1`–`2.5`, chuyển đổi qua lại EN ↔ VI:
    - Inline code trong mỗi bước `mechanism` có Highlight.js tô màu đúng theo `syntax`, không tràn khung.
    - `demo.examples` hiển thị đúng badge `.wf` (sai/cũ) ở index chẵn và `.ag` (đúng/mới) ở index lẻ.
    - SVG diagram hiển thị sắc nét, không bị cắt chữ khi chuyển sang VI (`dgvi.t`).
    - `docFigures` ở `2.2` và `2.5` tải ảnh thành công (`naturalWidth > 0`), caption song ngữ sạch.
    - Khối "Tài liệu tham chiếu chính thức" (`refs`) hiển thị gọn gàng, bấm thử link mở đúng trang tài liệu gốc (`HTTP 200`).
- [ ] **5.2 Quyết định đồng bộ `docs/DOCS_REFERENCE_MAP.md`:**
  - Cập nhật 5 dòng Domain 2 (`#L55-L59`) lên chuẩn đường dẫn `2026-11-30` (`code.claude.com/docs/en/...`, `platform.claude.com/docs/en/...`) và range mới đã kiểm chứng (tương đồng với Domain 1 `#L41-L47`), hoặc chốt rõ danh sách handoff cho Đợt 6 trong `docs/CCARF_REVIEW_LOG.md`.
- [ ] **5.3 Xuất Báo Cáo Review Chất Lượng Đợt 04:**
  - Ghi nhận toàn bộ findings theo bảng `Lab | Mức độ (P0/P1/P2) | Vị trí | Mô tả lỗi | Đề xuất sửa`.
  - Nếu có P0/P1 → sửa triệt để, chạy lại Cổng 1 (`--strict` + `sync_manifest.py` + `unittest`) → chốt trạng thái **APPROVED**.

---

## 4. Tiêu Chí Chốt Nghiệm Thu (Definition of Done)

Đợt 04 được xác nhận **ĐẠT CHẤT LƯỢNG (APPROVED)** khi và chỉ khi thỏa mãn toàn bộ 6 điều kiện:

1. **0 lỗi P0 và 0 lỗi P1** còn tồn đọng trên cả 5 lab và 13 câu hỏi.
2. `validate_content.py ccarf/<5-slugs> --strict` trả về `VALIDATED OK: 5 labs checked, 0 errors` (chạy với đầy đủ quyền đọc `sources/documentations/`).
3. `validate_content.py` toàn repo và `unittest discover -s tests` pass 100%.
4. 43/43 bullets (`20 K + 23 S`) được kiểm định ngữ nghĩa là **dạy thật**, không chỉ pass mapping cơ học.
5. 7/7 câu hỏi đã sửa trong `questions.json` được kiểm toán EN/VI sạch, không lệch đáp án, không mâu thuẫn lab.
6. Cả 5 lab hiển thị sạch trên `learn.html` ở chế độ EN và VI, kèm báo cáo tổng hợp ghi vào `docs/CCARF_REVIEW_LOG.md`.

---

*Made by Anh Tu - Share to be share*

