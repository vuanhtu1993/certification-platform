# Báo Cáo Review Chất Lượng — CCAR-F Domain 3, 4, 5 (Đợt 02 · 03 · 05)

**Ngày kiểm định:** 2026-12-01  
**Kế hoạch tham chiếu:** [2026-12-01-ccarf-d3-d4-d5-quality-review.md](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/docs/superpowers/plans/2026-12-01-ccarf-d3-d4-d5-quality-review.md)  
**Phương thức thực thi:** Điều phối trung tâm (Cổng 0, 1, H10–H11, Cổng 5) + **3 subagent reviewer độc lập read-only** chạy song song cho Domain 3, Domain 4, Domain 5 (Cổng 2–4).  
**Phạm vi:** 18 lab (`3.1`–`3.6`, `4.1`–`4.6`, `5.1`–`5.6`), **149 bullets** (`69 K + 80 S`), **70 `refs`**, **81 bước `mechanism`**, **5 `docFigures`**, **40 câu hỏi liên kết** (`38` đã sửa, `2` giữ nguyên; đối chiếu baseline `ef01e0c` → `HEAD`), `docs/DOCS_REFERENCE_MAP.md`, `data/manifest.json`.

---

## 1. Kết Quả Tổng Hợp Theo 5 Cổng Kiểm

| Cổng | Nội dung kiểm định | Trạng thái | Kết quả đo được |
| :--- | :--- | :---: | :--- |
| **Cổng 1** | Automated Gate (`--strict`, unit tests, manifest, answer-key diff) | **PASS** | D3/D4/D5 `--strict`: `3 × (6 labs checked, 0 errors)`; `ccarf --strict`: `30 labs checked, 0 errors`; `unittest`: `41 tests OK`; `manifest.json`: đồng bộ `160 labs` (0 diff); đối chiếu `ef01e0c → HEAD`: **40/40 câu giữ nguyên `ans`** (`ans_changed = 0`). |
| **Cổng 2** | Exam Coverage (149 bullets) & Doc Refs (70 refs) | **FAIL (1 P1)** | **148/149** bullet dạy đúng bản chất; **70/70** `refs` khớp `source_url` và đúng dòng trong mirror `2026-11-30`; **5/5** `docFigures` khớp nguyên văn `src`/`alt`. **1 lỗi P1** tại `5.1 K2` (`case-facts-context.json`, chưa giải thích cơ chế vị trí *lost in the middle*). |
| **Cổng 3** | Code, Drift, Demo Execution & Pedagogy | **PASS (có P2)** | **18/18 demo offline chạy thực tế `EXIT 0`** đúng stdout kỳ vọng; 81/81 bước `mechanism` có inline code 3–9 dòng, đúng `syntax`; toàn bộ version drift (H5–H8) bảo toàn thuật ngữ đề thi; H10 nhất quán liên lab đạt 5/5 cặp. |
| **Cổng 4** | Question Bank (40 câu) & EN/VI Parity | **PASS (có P2)** | **40/40** câu giữ nguyên `ans`; 38 câu đã sửa không phủ nhận đáp án đề thi vì drift; 2 câu giữ nguyên (`cca1-046`, `cca2-051`) sạch; dịch VI tự nhiên, không dịch placeholder/identifier. |
| **Cổng 5** | UI/UX `learn.html` & Đồng bộ `DOCS_REFERENCE_MAP.md` | **PARTIAL** | Kiểm tra tĩnh: **18/18** SVG `<text>` ↔ `dgvi.t` khớp 100% (0 lệch), 0 dấu `**` ngoài backtick/code. Live Chrome chưa kết nối được (`DevToolsActivePort` không tồn tại vì chưa bật `chrome://inspect/#remote-debugging`). `DOCS_REFERENCE_MAP.md#L63-L99` (18 dòng D3–D5) vẫn giữ đường dẫn cũ trước `2026-11-30`. |

> [!IMPORTANT]
> **Tổng kết mức độ nghiêm trọng:** **0 P0 (Blocker)** · **1 P1 (Major)** · **12 P2 (Minor / Sync)**.  
> Trạng thái hiện tại: **CONDITIONAL — CẦN SỬA 1 LỖI P1 (`D5-01`)** trước khi chốt **APPROVED** và chuyển sang Đợt 6.

---

## 2. Chi Tiết Findings (Phân Loại P0 / P1 / P2)

### 2.1 Lỗi P1 — Bắt buộc sửa trước khi chốt nghiệm thu

