# Báo Cáo Review Chất Lượng Đợt 04 — CCAR-F Domain 2 (`2.1`–`2.5`)

**Ngày kiểm định:** 2026-12-01  
**Phạm vi:** 5 lab Domain 2 (`tool-design-mcp`, `mcp-error-responses`, `scoped-tool-choice`, `mcp-server-scoping`, `builtin-tool-selection`), 43 bullets (`20 K + 23 S`), 27 `refs`, 13 câu hỏi liên kết (`data/ccarf/questions.json`), `docs/DOCS_REFERENCE_MAP.md`, `docs/CCARF_REVIEW_LOG.md`.

---

## 1. Kết Quả Tổng Hợp Theo 5 Cổng Kiểm

| Cổng | Nội dung kiểm định | Trạng thái | Kết quả đo được |
| :--- | :--- | :---: | :--- |
| **Cổng 1** | Automated Gate (`--strict`, full repo, unit tests) | **PASS** | `validate_content.py ... --strict` → `5 labs checked, 0 errors`; Full repo → `160 labs checked, 0 errors`; `unittest` → `41 tests OK`. |
| **Cổng 2** | Exam Coverage (43 bullets) & Doc Refs (27 refs) | **PASS** | 43/43 K/S bullets dạy đúng thực chất (không đánh dấu hình thức); 27/27 `refs[].doc` tồn tại, đúng heading/range `2026-11-30` và khớp `source_url`. |
| **Cổng 3** | Code, Drift & Pedagogy Audit | **PASS (có 4 P2)** | 24/24 bước `mechanism` đạt Definition Anatomy + inline code 3–10 dòng (EN=VI 100%); demo Python `2.2` và `2.5` chạy thực tế thành công; tách bạch rõ `[Docs 100%]` vs `exam pattern`. |
| **Cổng 4** | Question Bank (13 câu) & EN/VI Parity | **PASS (có 1 P2)** | 13/13 câu (gồm 7 câu đã sửa `019, 021, 022, 023, 024, 025, 027`) giữ nguyên đáp án chuẩn, không mâu thuẫn lab; 1 lỗi dịch nhỏ ở `cca2-023` (`${BIEN_MOI_TRUONG}`). |
| **Cổng 5** | UI/UX `learn.html` & Sync Map | **PARTIAL (có 1 P1/P2)** | Live Chrome chưa kết nối được (`DevToolsActivePort` chưa bật remote debugging); kiểm tra tĩnh SVG `<text>` ↔ `dgvi.t` khớp 100% ở cả 5 lab; `DOCS_REFERENCE_MAP.md#L55-L59` vẫn còn range cũ trước `2026-11-30`. |

---

## 2. Chi Tiết Findings (Phân Loại P0 / P1 / P2)

> **Kết luận mức độ nghiêm trọng:** **0 lỗi P0 (Blocker)** · **0 lỗi P1 nội dung học thuật** · **1 điểm cần quyết định đồng bộ (`DOCS_REFERENCE_MAP.md`)** · **5 điểm P2 (Minor)**.

