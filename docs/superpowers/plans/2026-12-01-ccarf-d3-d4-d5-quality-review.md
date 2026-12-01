# Kế Hoạch Review Chất Lượng — CCAR-F Domain 3, 4, 5 (Đợt 02 · 03 · 05)

> **Mục đích:** Kiểm định độc lập (Independent QA & Pedagogical Audit) 18 lab đã được đánh dấu hoàn tất trong 3 plan triển khai ngày 01/12/2026 ([D3](2026-12-01-ccarf-d3-configuration-workflows.md) · [D4](2026-12-01-ccarf-d4-prompt-engineering-structured-output.md) · [D5](2026-12-01-ccarf-d5-context-management-reliability.md)) trước khi sang **Đợt 6 — khóa strict mặc định**. Không tin kết quả `--strict` và nhật ký tự báo cáo: reviewer phải tự mở JSON, CSV đề cương và đúng range docs. Khuôn mẫu: [kế hoạch review Đợt 04 · Domain 2](2026-11-30-ccarf-d4-quality-review.md) và [báo cáo của nó](2026-11-30-ccarf-d4-quality-review-report.md).

**Spec (nguồn chuẩn reviewer phải đọc):**
- Kế hoạch tổng: [2026-11-27-ccarf-content-review.md](2026-11-27-ccarf-content-review.md) — *Global Constraints*, *Review Focus* 1–5, quy trình R1–R9, bảng Đợt 2/3/5.
- Đề cương: `docs/CCA-F Question banks - CCARF instruction.csv` (dòng 80–122, 123–163, 164–210).
- Quy tắc biên tập: `.agents/skills/claude-certified-author/SKILL.md` (Hard Rules 1–6).
- Docs gốc: `/Users/anhtus/Documents/Development/Documentary/vuanhtu1993.github.io/sources/documentations/` (crawl 2026-11-30).
- Nhật ký tác giả: `docs/CCARF_REVIEW_LOG.md#L678-L1003` — chỉ dùng để biết tác giả *tuyên bố* gì, không dùng làm bằng chứng.

---

## 0. Phạm Vi Kiểm Định

| Domain (Đợt) | Lab | K + S | `refs` | Bước `mechanism` | `docFigures` | Câu hỏi (đã sửa / tổng) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **D3** Claude Code Config (02) | `claude-md-hierarchy` 3.1 · `slash-commands-skills` 3.2 · `path-specific-rules` 3.3 · `plan-mode-vs-direct` 3.4 · `iterative-refinement` 3.5 · `cicd-integration` 3.6 | 23 + 26 = **49** | 27 | 28 | 2 (3.1, 3.2) | **15 / 16** (chỉ `cca1-046` giữ nguyên) |
| **D4** Prompt & Structured Output (03) | `explicit-criteria-precision` 4.1 · `few-shot-consistency` 4.2 · `prompt-structured-output` 4.3 · `validation-retry-feedback` 4.4 · `batch-processing-strategy` 4.5 · `multi-instance-review` 4.6 | 22 + 25 = **47** | 23 | 27 | 1 (4.6) | **12 / 13** (chỉ `cca2-051` giữ nguyên) |
| **D5** Context & Reliability (05) | `case-facts-context` 5.1 · `escalation-ambiguity` 5.2 · `error-propagation-recovery` 5.3 · `codebase-exploration-context` 5.4 · `confidence-calibration-review` 5.5 · `provenance-multi-source-synthesis` 5.6 | 24 + 29 = **53** | 20 | 26 | 2 (5.3, 5.4) | **11 / 11** |
| **Tổng** | **18 lab** | **149 bullet** | **70** | **81** | **5** | **38 / 40** |