| ID | Lab / File | Mức | Vị trí JSON | Trích dẫn | Bằng chứng đối chiếu | Đề xuất sửa |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **D5-01** | `5.1` [case-facts-context.json](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/data/ccarf/labs/case-facts-context.json#L46-L48) | **P1** | `mechanism.en[3].p`, `mechanism.vi[3].p` (`coverage[1]` · `K2`) | *"Imagine that the only inspection proving damage sits between dozens of routine delivery updates. The exam calls this a lost-in-the-middle risk. Start the aggregated input with the key finding..."* | **CSV 5.1 K2** (`exam_scope.py 5.1`): `The "lost in the middle" effect: models reliably process information at the beginning and end of long inputs but may omit findings from middle sections`. `mechanism.3` là `where` duy nhất của `K2` (H2), nhưng chỉ gọi tên rủi ro rồi nhảy sang giải pháp, thiếu Definition Anatomy giải thích cơ chế vị trí (đầu/cuối được xử lý tin cậy, đoạn giữa dễ bị bỏ sót). | Bổ sung 1 câu định nghĩa ngay đầu `mechanism.en[3].p` và `mechanism.vi[3].p` nêu rõ hiệu ứng *lost in the middle* (model xử lý đáng tin cậy thông tin ở đầu/cuối đầu vào dài nhưng có thể bỏ sót phát hiện ở phần giữa), giữ độ dài trong ngưỡng ~55–68 từ. |

### 2.2 Lỗi P2 — Cải thiện độ rõ, đồng bộ & trình bày

| ID | Domain / Lab | Mức | Vị trí | Mô tả phát hiện | Bằng chứng | Đề xuất xử lý |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **F-MAP** *(gồm D3-F03)* | [DOCS_REFERENCE_MAP.md](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/docs/DOCS_REFERENCE_MAP.md#L63-L99) | **P2** *(quyết định đồng bộ)* | Bảng D3, D4, D5 (18 dòng) | Cả 18 dòng D3–D5 vẫn dùng đường dẫn cũ trước `2026-11-30` (thiếu `/docs/en/`), trong khi Domain 1, Domain 2 và 18 file JSON đã chuyển sang chuẩn mới. Ngoài ra `3.4`, `3.5`, `3.6` vẫn ghi `[Docs 100%]` dù chứa exam pattern đã dán nhãn trong lab. | H11 & `DOCS_REFERENCE_MAP.md#L63-L99`; CSV `3.4 S1` (45+ file), `3.5 K4/S5`, `3.6 S3–S5`. | Đồng bộ 18 dòng D3–D5 lên đường dẫn & range `2026-11-30`, đồng thời hạ nhãn `3.4`, `3.5`, `3.6` sang `[Docs Nền + Pattern Đề]` trước khi bật strict mặc định ở Đợt 6. |
| **D3-F01** | `3.2` [slash-commands-skills.json](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/data/ccarf/labs/slash-commands-skills.json) | **P2** | `refs[1..6]` | 6 entry `refs` riêng lẻ cùng trỏ `code.claude.com/docs/en/skills.md` (tổng 8 refs). | H6 & R6 (refs phân mảnh gây dài khối tham chiếu trên `learn.html`). | Gộp còn 2–3 entry logic trên `skills.md` (`#L81-L129`, `#L229-L380`, `#L460-L493`). |
| **D3-F02** | `3.4` [plan-mode-vs-direct.json](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/data/ccarf/labs/plan-mode-vs-direct.json) | **P2** | `demo.examples[0..3].kind` | Nhãn `kind` lặp giữa thẻ xấu/tốt (`direct-execution`, `plan-mode`, `plan-mode`, `direct-execution`). | H7 & bài học F-02 Domain 2. | Đổi thành 4 nhãn tương phản rõ: `unplanned-bulk-edit`, `staged-plan-mode`, `unnecessary-plan-mode`, `scoped-direct-fix`. |
| **D3-F04** | `3.2` [questions.json](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/data/ccarf/questions.json) (`cca2-030`) | **P2** | `takeaway_en`, `takeaway` | `concept_en` có cầu nối *"The exam calls allowed-tools a restriction..."* nhưng `takeaway_en`/`takeaway` bỏ sót cầu nối này. | CSV `3.2 S3` vs `skills.md#L378-L380`. | Thêm 1 vế ngắn nhắc cách diễn đạt của đề trong `takeaway_en`/`takeaway` để học viên lướt nhanh không chọn nhầm. |
| **D4-F01** | `4.1` [explicit-criteria-precision.json](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/data/ccarf/labs/explicit-criteria-precision.json#L35-L61) | **P2** | `mechanism.vi[1].p` | Bản EN kết bằng *"Severity describes consequences, independently of confidence."* nhưng bản VI bỏ sót câu chốt này. | So sánh `mechanism.en[1].p` (#L35) vs `mechanism.vi[1].p` (#L61); CSV `4.1 S3/K2`. | Bổ sung cuối `mechanism.vi[1].p`: *"Mức độ nghiêm trọng phản ánh hậu quả, độc lập với độ tin cậy."* |
| **D4-F02** | `4.3` [prompt-structured-output.json](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/data/ccarf/labs/prompt-structured-output.json#L242-L266) | **P2** | `coverage` (`S3, S5, S6`) | Chỉ trỏ 1 bước `mechanism` dù `demo.examples.3` và `demo.prompt` cũng thực thi trực tiếp cả 3 kỹ năng. | `prompt-structured-output.json#L113-L123`. | (Tùy chọn) Bổ sung `demo.examples.3` / `demo.prompt` vào `where[]` để tăng độ truy vết. |
| **D4-F03** | `4.3`, `4.4`, `4.5` | **P2** | `mechanism.*.code` | Các snippet Python ngắn (3–6 dòng) không có comment `# Why` nội tuyến (trong khi `4.6` có đủ). | Tiêu chí Cổng 3 (2). | (Tùy chọn) Thêm 1 dòng comment `# Why` ngắn ở vòng polish nếu muốn đồng bộ phong cách. |
| **D5-02** | `5.2` [escalation-ambiguity.json](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/data/ccarf/labs/escalation-ambiguity.json) | **P2** | `mechanism.vi[0].code` | Dòng 1–5 viết tiếng Anh, dòng 6–7 đột ngột chuyển sang tiếng Việt (`"Khách: “Hãy khớp giá của đối thủ.”..."`). | `SKILL.md` Step 3.2 (EN/VI code parity); các bước `vi[1..3].code` đều giữ 100% tiếng Anh. | Đồng bộ `mechanism.vi[0].code` nguyên văn tiếng Anh khớp `mechanism.en[0].code`. |
| **D5-03** | `5.1` [case-facts-context.json](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/data/ccarf/labs/case-facts-context.json) | **P2** | `coverage[2]` (`K3`), `mechanism.0` | `K3.where` chỉ có `["mechanism.0"]`; `mechanism.0` chưa nhắc rõ tích lũy token theo lượt / tỷ lệ `40+ → 5` dù `demo.prompt` có `assert len(lookup) == 45 and len(kept) == 5`. | CSV `5.1 K3`. | Thêm `"demo.prompt"` vào `K3.where` và bổ sung cụm ngắn về tích lũy token (`40+ → 5`) ở `mechanism.0`. |
| **D5-04** | `5.1`–`5.6` | **P2** | `mechanism.*.code` (14 snippet Python) | 0/14 snippet Python trong `mechanism` có comment `# Why` (6/6 `demo.prompt` đã có comment *Why* tốt). | Tiêu chí Cổng 3 (2). | (Tùy chọn) Không bắt buộc; có thể bổ sung khi polish. |
| **D5-05** | `5.4`, `5.6` [questions.json](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/data/ccarf/questions.json) (`cca2-052`, `cca2-060`) | **P2** | `concept` & `takeaway` (EN/VI) | `concept_en == takeaway_en` và `concept == takeaway` (lặp nguyên văn giữa 2 ô hiển thị). | Đối chiếu 9 câu D5 còn lại và baseline `ef01e0c`. | Tách nhẹ câu văn giữa `concept` (khái niệm nền) và `takeaway` (quy tắc hành động khi thi). |
| **F-UI** | `learn.html` (Cổng 5 Live Chrome) | **P2** | Chrome DevTools | Không kết nối được Chrome do chưa bật `chrome://inspect/#remote-debugging` (`DevToolsActivePort` vắng mặt). | Log lỗi browser subagent; 18/18 SVG tĩnh + 41 unit tests Highlight.js/DOM đều PASS; Checkpoint D3/D4/D5 trong `CCARF_REVIEW_LOG.md` đã ghi nhận kiểm tra Chrome ngày 01/12/2026. | Bật remote debugging nếu muốn chạy lại kiểm định live tự động trên Chrome. |

---

## 3. Xác Nhận Các Điểm Nóng & Kiểm Chứng Độc Lập

- **18/18 Offline Demos:** Toàn bộ 18 demo (6 D3 Bash/Python, 6 D4 Python, 6 D5 Python/Bash) đều được trích trực tiếp từ JSON và chạy độc lập trong `/tmp` với kết quả `EXIT 0` (và `3.6 extraPrompts[0]` fail đúng ca biên `500 != 0` như thiết kế).
- **H1 (`4.3` single-where):** **AN TOÀN** — Cả 6 ID (`K1, K2, K4, S3, S5, S6`) đều dạy đủ bản chất; `tool_choice` (`auto`/`any`/tool/`none`), `disable_parallel_tool_use`, `strict: True` khớp docs mirror.
- **H2 (`5.1`):** `K4`, `S5` an toàn; `K2` cần sửa theo **D5-01 (P1)**.
- **H3 (`5.2`):** **AN TOÀN** — Handoff trước lookup (`lookups: 0`), price-match đối thủ vs own-site, hỏi mã đơn khi trùng hồ sơ, sentiment/confidence dán nhãn rõ exam pattern.
- **H4 (`4.4`, `4.5`):** **AN TOÀN** — `detected_pattern`, `calculated_total`, `stated_total`, `conflict_detected` dán nhãn rõ là schema ứng dụng; `4.5 K3` được chứng minh bởi `batch-processing.md#L29,L58-L64`; SLA 30h (`4+24=28h`) trong bài và 36h (`12+24=36h`) trong `cca2-048` không mâu thuẫn.
- **H5 (`3.1`):** **AN TOÀN** — `/memory` giữ nguyên vai trò đáp án đề thi; `/context all` và dòng `Loaded` là ghi chú bổ sung khớp `memory.md#L328-L340`.
- **H6 (`3.2`):** **AN TOÀN** — `.claude/commands/` bảo toàn; claim `allowed-tools` preapproval vs `disallowed-tools` xác minh tại `skills.md#L378-L380`; cầu nối exam framing có ở `mechanism.3` và `cca2-030.concept_en` (đề xuất bổ sung vào `takeaway` ở **D3-F04**).
- **H7 (`3.4`):** **AN TOÀN** — `examples[2]` minh họa rõ ca *dùng sai* plan mode khớp badge `.wf`; chỉ cần đổi tên `kind` (**D3-F02**).
- **H8 (`3.3`, `3.5`):** **AN TOÀN** — `terraform/**/*` và `**/*.test.tsx` nguyên vẹn; interview pattern có chứng cứ `best-practices.md#L89-L91`; K4/S5 dán nhãn rõ exam pattern.
- **H9 (`5.5`, `5.6`):** **AN TOÀN** — 2 refs mỗi lab đủ chứng cứ, không gán thống kê hay claim-source mapping cho docs; `citations` khớp `citations.md#L17-L55`.
- **H10 (Nhất quán liên lab):** **AN TOÀN** — Cả 5 cặp (`3.6↔4.6`, `4.3↔4.4` fixture `40+60 vs 105`, `5.3↔2.2`, `5.4↔3.4`, `5.5↔4.1/4.6/5.2`) tách vai rõ ràng, không lặp nguyên khối, không mâu thuẫn số liệu.
- **Backlog câu hỏi (4.4):** Đã xác nhận `5.1` (`cca2-055`) và `5.5` (`cca2-058`) mới có 1 câu/lab và đã được ghi vào backlog ngoài phạm vi đợt này.

---

## 4. Đề Xuất Hành Động Tiếp Theo

1. **Bắt buộc (để chốt APPROVED):** Sửa **D5-01 (P1)** ở `5.1 case-facts-context.json`.
2. **Nên gộp sửa luôn trong 1 lượt (chi phí thấp, giá trị cao):** **D3-F02** (`kind` 3.4), **D3-F04** (`cca2-030` takeaway), **D4-F01** (`4.1` thiếu câu cuối bản VI), **D5-02** (`5.2` trộn EN/VI trong code), **D5-03** (`5.1 K3.where`), **D5-05** (`cca2-052`/`060` trùng concept/takeaway), và **F-MAP** (đồng bộ 18 dòng D3–D5 trong `DOCS_REFERENCE_MAP.md` lên chuẩn `2026-11-30` + hạ nhãn 3.4/3.5/3.6).
3. Chạy lại `--strict` (`30/30`), `sync_manifest.py` và `unittest` (`41/41`) → chốt **APPROVED** và sẵn sàng cho **Đợt 6 — Khóa strict mặc định**.

---

*Made by Anh Tu - Share to be share*