| ID | Lab / File | Mức | Vị trí | Mô tả phát hiện | Đề xuất xử lý |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **F-01** | [DOCS_REFERENCE_MAP.md](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/docs/DOCS_REFERENCE_MAP.md#L55-L59) | **P2** *(cần chốt đồng bộ)* | Domain 2 bảng dòng 55–59 | 5 dòng Domain 2 vẫn giữ đường dẫn & range cũ (ví dụ `code.claude.com/mcp.md#L419-L502`, `custom-tools.md#L124-L134`) trong khi 5 file JSON Đợt 04 và Domain 1 (dòng 41–47) đã cập nhật sang chuẩn `2026-11-30`. | Đồng bộ 5 dòng Domain 2 trong `DOCS_REFERENCE_MAP.md` ngay (như đã làm ở Domain 1) hoặc giữ handoff theo plan Đợt 6. |
| **F-02** | [mcp-server-scoping.json](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/data/ccarf/labs/mcp-server-scoping.json#L96-L127) | **P2** | `demo.examples[0..5].kind` | Cả 3 cặp bad/good đều đặt `kind` trùng tên (`scope`/`scope`, `resource`/`resource`, `tool-selection`/`tool-selection`). Dù badge `.wf`/`.ag` vẫn phân biệt màu theo index chẵn/lẻ, nhãn `kind` giống nhau làm giảm độ tương phản khi đọc lướt. | Đổi `kind` để phân biệt trạng thái bad vs good (ví dụ: `shared-secret` vs `env-expansion`, `guessed-keys` vs `catalog-resource`, `rebuilt-tool` vs `community-vs-custom`). |
| **F-03** | [mcp-server-scoping.json](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/data/ccarf/labs/mcp-server-scoping.json#L235-L315) & [builtin-tool-selection.json](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/data/ccarf/labs/builtin-tool-selection.json#L240-L297) | **P2** | `refs[]` | `mcp-server-scoping` có `10 refs` (riêng `mcp.md` lặp 6 dòng), `builtin-tool-selection` có `7 refs` (riêng `tools-reference.md` lặp 5 dòng). Theo R6, mỗi file docs thường gom thành 1–2 entry để khối "Tài liệu tham chiếu" trên `learn.html` gọn hơn. | Giữ nguyên nếu muốn trỏ sâu từng section, hoặc gộp theo file ở vòng polish sau. |
| **F-04** | [questions.json](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/data/ccarf/questions.json) (`cca2-023`) | **P2** | `cca2-023.takeaway` (VI) | Bản VI dịch placeholder `${ENV_VAR}` thành `${BIEN_MOI_TRUONG}`, hơi thiếu tự nhiên với kỹ sư khi đối chiếu cú pháp `.mcp.json`. | Đổi lại thành `${ENV_VAR}` trong `takeaway` VI của `cca2-023`. |
| **F-05** | [tool-design-mcp.json](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/data/ccarf/labs/tool-design-mcp.json) & [scoped-tool-choice.json](file:///Users/anhtus/Documents/FSA/fsa-training/certification-review-platform/data/ccarf/labs/scoped-tool-choice.json) | **P2** | `demo.docFigures` | `2.1`, `2.3`, `2.4` có `docFigures: 0` (đã kiểm chứng các file docs gốc như `define-tools.md`, `sub-agents.md`, `mcp.md` không có hình kiến trúc phù hợp; `overview.md` chỉ có icon bảng model). | Đạt chuẩn (không bịa hình); giữ nguyên. |
| **F-06** | `learn.html` (Cổng 5 Live Chrome) | **P2** | Chrome DevTools | Không thể kết nối Chrome trong phiên này do chưa bật `chrome://inspect/#remote-debugging` (`DevToolsActivePort` không tồn tại). | Bật remote debugging nếu muốn chạy lại kiểm tra trực quan tự động, hoặc đối chiếu theo log Checkpoint D2 đã ghi nhận. |

---

## 3. Xác Nhận Các Điểm Nóng Đã Kiểm Chứng An Toàn

- **`scoped-tool-choice` (`2.3`) `examples[4]` (`kind: "any"`):** Nội dung mô tả rõ tình huống *dùng sai* (`Setting any allows Claude to choose enrich_topic immediately` khi quy trình cần metadata trước) → hoàn toàn khớp badge lỗi `.wf` ở index chẵn và đối xứng với `examples[5]` (`forced tool selection`).
- **`mcp-error-responses` (`2.2`) & `builtin-tool-selection` (`2.5`) demo thực thi:** Cả 2 script Python đều chạy trực tiếp ra output chuẩn (`Archive lookup timed out` partial handoff + recovered run; `Edit rejected: 2 matches` + unified diff chỉ đổi `httpClient` từ `30` → `45`).
- **`tool-design-mcp` (`2.1`) `K4/S4`:** Tách bạch rõ phần docs (`define-tools.md`) vs tình huống đề thi (`exam scenario`) về từ khóa `"results"` trong system prompt, không gán nhầm cho API.

---

## 4. Kết Luận Nghiệm Thu Đợt 04

- **Trạng thái đề xuất:** **APPROVED (Đạt chuẩn triển khai)** — **0 lỗi P0, 0 lỗi P1**, toàn bộ `--strict` (`5/5`), full repo (`160/160`), và `unittest` (`41/41`) đều xanh.

### Cập nhật sau sửa P2 (2026-12-01)
- **F-01 (`DOCS_REFERENCE_MAP.md#L55-L59`):** Đã đồng bộ 5 dòng Domain 2 sang đường dẫn & range `2026-11-30` (`[Docs Nền + Pattern Đề]`).
- **F-02 (`mcp-server-scoping.json`):** Đã đổi `demo.examples[0..5].kind` thành `inline-secret` / `env-expansion`, `guessed-keys` / `catalog-resource`, `rebuilt-tool` / `community-vs-custom`.
- **F-04 (`questions.json` · `cca2-023`):** Đã sửa `takeaway` bản VI từ `${BIEN_MOI_TRUONG}` về `${ENV_VAR}`.
- **Kiểm chứng lại sau sửa:**
  - `scripts/sync_manifest.py` → `Synced manifest.json (160 labs)`
  - `scripts/validate_content.py ccarf/tool-design-mcp ... --strict` → `VALIDATED OK: 5 labs checked, 0 errors`
  - `scripts/validate_content.py` → `VALIDATED OK: 160 labs checked, 0 errors`
  - `python3 -m unittest discover -s tests` → `Ran 41 tests in 1.228s` (`OK`)

---
*Made by Anh Tu - Share to be share*