> [!IMPORTANT]
> Tỷ lệ câu hỏi bị sửa rất cao (38/40, so với 7/13 ở Domain 2). Đây là rủi ro lớn nhất của đợt review: một lời giải `why_en` bị viết lại theo docs mới có thể làm học viên chọn sai đáp án trên đề thi thật (Review Focus #3, #4).

---

## 1. Quy Trình 5 Cổng Kiểm & Thang Mức Độ

```mermaid
flowchart LR
    G0["Cổng 0<br/>Chuẩn bị môi trường<br/>(Chrome, git, mirror)"] --> G1["Cổng 1<br/>Automated Gate"]
    G1 --> G2["Cổng 2<br/>Coverage &<br/>Grounding Audit"]
    G2 --> G3["Cổng 3<br/>Code, Drift &<br/>Pedagogy Audit"]
    G3 --> G4["Cổng 4<br/>Question Bank &<br/>EN/VI Parity"]
    G4 --> G5["Cổng 5<br/>learn.html &<br/>Sign-off"]
    G2 -. "chạy song song<br/>3 reviewer / 3 domain" .- G3
```

Thang mức độ dùng **nguyên văn** rubric của [review Đợt 04](2026-11-30-ccarf-d4-quality-review.md#phân-loại-mức-độ-lỗi-severity-rubric): **P0 Blocker** (sai sự thật kỹ thuật, bịa API/flag/field, đổi/mâu thuẫn đáp án, xóa thuật ngữ đề, vỡ `--strict` hoặc layout) · **P1 Major** (bullet chỉ "chạm lướt", gán exam pattern thành tính năng API, sai quy ước chẵn/lẻ, thiếu Definition Anatomy, VI thêm claim) · **P2 Minor** (refs phân mảnh, `kind` trùng, comment *What* thay vì *Why*, đồng bộ map).

**Chuẩn bằng chứng cho mỗi finding:** `ID | Lab | Mức | Vị trí JSON (path) | Trích dẫn nội dung lab | Bằng chứng đối chiếu (CSV dòng / docs#Lx-Ly) | Đề xuất sửa`. Finding không có cột bằng chứng → không được tính.

---

## 2. Tín Hiệu Tiền Kiểm (quét máy ngày 01/12/2026)

Quét bằng `scratch/scan.py` (số bước, số từ, dòng code, `kind`, `refs`, `coverage`). Cấu trúc cơ bản đạt: EN = VI số bước ở cả 18 lab, `p` 50–65 từ, inline code 3–9 dòng, mọi `**` đều nằm trong code hoặc backtick (glob). Các điểm nóng cần soi:

| # | Lab | Tín hiệu | Rủi ro cần kiểm chứng |
| :--- | :--- | :--- | :--- |
| H1 | **4.3** `prompt-structured-output` | 6/10 ID chỉ có **1** `where` (`K1, K2, K4, S3, S5, S6`) — lab nhiều Skills nhất | Mỗi bước có đang "gánh" 2–3 bullet và chỉ chạm lướt? S6 (chuẩn hóa theo ngữ cảnh) chỉ là quy tắc ứng dụng. |
| H2 | **5.1** `case-facts-context` | 4 ID single-where (`K2, K3, K4, S5`); "lost in the middle" gắn nhãn exam pattern | K2 có dạy *vì sao* vị trí giữa bị bỏ sót hay chỉ đưa key findings lên đầu? K4 (gửi lại full history) có claim API nào sai không? |
| H3 | **5.2** `escalation-ambiguity` | Single-where `K2, K4, S1`; 6 examples | K2 "sentiment / self-reported confidence không đáng tin" — nhãn exam pattern có rõ? |
| H4 | **4.4** · **4.5** | 4.4 single-where `K1–K3`; 4.5 single-where `K3, S4` | 4.4 K3 (`detected_pattern`) phải ghi rõ là field của schema ứng dụng; 4.5 K3 "không multi-turn tool calling trong batch" có dòng docs chứng minh? |
| H5 | **3.1** `claude-md-hierarchy` | S4 đề viết `/memory`; lab dạy thêm `/context all` và dòng `Loaded` | Drift có làm học viên bỏ đáp án `/memory` không? (Review Focus #3) |
| H6 | **3.2** `slash-commands-skills` | 8 refs, `skills.md` lặp 6 lần; S5 single-where; đề `.claude/commands/` vs docs gộp vào skills | Refs phân mảnh (P2); thuật ngữ `.claude/commands/` còn được dạy như đáp án đề? |
| H7 | **3.4** `plan-mode-vs-direct` | `kind` = `direct-execution`, `plan-mode`, `plan-mode`, `direct-execution`; K4 single-where | `examples[2]` (bad, `plan-mode`) có thể hiện rõ là *dùng sai* plan mode? Nhãn trùng giảm tương phản (bài học F-02 của Domain 2). |
| H8 | **3.3** · **3.5** | 3.3 chỉ 1 ref, 0 figure; 3.5 map ghi `[Docs 100%]` nhưng K4/S5 là exam pattern | 3.3 có đủ grounding cho K3 (convention nằm rải rác)? 3.5 cần hạ nhãn ở Đợt 6. |
| H9 | **5.5** · **5.6** | Chỉ **2** refs mỗi lab; 5.5 chỉ 1 câu hỏi | Claim thống kê (stratified sampling, calibration) có bị gán cho docs `develop-tests.md`? |
| H10 | **Liên lab** | Cặp chủ đề chồng lấn: 3.6 K4 ↔ 4.6 (review độc lập) · 4.3 ↔ 4.4 (fixture 105/100) · 5.3 ↔ 2.2 (lỗi tool vs lỗi subagent) · 5.4 ↔ 3.4 (Explore) · 5.5 ↔ 4.1/4.6/5.2 (self-reported confidence) | Thông điệp có nhất quán, không lặp nguyên khối, không mâu thuẫn số liệu fixture? |
| H11 | **`DOCS_REFERENCE_MAP.md`** D3–D5 | Vẫn đường dẫn cũ (`code.claude.com/memory.md#L49-L103`…) trong khi lab đã dùng `code.claude.com/docs/en/...` | `validate_strict` khớp `ref_entry.files` theo map cũ hay mới? Quyết định đồng bộ ngay hay để Đợt 6. |

---

## 3. Kế Hoạch Thực Thi Theo Cổng

### Cổng 0 — Chuẩn bị môi trường (bài học từ Domain 2: Cổng 5 bị PARTIAL vì không có Chrome)

- [ ] **0.1** Anh Tú bật Chrome remote debugging (`chrome://inspect/#remote-debugging`) trước khi bắt đầu Cổng 5.
- [ ] **0.2** Xác định **baseline commit** của `data/ccarf/questions.json` trước Đợt 02 (chạy ngoài sandbox vì lỗi `xcode-select`): `git log --oneline -- data/ccarf/questions.json` → ghi hash vào báo cáo.
- [ ] **0.3** Xác nhận mirror docs đọc được: `ls /Users/anhtus/Documents/Development/Documentary/vuanhtu1993.github.io/sources/documentations/code.claude.com/docs/en/memory.md` (ngoài sandbox — trong sandbox validator báo `file missing for source_url check`, đó là lỗi môi trường, không phải lỗi nội dung).

### Cổng 1 — Automated Gate (ngoài sandbox)

- [ ] **1.1** Strict cho 18 lab, từng domain một (để khoanh lỗi):
  ```bash
  cd certification-review-platform
  /opt/homebrew/bin/python3 -B scripts/validate_content.py ccarf/claude-md-hierarchy ccarf/slash-commands-skills ccarf/path-specific-rules ccarf/plan-mode-vs-direct ccarf/iterative-refinement ccarf/cicd-integration --strict
  /opt/homebrew/bin/python3 -B scripts/validate_content.py ccarf/explicit-criteria-precision ccarf/few-shot-consistency ccarf/prompt-structured-output ccarf/validation-retry-feedback ccarf/batch-processing-strategy ccarf/multi-instance-review --strict
  /opt/homebrew/bin/python3 -B scripts/validate_content.py ccarf/case-facts-context ccarf/escalation-ambiguity ccarf/error-propagation-recovery ccarf/codebase-exploration-context ccarf/confidence-calibration-review ccarf/provenance-multi-source-synthesis --strict
  ```
  *Kỳ vọng:* 3 lần `VALIDATED OK: 6 labs checked, 0 errors`.
- [ ] **1.2** Toàn bộ: `validate_content.py ccarf --strict` → `30 labs checked, 0 errors`; `validate_content.py` → `160 labs checked, 0 errors`; `python3 -B -m unittest discover -s tests` → `OK` (41 test).
- [ ] **1.3** `python3 -B scripts/sync_manifest.py` rồi `git diff --stat data/manifest.json` → kỳ vọng không có thay đổi (manifest đã đồng bộ).
- [ ] **1.4** **Answer-key integrity:** viết script tạm `scratch/compare_answer_keys.py <base_hash>` — đọc `questions.json` tại `base_hash` (qua `git show <hash>:data/ccarf/questions.json`) và bản hiện tại, với 40 ID thuộc D3–D5 in `ID | ans cũ | ans mới | các field đã đổi`. *Kỳ vọng:* cột `ans` không đổi ở cả 40 câu; số câu có field đổi = 38. Bất kỳ `ans` nào đổi → **P0**.

### Cổng 2 — Coverage & Grounding Audit (độc lập từng lab)

- [ ] **2.1 Đối chiếu 149 bullet.** Với mỗi lab: chạy `scripts/exam_scope.py <task>`, rồi với từng cặp `coverage[].id → where[]` mở đúng đoạn trong JSON và trả lời 3 câu: *(a)* đoạn này có dạy đúng bản chất bullet (không chỉ nhắc từ khóa)? *(b)* với bullet Skills: có đủ **đầu vào → quyết định của học viên → kết quả quan sát được**? *(c)* bản VI tại cùng vị trí có cùng nội dung? Ưu tiên các ID single-where ở H1–H4, H6, H7 và `5.4 S5`.
- [ ] **2.2 Xác minh 70 refs.** Mở từng `refs[].doc#Lx-Ly` trong mirror, tìm câu gốc cho từng claim kỹ thuật dẫn chiếu tới nó; xác nhận `u` = `source_url`. Đặc biệt các range mới do tác giả tự thêm ngoài map (liệt kê ở mục "Đợt 6" của mỗi task trong log, ví dụ `skills.md#L323-L336`, `headless.md#L98-L110`, `strict-tool-use.md#L9-L52`, `parallel-tool-use.md#L31-L41`, `context-window.md#L93-L119`).
- [ ] **2.3 Phân định `[Docs 100%]` vs exam pattern.** Danh sách phải được dán nhãn exam pattern / application schema trong lab: 45+ file (3.4), quy tắc gộp/tách feedback (3.5 K4/S5), phân loại finding sau commit (3.6 S3), tắt category false-positive (4.1 S2), `detected_pattern` / `calculated_total` / `conflict_detected` (4.4), cadence & chia chunk (4.5), self-reported confidence routing (4.6 S3), lost in the middle (5.1), 3 trigger escalation (5.2), hợp đồng subagent→coordinator (5.3), scratchpad / manifest (5.4), stratified sampling (5.5), claim-source mapping (5.6). Gán nhầm cho API → **P1**.

### Cổng 3 — Code, Drift & Pedagogy Audit (theo domain)

Tiêu chí chung cho mọi bước `mechanism`: **(1) Definition Anatomy** (định nghĩa → giải phẫu từ khóa → trade-off/failure mode); **(2) inline code 3–12 dòng** đúng `syntax`, comment giải thích *Why*; **(3) giữ thuật ngữ đề** kèm ghi chú drift; **(4) demo chạy được** — trích code từ JSON và chạy lại bằng fixture offline, so stdout với kết quả tác giả ghi ở Checkpoint log.

#### D3 — Claude Code Configuration & Workflows (rủi ro chính: version drift)

- [ ] **3.1** Ba cấp user/project/directory là nội dung chính; Managed policy + `CLAUDE.local.md` chỉ là ghi chú. S4: `/memory` vẫn là câu trả lời theo đề, `/context all` và `Loaded` là bổ sung (H5). Chạy lại demo Bash 2 checkout.
- [ ] **3.2** `.claude/commands/` được dạy như thuật ngữ đề + ghi chú "đã gộp vào skills". Frontmatter `context: fork`, `allowed-tools`, `argument-hint`, `disallowed-tools` khớp `skills.md` từng ký tự. Xác minh claim "allowed-tools cấp trước chứ không chặn tool khác" (log đã sửa câu hỏi theo hướng này — đối chiếu với cách đề thi diễn đạt, nguy cơ Review Focus #3). Đánh giá gộp refs (H6).
- [ ] **3.3** Hai glob bắt buộc `terraform/**/*` và `**/*.test.tsx` hiển thị nguyên vẹn ở EN/VI. Drift "editing" (CSV) vs "Read/Write/Edit + Bash read" (docs) được ghi chú, không thay đáp án. Chạy demo Python phân loại 4 file.
- [ ] **3.4** Phân biệt Explore (read-only) với Plan subagent; tùy chọn "Yes, manually approve edits" trích đúng docs. Soi `examples[2]` (H7).
- [ ] **3.5** Interview pattern có bằng chứng `best-practices.md#L89-L91`; K4/S5 dán nhãn exam pattern; ghi đề xuất hạ nhãn map.
- [ ] **3.6** Flag `-p`, `--output-format json`, `--json-schema`, field `structured_output`, `--bare` khớp `headless.md`. Chạy demo CI: lần 1 tạo đúng 1 comment `fees.py:6`, lần 2 tạo 0.

#### D4 — Prompt Engineering & Structured Output (rủi ro chính: field ứng dụng bị trình bày như API)

- [ ] **4.1** Câu nguyên văn đề "flag comments only when claimed behavior contradicts actual code behavior" có mặt. Precision/false-positive rate tính đúng mẫu số trong demo.
- [ ] **4.2** Mỗi bộ few-shot 2–4 ví dụ, có lý do chọn A thay vì B, dùng thẻ `<examples>`. `demo.prompt` có `syntax: "text"` — xác nhận đây là prompt template hợp lý, không phải code bị gắn nhãn sai.
- [ ] **4.3** (H1) `tool_choice` đủ `"auto"`, `"any"`, `{"type": "tool", "name": ...}` + ghi chú `"none"`; điều kiện `disable_parallel_tool_use` khớp `parallel-tool-use.md`; strict tool use lấy từ `strict-tool-use.md`. K3: fixture 40+60 với `stated_total=105`. Nếu bullet bị chạm lướt → đề xuất thêm `where` (sửa nội dung, không chỉ sửa `coverage`).
- [ ] **4.4** `is_error` trích đúng `handle-tool-calls.md`; retry có trần; không retry khi dữ liệu không có trong nguồn. Fixture 105/100 **nhất quán** với 4.3 (H10).
- [ ] **4.5** 50% giảm giá, ≤ 24 giờ, `custom_id` khớp `batch-processing.md`; phép tính SLA (log ghi 4 + 24 = 28 ≤ 30; câu `cca2-048` nêu ngân sách 36 giờ) — kiểm số liệu bài và câu hỏi không mâu thuẫn nhau.
- [ ] **4.6** Phân biệt fork session / subagent / session mới; figure `features-overview.md#L206` đúng src/alt. Không lặp nội dung 3.6 và 1.6.

#### D5 — Context Management & Reliability (rủi ro chính: exam pattern bị gán cho docs, claim thống kê)

- [ ] **5.1** (H2) Claim về compaction / context editing / memory tool khớp docs; phép chiếu 45 → 5 field là logic ứng dụng. Chạy demo 2 order qua 2 vòng nén.
- [ ] **5.2** (H3) Yêu cầu gặp người thật được handoff **trước** lookup; ví dụ price-match đối thủ; nhiều khách khớp → hỏi định danh. Chạy 7 ca.
- [ ] **5.3** Phân vai với 2.2 (lỗi một tool vs lỗi subagent→coordinator); empty-success khác access-failure; `stop_reason` được nói đúng là thuộc lượt API.
- [ ] **5.4** Explore read-only và `/compact` khớp `sub-agents.md`, `context-window.md`; manifest crash recovery dán nhãn exam pattern. Chạy demo restart coordinator.
- [ ] **5.5** (H9) Phép tính 97/100 tổng vs 7/10 nhóm yếu; stratified sampling có seed; ngưỡng chọn trên validation, kiểm trên holdout — không gán thuật ngữ thống kê cho docs.
- [ ] **5.6** `citations` là primitive API duy nhất; contested vs khác kỳ được phân biệt; render bảng / đoạn / list theo loại nội dung.

### Cổng 4 — Ngân hàng câu hỏi & song ngữ

- [ ] **4.1 Kiểm toán 38 câu đã sửa** dựa trên diff Cổng 1.4. Với mỗi câu: *(1)* `ans` không đổi; *(2)* `why_en`/`why` từng lựa chọn khớp lab, **không phủ nhận đáp án theo đề vì docs mới** (đặc biệt `cca2-028/029` về `/memory`, `cca2-030/031` và `cca2-032` về `allowed-tools`, `cca2-035` về plan mode approval, `cca2-048` về ngân sách giờ); *(3)* `concept`, `terms`, `takeaway` EN = VI.
- [ ] **4.2 Kiểm nhanh 2 câu giữ nguyên:** `cca1-046` (3.6), `cca2-051` (4.6).
- [ ] **4.3 Chất lượng VI 18 lab:** không thêm claim, giữ thuật ngữ tiếng Anh (`tool_choice`, `custom_id`, `structured_output`, `PreToolUse`, `/compact`…), văn phong sư phạm tự nhiên, placeholder giữ nguyên (bài học F-04: không dịch `${ENV_VAR}`).
- [ ] **4.4 Backlog câu hỏi:** xác nhận 5.1 và 5.5 mỗi lab chỉ 1 câu đã được ghi vào log để xử lý ngoài phạm vi.

### Cổng 5 — `learn.html` & Nghiệm thu

- [ ] **5.1** Trên Chrome (cần Cổng 0.1): mở 18 lab, chuyển EN ↔ VI, kiểm Highlight.js theo `syntax`, badge `.wf`/`.ag` đúng chẵn/lẻ, SVG không cắt chữ ở VI, 5 `docFigures` tải được (`naturalWidth > 0`), khối refs gọn và ít nhất 1 link/lab trả HTTP 200.
- [ ] **5.2 Quyết định map (H11):** đồng bộ 18 dòng D3–D5 trong `DOCS_REFERENCE_MAP.md` sang đường dẫn `code.claude.com/docs/en/...` / `platform.claude.com/docs/en/...` và range đã kiểm chứng (như Domain 1, 2 đã làm), kèm đổi nhãn 3.4, 3.5, 3.6 sang `[Docs Nền + Pattern Đề]` — **hoặc** chốt danh sách handoff Đợt 6. Đề xuất: đồng bộ ngay, vì Đợt 6 bật strict mặc định sẽ đọc map này.
- [ ] **5.3** Xuất báo cáo `docs/superpowers/plans/2026-12-01-ccarf-d3-d4-d5-quality-review-report.md` theo cấu trúc báo cáo Domain 2 (bảng 5 cổng → findings P0/P1/P2 → điểm nóng đã xác nhận an toàn → kết luận). Có P0/P1 → sửa, chạy lại Cổng 1, cập nhật mục "Cập nhật sau sửa".

---

## 4. Tổ Chức Thực Thi

| Vai trò | Phụ trách | Đầu ra |
| :--- | :--- | :--- |
| Điều phối (phiên chính) | Cổng 0, 1, H10–H11, Cổng 5, hợp nhất báo cáo, áp dụng bản sửa | Báo cáo + commit |
| Reviewer D3 (subagent read-only) | Cổng 2–4 cho 6 lab D3 + 16 câu | Bảng findings theo chuẩn bằng chứng |
| Reviewer D4 (subagent read-only) | Cổng 2–4 cho 6 lab D4 + 13 câu | Như trên |
| Reviewer D5 (subagent read-only) | Cổng 2–4 cho 6 lab D5 + 11 câu | Như trên |

Reviewer **không sửa file** — chỉ báo cáo. Điều phối viên kiểm lại từng finding P0/P1 trước khi sửa (tránh sửa theo finding sai). Trade-off: chạy song song nhanh gấp ~3 lần nhưng các reviewer không thấy nhau → mục H10 (nhất quán liên lab) bắt buộc do điều phối viên làm sau khi gom kết quả.

## 5. Tiêu Chí Nghiệm Thu (Definition of Done)

Domain 3, 4, 5 được **APPROVED** khi:

1. **0 P0, 0 P1** tồn đọng trên 18 lab và 40 câu hỏi.
2. Cổng 1 xanh toàn bộ: 3 × `6 labs checked, 0 errors`; `ccarf --strict` 30/30; full 160/160; unittest OK.
3. **149/149** bullet được xác nhận *dạy thật* (có cột bằng chứng), không chỉ pass mapping.
4. **40/40** câu giữ nguyên `ans`; 38 câu đã sửa không mâu thuẫn lab, không phủ nhận đáp án theo đề.
5. **70/70** refs trỏ đúng range chứa claim; mọi exam pattern ở Cổng 2.3 được dán nhãn.
6. 18 lab hiển thị sạch EN/VI trên `learn.html`; quyết định map H11 được thực hiện hoặc chốt handoff; báo cáo đã ghi vào `docs/` và `CCARF_REVIEW_LOG.md`.

---

*Made by Anh Tu - Share to be share*

