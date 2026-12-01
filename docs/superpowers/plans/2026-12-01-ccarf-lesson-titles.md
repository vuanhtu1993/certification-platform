# Kế hoạch rà soát và chuẩn hóa tiêu đề bài học CCAR-F

**Mục tiêu** — Khi xem danh mục, học viên nhận ra bài dạy khái niệm nào và mình sẽ dùng khái niệm đó để làm gì. Phạm vi là tiêu đề EN/VI (`title.en`, `title.vi`) của 30 bài hiện có trong 5 domain CCAR-F.

## Quy ước tiêu đề mới (Chiến lược)

- **Chuẩn hóa định hướng hành động:** Danh mục CCAR-F trên `learn.html` sử dụng tiêu đề ngắn theo mẫu **Động từ cụ thể + Đối tượng/API + Mục đích** thay vì chép nguyên văn chuỗi mô tả dài của cột Task trong CSV (vốn dễ gây rối trên thanh điều hướng). Việc đối chiếu sang đề cương chính thức vẫn giữ nguyên qua mã `task` (`1.1–5.6`) và `guideQuote` nguyên văn.
- **Ràng buộc hiển thị `esc()`:** `assets/js/app.js` render `lab.title` qua `esc()`, **không** qua `rich()`. Tuyệt đối **không dùng backtick (`` ` ``) hoặc Markdown (`**`)** trong `title.en` và `title.vi`.
- **Thống nhất thuật ngữ VI:** Thống nhất dùng `file` (thay cho *tệp*), `ca xử lý` (thay cho *vụ việc* ở ngữ cảnh hỗ trợ), và `import` (thay cho *nhập* khi nói về `@import`).

## Cách rà soát

- [x] Ghép từng dòng trong `docs/CCA-F Question banks - CCARF instruction.csv` với lab bằng mã task (`1.1`–`5.6`), dùng cột Knowledge & Skills làm chuẩn đối chiếu.
- [x] Với mỗi task, chọn khái niệm trọng tâm và hành động/quyết định thực tế trong `mechanism` hoặc `demo`; tránh thu hẹp tên bài theo một ví dụ đơn lẻ (như `1.5`, `2.1`, `3.5`, `4.1`).
- [x] Đọc các tiêu đề cạnh nhau trong từng domain; viết EN trước rồi đối chiếu VI, ghi nhận rõ quyết định `Sửa` hoặc `Giữ` cho từng bài.

## Bảng tiêu đề chốt áp dụng (30 task / 5 domain)

### 1. Agentic Architecture & Orchestration (27%)

| Task | Slug | Tiêu đề EN hiện tại | Tiêu đề VI hiện tại | EN đề xuất | VI đề xuất | Quyết định |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| 1.1 | `agentic-loop-lifecycle` | Agentic loop lifecycle | Vòng đời vòng lặp agentic | Drive the agent loop with stop_reason and tool results | Điều khiển vòng lặp agent bằng stop_reason và kết quả gọi tool | Sửa EN+VI |
| 1.2 | `agentic-architecture` | Agentic architecture | Kiến trúc agent | Coordinate subagents and synthesize their findings | Điều phối các subagent và tổng hợp kết quả | Sửa EN+VI |
| 1.3 | `subagent-spawning-context` | Subagent invocation & context | Gọi subagent và truyền ngữ cảnh | Spawn subagents and pass task-specific context | Khởi tạo subagent và truyền ngữ cảnh cho từng tác vụ | Sửa EN+VI |
| 1.4 | `workflow-enforcement-handoff` | Workflow enforcement & handoff | Thực thi workflow và bàn giao | Enforce workflow prerequisites and hand off unresolved cases | Kiểm tra điều kiện trước mỗi bước và bàn giao ca xử lý còn dang dở | Sửa EN+VI |
| 1.5 | `hooks-tool-interception` | Hooks: interception & normalization | Hook: chặn và chuẩn hoá | Intercept tool calls and normalize outputs with PreToolUse and PostToolUse hooks | Chặn lời gọi tool và chuẩn hóa đầu ra bằng hook PreToolUse và PostToolUse | Sửa EN+VI |
| 1.6 | `task-decomposition-strategies` | Task decomposition strategies | Chiến lược phân rã tác vụ | Choose between prompt chains and adaptive task decomposition | Chọn chuỗi prompt hoặc phân rã tác vụ theo kết quả từng bước | Sửa EN+VI |
| 1.7 | `session-state-resumption` | Session state, resumption & forking | Trạng thái phiên, resume và fork | Choose when to resume, fork or restart a session | Chọn khi nào tiếp tục, rẽ nhánh hoặc bắt đầu lại phiên | Sửa EN+VI |

### 2. Tool Design & MCP Integration (18%)

| Task | Slug | Tiêu đề EN hiện tại | Tiêu đề VI hiện tại | EN đề xuất | VI đề xuất | Quyết định |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| 2.1 | `tool-design-mcp` | Tool design & MCP | Thiết kế tool và MCP | Design clear MCP tool boundaries and descriptions | Thiết kế ranh giới và mô tả rõ ràng cho MCP tool | Sửa EN+VI |
| 2.2 | `mcp-error-responses` | Structured tool errors | Lỗi tool có cấu trúc | Return structured MCP tool errors that guide recovery | Trả về lỗi MCP có cấu trúc để agent chọn cách xử lý | Sửa EN+VI |
| 2.3 | `scoped-tool-choice` | Distribute tools appropriately across agents and configure tool choice | Phân bổ tool theo vai trò của từng agent và cấu hình tool_choice | Scope tools by agent role and configure tool_choice | Phân bổ tool theo vai trò của từng agent và cấu hình tool_choice | Sửa EN, giữ VI |
| 2.4 | `mcp-server-scoping` | MCP server integration | Tích hợp MCP server | Configure MCP server scope and discover available tools and resources | Cấu hình phạm vi MCP server và tra cứu tool, resource có sẵn | Sửa EN+VI |
| 2.5 | `builtin-tool-selection` | Find callers, locate tests and edit one timeout | Tìm nơi gọi hàm, định vị file test và sửa một giá trị timeout | Select built-in tools to find, trace and edit code | Chọn tool tích hợp để tìm, lần theo và chỉnh sửa mã nguồn | Sửa EN+VI |

### 3. Claude Code Configuration & Workflows (20%)

| Task | Slug | Tiêu đề EN hiện tại | Tiêu đề VI hiện tại | EN đề xuất | VI đề xuất | Quyết định |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| 3.1 | `claude-md-hierarchy` | Configure CLAUDE.md files with appropriate hierarchy, scoping, and modular organization | Cấu hình CLAUDE.md theo cấp, chọn phạm vi áp dụng và tổ chức chỉ dẫn theo từng phần | Organize CLAUDE.md instructions by scope and import shared rules | Tổ chức chỉ dẫn CLAUDE.md theo phạm vi và import quy ước dùng chung | Sửa EN+VI |
| 3.2 | `slash-commands-skills` | Create and configure custom slash commands and skills | Tạo và cấu hình slash command và skill tùy chỉnh | Create and configure custom slash commands and skills | Tạo và cấu hình slash command và skill tùy chỉnh | Giữ EN+VI |
| 3.3 | `path-specific-rules` | Apply path-specific rules for conditional convention loading | Áp dụng rule theo đường dẫn để nạp quy ước có điều kiện | Load Claude Code rules by file path | Nạp rule của Claude Code theo đường dẫn file | Sửa EN+VI |
| 3.4 | `plan-mode-vs-direct` | Determine when to use plan mode vs direct execution | Chọn giữa plan mode và thực thi trực tiếp | Choose when to use plan mode or execute directly | Chọn khi nào dùng plan mode hoặc thực thi trực tiếp | Sửa EN+VI |
| 3.5 | `iterative-refinement` | Apply iterative refinement techniques for progressive improvement | Tinh chỉnh qua từng vòng dựa trên kết quả kiểm thử và phản hồi | Refine implementations iteratively with examples, tests and feedback | Tinh chỉnh mã qua từng vòng bằng ví dụ, test và phản hồi cụ thể | Sửa EN+VI |
| 3.6 | `cicd-integration` | Integrate Claude Code into CI/CD pipelines | Tích hợp Claude Code vào pipeline CI/CD | Run Claude Code in CI/CD to review changes and generate tests | Chạy Claude Code trong CI/CD để rà soát thay đổi và tạo bài kiểm thử | Sửa EN+VI |

### 4. Prompt Engineering & Structured Output (20%)

| Task | Slug | Tiêu đề EN hiện tại | Tiêu đề VI hiện tại | EN đề xuất | VI đề xuất | Quyết định |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| 4.1 | `explicit-criteria-precision` | Design prompts with explicit criteria to improve precision and reduce false positives | Thiết kế prompt với tiêu chí tường minh để tăng độ chính xác và giảm báo động sai | Write explicit prompt criteria to reduce false positives | Viết tiêu chí tường minh trong prompt để giảm cảnh báo sai | Sửa EN+VI |
| 4.2 | `few-shot-consistency` | Apply few-shot prompting to improve output consistency and quality | Áp dụng few-shot prompting để cải thiện tính nhất quán và chất lượng đầu ra | Use few-shot examples to make outputs consistent | Dùng ví dụ few-shot để đầu ra nhất quán | Sửa EN+VI |
| 4.3 | `prompt-structured-output` | Enforce structured output using tool use and JSON schemas | Dùng tool schema để trích xuất dữ liệu có cấu trúc | Extract structured data with tool use and JSON Schema | Trích xuất dữ liệu có cấu trúc bằng tool và JSON Schema | Sửa EN+VI |
| 4.4 | `validation-retry-feedback` | Implement validation, retry, and feedback loops for extraction quality | Thiết kế validation, retry và vòng phản hồi để nâng chất lượng trích xuất | Validate extracted fields and retry with specific feedback | Kiểm tra trường dữ liệu đã trích xuất và thử lại với phản hồi cụ thể | Sửa EN+VI |
| 4.5 | `batch-processing-strategy` | Design efficient batch processing strategies | Chọn chiến lược xử lý theo lô | Choose synchronous or batch processing and reconcile batch results | Chọn xử lý đồng bộ hoặc theo lô và đối soát kết quả từng yêu cầu | Sửa EN+VI |
| 4.6 | `multi-instance-review` | Design multi-instance and multi-pass review architectures | Tổ chức review độc lập và kiểm tra theo nhiều lượt | Design independent review passes for files and their interactions | Tổ chức các lượt review độc lập để kiểm tra từng file và tương tác giữa các file | Sửa EN+VI |

### 5. Context Management & Reliability (15%)

| Task | Slug | Tiêu đề EN hiện tại | Tiêu đề VI hiện tại | EN đề xuất | VI đề xuất | Quyết định |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| 5.1 | `case-facts-context` | Manage conversation context to preserve critical information across long interactions | Giữ dữ kiện chính xác qua nhiều lượt tương tác | Preserve case facts and commitments across conversation turns | Giữ đúng dữ kiện và cam kết của từng ca xử lý qua nhiều lượt hội thoại | Sửa EN+VI |
| 5.2 | `escalation-ambiguity` | Design effective escalation and ambiguity resolution patterns | Nhận diện khi cần chuyển cấp và xử lý yêu cầu chưa rõ | Resolve ambiguous requests and decide when to escalate | Làm rõ yêu cầu còn mơ hồ và quyết định khi nào cần chuyển cấp | Sửa EN+VI |
| 5.3 | `error-propagation-recovery` | Implement error propagation strategies across multi-agent systems | Truyền lỗi và phục hồi trong hệ thống đa agent | Recover from subagent errors and report gaps in the synthesis | Xử lý lỗi ở subagent và nêu phần thiếu dữ liệu trong bản tổng hợp | Sửa EN+VI |
| 5.4 | `codebase-exploration-context` | Manage context effectively in large codebase exploration | Quản lý ngữ cảnh khi khảo sát codebase lớn | Preserve findings across phases of large codebase exploration | Lưu và chuyển tiếp kết quả giữa các giai đoạn khảo sát codebase lớn | Sửa EN+VI |
| 5.5 | `confidence-calibration-review` | Design human review workflows and confidence calibration | Hiệu chuẩn confidence theo trường và phân bổ lượt kiểm tra của con người | Calibrate field confidence and route cases for human review | Hiệu chuẩn độ tin cậy theo trường dữ liệu và chọn trường hợp cần người kiểm tra | Sửa EN+VI |
| 5.6 | `provenance-multi-source-synthesis` | Preserve information provenance and handle uncertainty in multi-source synthesis | Duy trì nguồn gốc và bằng chứng khi tổng hợp nhiều nguồn | Trace claims to sources and report uncertainty in multi-source synthesis | Truy nguyên từng nhận định và nêu điểm chưa chắc chắn khi tổng hợp nhiều nguồn | Sửa EN+VI |

## Áp dụng và nghiệm thu

- [x] Lưu snapshot baseline của `data/ccarf/labs/*.json`, `data/manifest.json` và `data/ccarf/questions.json` trước khi sửa để đối chiếu chính xác từng đường dẫn.
- [x] Cập nhật song song theo domain (subagent sở hữu file rời nhau): chỉ sửa `title.en` và `title.vi` trong 29 file lab cần đổi (`3.2` giữ nguyên); không thêm backtick hay `**` vào `title`.
- [x] Chạy `/opt/homebrew/bin/python3 -B scripts/sync_manifest.py` để đồng bộ `data/manifest.json` và kiểm tra diff chỉ thay đổi `title` của 29 mục CCAR-F (`Synced manifest.json (160 labs)`).
- [x] Chạy script đối chiếu cấu trúc JSON trước/sau: ngoài `title.en`/`title.vi`, mọi trường khác của 30 lab (kể cả thứ tự list, `questionIds`) và `data/manifest.json` giữ nguyên 100%; `data/ccarf/questions.json` không thay đổi.
- [x] Chạy `/opt/homebrew/bin/python3 -B scripts/validate_content.py ccarf --strict` (`VALIDATED OK: 30 labs checked, 0 errors`) và `/opt/homebrew/bin/python3 -B -m unittest discover -s tests` (`Ran 41 tests in 1.248s — OK`).
- [ ] Mở danh mục và đại diện từng domain trên `learn.html` ở EN/VI để kiểm tra hiển thị tiêu đề mới và liên kết bài học (chưa chạy live Chrome trong phiên này do chưa bật `chrome://inspect/#remote-debugging`).

---
*Made by Anh Tu - Share to be share*
