# CCAR-F · Đợt 4 · D2 Tool Design & MCP Integration — Implementation Plan

> **For agentic workers:** Use `superpowers:executing-plans` for native execution or `superpowers:subagent-driven-development` for delegated execution. Track steps with the checkboxes below and use `claude-certified-author` for each lab.

**Mục tiêu** — Hoàn thiện 5 lab D2 (18% trọng số đề), dạy đủ 20 Knowledge và 23 Skills bằng EN/VI, kiểm chứng nguồn và nghiệm thu trên `learn.html`.

**Thứ tự** — Ưu tiên 4.A → 4.E trước Đợt 2 và 3 theo yêu cầu. Giữ mã task của kế hoạch tổng. Có thể bắt đầu D2 bằng validator Đợt 0; các lab D1 đang sửa nằm ngoài phạm vi chỉnh sửa của đợt này.

**Công nghệ** — JSON theo lab, Python 3 ở `/opt/homebrew/bin/python3`, validator và renderer hiện có.

**Đặc tả** — [Đợt 4 trong kế hoạch tổng](2026-11-27-ccarf-content-review.md#đợt-4--domain-2-tool-design--mcp-integration-18--5-task), [đề cương CSV](../../CCA-F%20Question%20banks%20-%20CCARF%20instruction.csv), [bản đồ nguồn](../../DOCS_REFERENCE_MAP.md).

## Phạm vi tệp và mốc bắt đầu

Mỗi task sở hữu một file `data/ccarf/labs/<slug>.json` trong bảng. Ghi grounding plan, range mới và kết quả R7–R8 vào `docs/CCARF_REVIEW_LOG.md` theo task. Chỉ sửa câu liên quan trong `data/ccarf/questions.json` khi phát hiện mâu thuẫn. Sinh `data/manifest.json` qua script của repo. Giữ các thay đổi D1 đang có trong file dùng chung khi ghi log và chọn hunk để commit.

| Task | Slug | K + S | Lỗi strict ngày 30/11 | questionIds cần đọc |
|---|---|---:|---:|---|
| 4.A / 2.1 | tool-design-mcp | 4 + 4 | 12 | cca2-017, cca2-018, cca1-002 |
| 4.B / 2.2 | mcp-error-responses | 4 + 4 | 12 | cca2-019, cca2-020 |
| 4.C / 2.3 | scoped-tool-choice | 4 + 5 | 13 | cca2-021, cca1-018, cca2-022 |
| 4.D / 2.4 | mcp-server-scoping | 4 + 5 | 13 | cca2-024, cca2-025, cca2-023 |
| 4.E / 2.5 | builtin-tool-selection | 4 + 5 | 13 | cca2-026, cca2-027 |

Baseline thực đo là 0/5 lab đạt, 63 lỗi gồm 43 ID coverage thiếu và 5 lỗi mỗi loại cho guideQuote, refs, syntax của prompt, code inline. Con số 43 cho biết số ánh xạ phải bổ sung. Đọc nội dung hiện có trước khi quyết định viết lại đoạn nào.

## Quy trình chung cho từng lab

Chạy từ thư mục gốc repo. Trong shell, đặt `task` bằng mã đề và `slug` bằng tên file ở bảng, ví dụ `task=2.1` và `slug=tool-design-mcp`.

1. **R1–R3.** Chạy hai lệnh sau. Ghi baseline riêng; chép guideQuote nguyên văn. Với từng ID, ghi vào review log bảng `ID | vị trí dạy | file#Lx-Ly hoặc exam pattern` trước khi sửa JSON. Đọc tài liệu dưới `CLAUDE_DOCS_ROOT` hoặc thư mục mặc định trong `scripts/exam_scope.py`. Các dòng bên dưới là điểm bắt đầu cho bản mirror hiện tại. Kiểm tra frontmatter và nội dung đoạn trích, tìm lại heading khi dòng dịch chuyển.

   ```bash
   /opt/homebrew/bin/python3 -B scripts/exam_scope.py "$task"
   /opt/homebrew/bin/python3 -B scripts/validate_content.py "ccarf/$slug" --strict
   ```

2. **R4–R6.** Viết EN trước. Mỗi lab có 4–5 bước mechanism, mỗi đoạn khoảng 45–70 từ; đặt snippet 3–12 dòng cạnh từng bước kỹ thuật. Demo chính dùng cấu hình hoặc code có thể sử dụng, khai báo các helper mà demo gọi. Gắn syntax theo nội dung. Thêm `coverage[].where` trỏ đúng bước/ví dụ; mỗi ref có `u` khớp `source_url` và `doc` chứa range chứng minh. Tìm hình chính thức trong nguồn và overview liên quan; nếu có hình phù hợp, thêm `demo.docFigures` với src, alt, caption EN/VI và dòng gốc.
3. **R7.** Dịch sang VI, giữ cùng thứ tự bước, code và syntax. Đặt ví dụ sai ở index chẵn, ví dụ sửa ở index lẻ. Trong field qua `rich()`, bọc glob bằng backtick. Đọc lại đáp án, `why_en` và `takeaway_en` của toàn bộ ID trong hàng tương ứng; ghi từng mâu thuẫn đã sửa hoặc kết quả đối chiếu.
4. **R8–R9.** Chạy lại strict riêng, kỳ vọng `VALIDATED OK: 1 labs checked, 0 errors`. Chạy `/opt/homebrew/bin/python3 -B scripts/sync_manifest.py`, xem diff và ghi kết quả. Script sync đọc cả repo; nếu JSON của đợt khác đang sửa làm sync dừng, ghi rõ file chặn, tiếp tục kiểm riêng D2 và chạy lại sync trước nghiệm thu. Commit theo lab với nội dung `content(ccarf): review <task> <slug>`, chỉ stage file/hunk thuộc task đó.

## Các task và ca nghiệm thu nội dung

### 4.A · 2.1 · Thiết kế tool để model chọn đúng

- [x] Lập bảng R1–R3 từ `define-tools.md#L31-L63`. Kiểm chứng riêng K4/S4 về từ khóa trong system prompt; ghi nhận tình huống theo đề nếu range chỉ chứng minh nguyên tắc viết description.
- [x] Dạy K1–K3/S1–S3 bằng bộ định nghĩa JSON trước/sau. Đổi `analyze_content` thành `extract_web_results`; tách `analyze_document` thành `extract_data_points`, `summarize_content`, `verify_claim_against_source`. Nêu input, output, ví dụ, edge case và ranh giới với tool gần nhất cho từng lựa chọn.
- [x] Kiểm K4/S4 bằng hai yêu cầu chứa cùng từ khóa nhưng dùng hai loại nguồn. Trong đáp án mẫu, người học chọn đúng tool và chỉ ra câu trong system prompt gây định tuyến sai. Hoàn tất R7–R9.

### 4.B · 2.2 · Trả lỗi và chọn cách phục hồi

- [x] Đối chiếu `agent-sdk/custom-tools.md#L132-L142` với `handle-tool-calls.md#L47-L51`. Phân biệt tên cờ theo giao diện: MCP/TypeScript `isError`, ví dụ Python SDK và Messages API `is_error`.
- [x] Dạy K1–K4/S1–S3 qua bốn kết quả transient, validation, business và permission. Gắn `errorCategory`, `isRetryable` và ví dụ `retriable: false` của đề với payload ứng dụng; hiển thị thông báo cho khách khi vi phạm chính sách. Demo cho thấy subagent thử lại lỗi tạm thời có giới hạn rồi báo coordinator phần đã làm, kết quả một phần và lỗi còn lại.
- [x] Kiểm S4 bằng hai ca cùng trả về 0 bản ghi: truy vấn thành công nhưng rỗng và truy vấn bị từ chối quyền. Học viên phải phân biệt trạng thái và chọn bước tiếp theo cho từng ca. Hoàn tất R7–R9.

### 4.C · 2.3 · Giới hạn bộ tool và điều khiển lựa chọn

- [x] Kiểm `sub-agents.md` từ heading Control subagent capabilities (L258), `define-tools.md#L64-L93` và `tool-search-tool.md#L171-L191`. Ghi điều kiện model/settings hỗ trợ forced tool use trước khi chọn model cho demo.
- [x] Dạy K1–K3/S1–S3 bằng bộ tool của research agent và synthesis agent. Dùng “18 so với 4–5” làm tình huống đề; thu hẹp `fetch_url` thành `load_document` kiểm URL hợp lệ, cấp `verify_fact` cho nhu cầu kiểm nhanh, giao nghiên cứu phức tạp lại cho coordinator.
- [x] Kiểm K4/S4–S5 với ba request minh họa `auto`, `any` và ép `extract_metadata` theo tên. Ca cuối phải thể hiện lượt đầu gọi đúng tool, trả tool result và lượt sau mới mở enrichment. Kiểm rằng diễn giải của `any` cho phép chọn bất kỳ tool đã cấp. Hoàn tất R7–R9.

### 4.D · 2.4 · MCP scope, discovery và resources

- [x] Đọc lại `mcp.md` tại scopes L508–553, expansion từ L554, resources từ L935 và Tool Search từ L1042. Range L419–502 trong kế hoạch cũ cần cập nhật trong grounding log. Đối chiếu K3 về discovery khi kết nối với cơ chế tải definition theo nhu cầu ở bản docs hiện tại.
- [x] Dạy K1–K2/S1–S2 bằng project `.mcp.json` dùng chuỗi `${GITHUB_TOKEN}` và cấu hình user trong `~/.claude.json`; ghi chú local scope gắn theo dự án. Dùng giá trị minh họa. Dạy S3–S4 bằng lựa chọn giữa Grep, server Jira có sẵn và server tùy chỉnh cho quy trình riêng.
- [x] Kiểm K4/S5 bằng bài chọn resource catalog để xem các schema hoặc danh mục issue trước khi dùng tool thao tác. Người học phải chọn đúng scope cho cấu hình dùng chung, giữ token ngoài repo và chỉ ra lần gọi thăm dò có thể bỏ. Hoàn tất R7–R9.

### 4.E · 2.5 · Chọn built-in tool cho từng thao tác

- [x] Đối chiếu heading trong `tools-reference.md` cho Edit (L212), Glob (L258), Grep (L274), Read (L417), Write (L636). Xác minh tên field theo ví dụ trong nguồn trước khi viết JSON tool input.
- [x] Dạy K1–K3/S1–S2 bằng cặp ca Grep tìm symbol trong nội dung và Glob tìm đường dẫn `**/*.test.tsx`. Dạy S4–S5 bằng trace từ entry point qua import đến wrapper, liệt kê tên export/alias rồi tìm từng tên để xác định caller.
- [x] Kiểm K4/S3 bằng một file mẫu có hai anchor giống nhau. Cho xem lỗi Edit, đọc toàn bộ file rồi dùng Write để sửa đúng lần xuất hiện; đối chiếu diff mong đợi chỉ đổi vị trí được yêu cầu. Hoàn tất R7–R9.

## Checkpoint D2

- [x] Chạy strict gộp trên working tree cuối cùng. Điều kiện đạt là `VALIDATED OK: 5 labs checked, 0 errors`.

```bash
/opt/homebrew/bin/python3 -B scripts/validate_content.py \
  ccarf/tool-design-mcp ccarf/mcp-error-responses ccarf/scoped-tool-choice \
  ccarf/mcp-server-scoping ccarf/builtin-tool-selection --strict
```

- [x] Chạy `/opt/homebrew/bin/python3 -B -m unittest discover -s tests` và ghi kết quả thực tế. Đối chiếu lại 43 hàng coverage với đoạn người học đọc được và 13 câu hỏi đã liên kết.
- [x] Mở `learn.html` → CCAR-F → Domain 2. Với từng lab, chuyển EN/VI, kiểm code/figure và nhãn ví dụ, mở một official reference rồi đối chiếu đoạn nguồn. Ghi 5 kết quả theo slug trong review log để người phụ trách nghiệm thu. Bàn giao range hoặc nhãn pattern cần đồng bộ vào bản đồ nguồn ở Đợt 6.

Kết quả ngày 30/11/2026 được ghi trong [nhật ký nghiệm thu D2](../../CCARF_REVIEW_LOG.md#checkpoint-d2).

*Made by Anh Tu - Share to be share*
