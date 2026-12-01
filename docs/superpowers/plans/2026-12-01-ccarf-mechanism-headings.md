# Kế Hoạch Chuẩn Hóa Tiêu Đề Con `How it works` (`mechanism.*.h`) — Toàn Bộ 30 Bài CCAR-F

> **Mục tiêu:** Đưa toàn bộ **139 bước `How it works`** trên **30 bài CCAR-F** về cùng một chuẩn sư phạm thống nhất (lấy bài `2.3` vừa nâng cấp làm mẫu): học viên đọc lướt 4–5 tiêu đề con của mỗi bài là nắm ngay **khái niệm đề thi (Knowledge)** đi kèm **cơ chế/hành động triển khai (Skill)** — thay vì tên bước kể chuyện theo ví dụ bài tập cục bộ.

**Tài liệu liên quan:**
- Chuẩn danh mục bài học đã hoàn tất: [2026-12-01-ccarf-lesson-titles.md](2026-12-01-ccarf-lesson-titles.md)
- Bài mẫu chuẩn `How it works`: [scoped-tool-choice.json](../../data/ccarf/labs/scoped-tool-choice.json) (`2.3`)
- Đề cương chuẩn: `docs/CCA-F Question banks - CCARF instruction.csv`
- Quy tắc biên tập: `.agents/skills/claude-certified-author/SKILL.md`

---

## 1. Chẩn Đoán Hiện Trạng (Quét 30 Lab / 139 Bước Ngày 01/12/2026)

| Nhóm | Số lab / bước | Hiện trạng tiêu đề `mechanism.*.h` | Mức độ can thiệp |
| :--- | :---: | :--- | :--- |
| **Domain 1** (`1.1–1.7`) | 7 lab / 35 bước | Đã viết theo hướng khái niệm/cơ chế rõ ràng, bám đề cương tốt. Chỉ cần polish nhẹ (`1.1` làm rõ `stop_reason` + thống nhất bọc backtick cho tên API/hook/flag). | **Polish nhẹ** (12 bước) · Giữ (23 bước) |
| **Task `2.3`** | 1 lab / 5 bước | **Đã chuẩn hóa** theo công thức `Nguyên lý K → Hành động S` (làm bài mẫu). | **Giữ nguyên** (5 bước) |
| **D2 còn lại + D3 + D4 + D5** (`2.1, 2.2, 2.4, 2.5`, `3.1–3.6`, `4.1–4.6`, `5.1–5.6`) | 22 lab / 99 bước | Phần lớn viết kiểu **kể chuyện theo fixture cục bộ** (*"Go straight to the date check"*, *"Choose who gets the connection"*, *"Break down the 97 correct fields"*, *"Trace exports through the pricing wrapper"*), làm ẩn từ khóa thi (`isError`, `.mcp.json`, `context: fork`, `tool_choice`, `custom_id`, `lost-in-the-middle`…). | **Sửa chuẩn hóa** (99 bước) |

---

## 2. Quy Chuẩn Tiêu Đề Con & Phạm Vi Chỉnh Sửa

### 2.1 Công thức chuẩn (áp dụng từ bài mẫu `2.3`)
1. **Cấu trúc `[Khái niệm / Từ khóa Knowledge] → [Cơ chế / Hành động Skill]`:** Đưa nguyên lý tổng quát & từ khóa xuất hiện trong đề thi lên tiêu đề, gắn trực tiếp với thao tác mà bước đó dạy.
2. **Tận dụng `rich()` — khác với `title` danh mục:** Tại `assets/js/app.js:402`, `mechanism.*.h` được render qua **`rich()`** (khác với `lab.title` dùng `esc()`). Vì vậy **nên bọc backtick** cho tên API, tham số, CLI flag, tool, file cấu hình (`stop_reason`, `PreToolUse`, `.mcp.json`, `tool_choice`, `/compact`), và **CẤM TUYỆT ĐỐI `**bold**`**.
3. **Chống "rò rỉ fixture cục bộ":** Không lấy tên bài tập minh họa không có trong CSV làm tên bước (bỏ *date check*, *pricing wrapper*, *three records*, *the cache*, *the page*). Chỉ giữ ví dụ cụ thể **khi nó là ví dụ chuẩn trong CSV** (như `4–5 vs 18`, `fetch_url` → `load_document`, `verify_fact`, `terraform/**/*`, `**/*.test.tsx`, `97%`, `custom_id`).
4. **Song ngữ EN/VI 1–1 & giữ nguyên số bước:** Giữ nguyên số bước hiện có của từng lab để **không phá mảng `coverage`**. Thống nhất thuật ngữ VI (`file`, `ca xử lý`, `import`, `rule`).

### 2.2 Lựa chọn phạm vi chỉnh sửa (Anh Tú chốt trước khi chạy)
- **Mức 1 — Chỉ sửa tiêu đề con `mechanism.*.h` (Khuyến nghị mặc định):** Chỉ đổi `h` (EN + VI), giữ nguyên 100% đoạn `p`, `code`, `syntax`, `coverage`, `refs`, `demo`, `diagram`. Nhanh, an toàn tuyệt đối, không có rủi ro làm lệch `coverage` hay `refs`.
- **Mức 2 — Sửa `mechanism.*.h` + chỉnh nhẹ câu mở đầu `p` các bước thiếu *Definition Anatomy* (gộp luôn 1 P1 `D5-01` ở `5.1[3]` và `D4-F01` ở `4.1[1]`):** Đồng bộ sâu hơn nhưng cần kiểm lại số từ (45–70 từ) và đối chiếu `coverage` kỹ hơn.

---

## 3. Bảng Đề Xuất Chi Tiết Cho 30 Bài (139 Bước)

### Domain 1 — Agentic Architecture & Orchestration (27%) — 7 lab (chủ yếu Polish backtick + `1.1`)

#### `1.1` `agentic-loop-lifecycle`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất | Ghi chú |
| :---: | :--- | :--- | :--- | :---: |
| 0 (`K1,S1`) | Two structured signals drive the whole loop | Control loop exit with `stop_reason` (`tool_use` vs `end_turn`) | Điều khiển dừng vòng lặp bằng `stop_reason` (`tool_use` vs `end_turn`) | Sửa |
| 1 (`K2,S2`) | Appending tool results to conversation history (Stateless API) | Append `tool_result` blocks to stateless conversation history | Nối khối `tool_result` vào lịch sử hội thoại (API stateless) | Polish |
| 2 (`K3`) | Model-driven decision-making vs. pre-configured decision trees | Model-driven decision-making vs. pre-configured decision trees | Ra quyết định model-driven vs. cây quyết định cấu hình sẵn | Giữ |
| 3 (`K1,S1`) | Implementing loop control flow in practice | Run the `while` loop on `stop_reason` and execute tools | Cài đặt vòng lặp `while` theo `stop_reason` và thực thi tool | Sửa |
| 4 (`S3`) | Three anti-patterns that quietly break the loop | Avoid three loop termination anti-patterns (text parsing, caps, assistant text) | Tránh ba anti-pattern dừng vòng lặp (parse text, giới hạn vòng, kiểm tra text) | Polish |

#### `1.2` `agentic-architecture` *(Giữ toàn bộ 5 bước — đã chuẩn)*
- `[0]` (`K1,S4`) Giữ: `Hub-and-spoke routing for observability and error control` / `Định tuyến hub-and-spoke để đảm bảo observability và kiểm soát lỗi`
- `[1]` (`K2,S2`) Giữ: `Isolated subagent context and scope partitioning` / `Context window cô lập của subagent và phân chia phạm vi (scope partitioning)`
- `[2]` (`K3,S1`) Giữ: `Dynamic subagent selection vs. fixed pipelines` / `Chọn subagent động (dynamic selection) vs. pipeline cố định`
- `[3]` (`K4`) Giữ: `Risk of overly narrow task decomposition` / `Rủi ro phân rã nhiệm vụ quá hẹp (overly narrow task decomposition)`
- `[4]` (`S3`) Giữ: `Iterative refinement loops after synthesis` / `Vòng lặp tinh chỉnh (iterative refinement loop) sau bước synthesis`

#### `1.3` `subagent-spawning-context` *(Polish backtick 2 bước, giữ 3 bước)*
- `[0]` (`K1,K3`) Polish: ``Spawn subagents with `Task`, `allowedTools`, and `AgentDefinition` (`Agent` alias)`` / ``Khởi tạo subagent với `Task`, `allowedTools` và `AgentDefinition` (tên mới `Agent`)``
- `[1]` (`K2,S1`) Giữ: `Isolated context: subagents start blank with no shared memory`
- `[2]` (`S3,S4`) Giữ: `Parallel single-turn spawning and goal-driven coordinator prompts`
- `[3]` (`S1,S2`) Giữ: `Structured data handoffs preserve content and source attribution`
- `[4]` (`K4`) Polish: ``Fork-based sessions (`fork_session`) for exploring divergent approaches`` / ``Quản lý session bằng nhánh `fork_session` để thử các hướng phân kỳ``

#### `1.4` `workflow-enforcement-handoff` *(Polish backtick 1 bước, giữ 4 bước)*
- `[0]` (`K1`) Giữ: `Programmatic enforcement vs. prompt-based guidance`
- `[1]` (`K2`) Giữ: `Why prompts alone fail deterministic financial gates`
- `[2]` (`S1`) Polish: ``Block unverified calls with a `PreToolUse` prerequisite gate`` / ``Chặn lời gọi chưa xác minh bằng cổng điều kiện `PreToolUse` ``
- `[3]` (`S2`) Giữ: `Decomposing multi-concern requests with shared context (exam pattern)`
- `[4]` (`K3,S3`) Giữ: `Structured handoff protocols for mid-process escalation (exam pattern)`

#### `1.5` `hooks-tool-interception` *(Polish backtick 3 bước, giữ 2 bước)*
- `[0]` (`K3,S3`) Giữ: `Deterministic hook enforcement vs. probabilistic prompt guidance`
- `[1]` (`K2,S2`) Polish: ``Intercept outgoing calls with `PreToolUse` before execution`` / ``Chặn lời gọi đi ra bằng `PreToolUse` trước khi thực thi``
- `[2]` (`K2,S2`) Giữ: `Returning actionable denial reasons instead of opaque errors`
- `[3]` (`K1,S1`) Polish: ``Normalize MCP tool outputs with `PostToolUse` `` / ``Chuẩn hóa đầu ra MCP tool bằng `PostToolUse` ``
- `[4]` (`K1,K2,S3`) Polish: ``Why `PostToolUse` and fail-open timeouts cannot guard thresholds`` / ``Vì sao `PostToolUse` và timeout fail-open không thể canh ngưỡng``

#### `1.6` `task-decomposition-strategies` *(Giữ toàn bộ 5 bước — đã chuẩn)*
- `[0]`–`[4]` Giữ nguyên cả EN và VI.

#### `1.7` `session-state-resumption` *(Polish backtick 2 bước, giữ 3 bước)*
- `[0]` (`K1,S1`) Polish: ``Resume named sessions (`--resume`) across CLI and Agent SDK`` / ``Tiếp tục phiên có tên (`--resume`) trên CLI và Agent SDK``
- `[1]` (`K2,S2`) Polish: ``Fork independent branches (`--fork-session` / `fork_session`) from one baseline`` / ``Rẽ nhánh độc lập (`--fork-session` / `fork_session`) từ một baseline chung``
- `[2]`–`[4]` Giữ nguyên cả EN và VI.

---

### Domain 2 — Tool Design & MCP Integration (18%) — 5 lab (`2.3` đã chuẩn)

#### `2.1` `tool-design-mcp`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1,K3`) | Find the missing distinction | Diagnose overlapping tool descriptions that cause misrouting | Chẩn đoán mô tả tool trùng lặp gây chọn nhầm tool |
| 1 (`K2,S1,S2`) | Name the source and the result | Specify formats, boundaries and edge cases (`analyze_content` → `extract_web_results`) | Ghi rõ định dạng, ranh giới và ngoại lệ (`analyze_content` → `extract_web_results`) |
| 2 (`S3`) | Give each document task a distinct result | Split generic tools into focused roles (`analyze_document` → three tools) | Tách tool đa năng thành các tool chuyên biệt (`analyze_document` → 3 tool) |
| 3 (`K4,S4`) | Test the system prompt with the same keyword | Audit system prompt keywords that override tool descriptions | Rà soát từ khóa trong system prompt lấn át mô tả tool |

#### `2.2` `mcp-error-responses`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1`) | Mark the failed call at the correct interface | Signal tool errors accurately (`isError` in MCP vs `is_error` in Messages API) | Báo lỗi tool đúng giao diện (`isError` trong MCP vs `is_error` trong Messages API) |
| 1 (`K2,K3,K4,S1`) | Give the agent a reason it can act on | Return structured error metadata (`errorCategory`, `isRetryable`) to guide recovery | Trả metadata lỗi có cấu trúc (`errorCategory`, `isRetryable`) để định hướng phục hồi |
| 2 (`S2`) | Turn a policy decision into a customer message | Translate non-retryable business errors into customer-facing explanations | Chuyển lỗi chính sách không retry được thành giải thích rõ cho khách |
| 3 (`K4,S3`) | Recover a failed read inside the subagent | Handle transient errors locally in subagents and escalate with partial results | Tự xử lý lỗi tạm thời tại subagent và chuyển phần chưa xong kèm kết quả một phần |
| 4 (`S4`) | Decide what zero records mean | Distinguish access failures from valid empty query results | Phân biệt lỗi truy cập với kết quả truy vấn rỗng hợp lệ |

#### `2.3` `scoped-tool-choice` *(ĐÃ HOÀN TẤT — GIỮ NGUYÊN 5 BƯỚC LÀM MẪU)*

#### `2.4` `mcp-server-scoping`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1,S2`) | Choose who gets the connection | Scope MCP servers: project `.mcp.json` vs user `~/.claude.json` | Phân phạm vi MCP server: project `.mcp.json` vs user `~/.claude.json` |
| 1 (`K2,S1`) | Share the token reference | Inject credentials safely via `${ENV_VAR}` expansion in `.mcp.json` | Nạp thông tin xác thực an toàn bằng biến môi trường `${ENV_VAR}` trong `.mcp.json` |
| 2 (`K3`) | Distinguish discovery from loading a definition | Understand MCP tool discovery at connection vs on-demand Tool Search | Phân biệt phát hiện tool khi kết nối với nạp theo nhu cầu qua Tool Search |
| 3 (`S3,S4`) | Describe what the integration returns | Enhance MCP tool descriptions and choose community vs custom servers | Nâng chất lượng mô tả MCP tool và chọn server cộng đồng hay tự xây |
| 4 (`K4,S5`) | Read the catalog before choosing an action | Expose read-only catalogs via MCP resources before invoking tools | Cung cấp danh mục chỉ đọc qua MCP resources trước khi gọi tool |

#### `2.5` `builtin-tool-selection`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1,S1`) | Search file contents with Grep | Search file contents across the codebase with `Grep` | Tìm kiếm nội dung trong mã nguồn bằng `Grep` |
| 1 (`K2,S2`) | Match test file paths with Glob | Match file paths by pattern with `Glob` (`**/*.test.tsx`) | Tìm đường dẫn file theo mẫu bằng `Glob` (`**/*.test.tsx`) |
| 2 (`S4`) | Follow the request from its entry point | Build codebase understanding incrementally: `Grep` entry points, then `Read` imports | Đọc hiểu codebase tăng dần: dùng `Grep` tìm điểm vào rồi `Read` theo import |
| 3 (`S5`) | Trace exports through the pricing wrapper | Trace callers across wrapper modules and exported aliases with `Grep` | Truy vết nơi gọi qua các wrapper module và tên export bằng `Grep` |
| 4 (`K3,K4,S3`) | Recover from a duplicate Edit anchor | Targeted `Edit` with unique anchors vs `Read` + `Write` fallback | Chỉnh sửa đích danh bằng `Edit` và phương án dự phòng `Read` + `Write` |

---

### Domain 3 — Claude Code Configuration & Workflows (20%) — 6 lab

#### `3.1` `claude-md-hierarchy`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1`) | Choose the scope from the reader’s working directory | Understand `CLAUDE.md` hierarchy: user, project and subdirectory scopes | Hiểu phân cấp `CLAUDE.md`: phạm vi user, project và thư mục con |
| 1 (`K2,S1`) | Move the shared convention into the project | Diagnose missing team conventions by relocating rules from `~/.claude/CLAUDE.md` to project | Chẩn đoán thiếu quy ước nhóm bằng cách chuyển chỉ dẫn từ `~/.claude/CLAUDE.md` vào project |
| 2 (`K3,S2`) | Let each package import its own standard | Modularize shared instructions with `@path` imports across packages | Mô-đun hóa chỉ dẫn dùng chung bằng cú pháp `@path` import giữa các package |
| 3 (`K4,S3`) | Give each shared topic a file | Organize topic-specific rules inside `.claude/rules/` | Tổ chức quy ước theo từng chủ đề trong `.claude/rules/` |
| 4 (`S4`) | Compare what two sessions can see | Verify active memory files with `/memory` (and `/context all`) | Kiểm tra các file chỉ dẫn đang nạp bằng `/memory` (và `/context all`) |

#### `3.2` `slash-commands-skills`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1,S1`) | Share a command through Git | Scope custom commands and skills: project `.claude/commands/` vs personal `~/.claude/` | Phân phạm vi command và skill: dự án `.claude/commands/` vs cá nhân `~/.claude/` |
| 1 (`K4,S5`) | Choose what belongs in each file | Choose `CLAUDE.md` (always loaded) vs on-demand skills (`SKILL.md`) | Chọn `CLAUDE.md` (nạp sẵn) vs skill theo nhu cầu (`SKILL.md`) |
| 2 (`K2,K3,S2`) | Give the fork a package and a reporting task | Isolate verbose skill runs with `context: fork` in frontmatter | Cô lập phiên chạy skill dài bằng `context: fork` trong frontmatter |
| 3 (`K2,S3`) | Choose which tool calls to preapprove | Configure tool permissions with `allowed-tools` and `disallowed-tools` | Cấu hình quyền tool trong skill bằng `allowed-tools` và `disallowed-tools` |
| 4 (`K2,S4`) | Show the argument and handle a bare invocation | Guide invocation with `argument-hint` and handle missing parameters | Hướng dẫn tham số bằng `argument-hint` và xử lý khi gọi thiếu đối số |

#### `3.3` `path-specific-rules`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1,K2`) | Keep project-wide guidance in an unscoped rule | Baseline startup loading: unscoped `.claude/rules/*.md` vs conditional rules | Phân biệt nạp lúc khởi động (rule không gắn `paths`) với rule có điều kiện |
| 1 (`K1,S1`) | Scope infrastructure guidance to a directory | Scope directory conventions with YAML `paths` (`terraform/**/*`) | Giới hạn quy ước theo thư mục bằng YAML `paths` (`terraform/**/*`) |
| 2 (`K3,S2,S3`) | Share one test convention across packages | Match cross-directory conventions with filename globs (`**/*.test.tsx`) instead of duplicating `CLAUDE.md` | Dùng chung quy ước xuyên thư mục bằng glob (`**/*.test.tsx`) thay vì nhân bản `CLAUDE.md` |
| 3 (`K2,S2`) | Predict which access triggers a rule | Verify when file access triggers conditional rule loading | Xác định thao tác truy cập file nào sẽ kích hoạt nạp rule theo đường dẫn |

#### `3.4` `plan-mode-vs-direct`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1,K3,S1`) | Identify the open architectural decision | Use Plan Mode for complex multi-file changes with architectural choices | Dùng Plan Mode cho thay đổi đa file có nhiều hướng kiến trúc |
| 1 (`K2,S2`) | Go straight to the date check | Use direct execution for well-scoped, single-file fixes | Dùng thực thi trực tiếp cho lỗi đơn file đã rõ phạm vi |
| 2 (`K4,S3`) | Give Explore a bounded search | Isolate codebase discovery with the read-only `Explore` subagent | Cô lập bước khảo sát mã nguồn bằng subagent `Explore` chỉ đọc |
| 3 (`K3,S4`) | Approve the scope, then implement | Combine Plan Mode approval with direct implementation | Kết hợp duyệt kế hoạch trong Plan Mode rồi chuyển sang thực thi trực tiếp |

#### `3.5` `iterative-refinement`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1,S1`) | Show the transformation on three records | Clarify ambiguous requirements with 2–3 input/output examples | Làm rõ yêu cầu mơ hồ bằng 2–3 cặp ví dụ đầu vào/đầu ra |
| 1 (`K2,S2`) | Write the acceptance tests before revising the migration | Drive iteration with test-first specifications and measurable criteria | Dẫn dắt vòng lặp bằng test viết trước và tiêu chí đo được |
| 2 (`K2,S4`) | Turn a failing case into the next message | Feed failing inputs (`expected` vs `actual`) back for targeted fixes | Phản hồi ca lỗi cụ thể (`expected` vs `actual`) để sửa đúng điểm sai |
| 3 (`K3,S3`) | Interview the owner before designing the cache | Use the interview pattern to surface edge cases in unfamiliar domains | Dùng mẫu phỏng vấn (interview pattern) để làm rõ ca biên ở miền chưa quen |
| 4 (`K4,S5`) | Group feedback by the data that flows between fixes | Batch interacting issues together vs iterate sequentially on independent fixes | Gộp các lỗi tương tác trong một lượt phản hồi vs sửa tuần tự các lỗi độc lập |

#### `3.6` `cicd-integration`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1,S1`) | Run the review without a terminal | Run non-interactive CI/CD jobs with `claude -p` (`--print`) | Chạy Claude Code không tương tác trong CI/CD bằng `claude -p` (`--print`) |
| 1 (`K2,S2`) | Specify each finding and check its location | Enforce machine-readable findings with `--output-format json` and `--json-schema` | Ép đầu ra đọc bằng máy qua `--output-format json` và `--json-schema` |
| 2 (`K3,S4,S5`) | Give the test writer the suite and its conventions | Provide project standards in `CLAUDE.md` and existing tests to guide CI test generation | Cung cấp chuẩn dự án qua `CLAUDE.md` và bộ test hiện có để sinh test hữu ích |
| 3 (`K4`) | Start the reviewer in a fresh session | Isolate review sessions from generator context to avoid self-review bias | Tách phiên review độc lập khỏi ngữ cảnh sinh code để tránh thiên kiến tự xác nhận |
| 4 (`S3`) | Update the findings after the next commit | Track prior findings across commits to report only new or unresolved issues | Đối soát finding qua từng commit để chỉ báo lỗi mới hoặc chưa được sửa |

---

### Domain 4 — Prompt Engineering & Structured Output (20%) — 6 lab

#### `4.1` `explicit-criteria-precision`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1`) | Give two reviewers the same diff | Replace vague instructions with explicit criteria to improve precision | Thay chỉ dẫn mơ hồ bằng tiêu chí tường minh để tăng độ chính xác |
| 1 (`K2,S1,S3`) | Specify reportable issues and severity | Define reportable categories, severity levels and concrete code examples | Định nghĩa loại lỗi cần báo, thang mức độ nghiêm trọng và ví dụ code cụ thể |
| 2 (`K3`) | Measure noise by category | Track false-positive rates per category to protect developer trust | Đo tỷ lệ báo động giả theo từng nhóm để giữ độ tin cậy của hệ thống |
| 3 (`S2`) | Pause and retest the noisy category | Pause noisy categories and re-enable only after validating refined prompts | Tạm dừng nhóm báo động giả cao và chỉ mở lại sau khi kiểm chứng prompt mới |

#### `4.2` `few-shot-consistency`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1,S2`) | Show a finding that can be acted on | Stabilize output format and actionability with `<examples>` few-shot prompts | Cố định định dạng và tính hành động của đầu ra bằng few-shot trong `<examples>` |
| 1 (`K2,S1,S3`) | Demonstrate why a boundary matters | Build 2–4 targeted examples with reasoning for why one choice beats another | Xây 2–4 ví dụ có lập luận giải thích vì sao chọn phương án này thay vì phương án khác |
| 2 (`K4,S4`) | Keep fields stable when the layout moves | Handle varied document structures and ambiguous edge cases via few-shot examples | Xử lý tài liệu nhiều bố cục và dữ liệu mơ hồ bằng ví dụ few-shot |
| 3 (`K3,S5`) | Check transfer on an unseen input | Verify pattern generalization on held-out inputs with unseen layouts | Kiểm chứng khả năng tổng quát hóa trên đầu vào mới chưa từng thấy |

#### `4.3` `prompt-structured-output`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1,S1`) | Define the record at the tool boundary | Enforce schema compliance with tool definitions and `strict: true` JSON Schema | Ép tuân thủ schema bằng định nghĩa tool và JSON Schema (`strict: true`) |
| 1 (`K2,S2,S3`) | Choose which tool can be requested | Control extraction flow with `tool_choice` (`auto`, `any`, forced `tool`) | Điều khiển luồng trích xuất bằng `tool_choice` (`auto`, `any`, ép `tool`) |
| 2 (`K4,S4,S5`) | Represent absence and unfamiliar categories | Prevent hallucination with nullable fields and `unclear` / `other` + detail enums | Chống bịa dữ liệu bằng trường nullable và enum `unclear` / `other` kèm trường chi tiết |
| 3 (`S6`) | Normalize only when the source identifies the format | Apply context-dependent normalization rules for dates, currency and units | Áp dụng quy tắc chuẩn hóa theo ngữ cảnh cho ngày tháng, tiền tệ và đơn vị |
| 4 (`K3`) | Verify business meaning after extraction | Catch semantic errors (e.g., line-item sum mismatch) that pass JSON Schema | Bắt lỗi ngữ nghĩa (như tổng dòng không khớp) dù dữ liệu đã qua JSON Schema |

#### `4.4` `validation-retry-feedback`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K4,S2`) | Identify the failed check | Classify validation failures before deciding whether to retry | Phân loại lỗi kiểm tra trước khi quyết định có nên retry hay không |
| 1 (`K1,S1`) | Return actionable evidence on a bounded retry | Run bounded retry-with-error-feedback loops (`is_error: true` + specific violations) | Chạy vòng retry có giới hạn kèm lỗi cụ thể (`is_error: true` và chi tiết vi phạm) |
| 2 (`K2,S2`) | Stop when the required evidence is missing | Know retry limits: stop immediately when required information is absent from source | Hiểu giới hạn của retry: dừng ngay khi dữ liệu không tồn tại trong nguồn |
| 3 (`K4,S2,S4`) | Preserve a contradiction on the page | Preserve source contradictions with `calculated_total`, `stated_total` and `conflict_detected` | Ghi nhận mâu thuẫn ngay trong nguồn bằng `calculated_total`, `stated_total` và `conflict_detected` |
| 4 (`K3,S3`) | Group dismissed findings by the triggering pattern | Track feedback effectiveness by grouping dismissals via `detected_pattern` | Theo dõi hiệu quả phản hồi bằng cách nhóm finding bị bác theo `detected_pattern` |

#### `4.5` `batch-processing-strategy`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1,K2,S1`) | Route work by who is waiting | Choose synchronous Messages API vs Message Batches API (50% cost savings, ≤ 24h) | Chọn Messages API đồng bộ vs Message Batches API (giảm 50% chi phí, tối đa 24 giờ) |
| 1 (`K1,S2`) | Budget from document arrival | Calculate batch submission frequency against end-to-end SLA windows | Tính tần suất gửi batch theo tổng cửa sổ SLA từ lúc tài liệu đến |
| 2 (`K3`) | Separate dependent client-tool turns | Account for batch limitation: no multi-turn tool calling inside a single request | Nắm giới hạn batch: không hỗ trợ multi-turn tool calling trong một request |
| 3 (`K4,S3`) | Reconcile results by custom_id | Correlate out-of-order results by `custom_id` and selectively resubmit failures | Đối soát kết quả lệch thứ tự theo `custom_id` và chỉ gửi lại các mục lỗi |
| 4 (`S4`) | Test the prompt on labeled samples | Refine prompts on a labeled pilot sample before scaling to large batches | Tinh chỉnh prompt trên mẫu thử có nhãn trước khi chạy batch quy mô lớn |

#### `4.6` `multi-instance-review`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1,K2,S1`) | Give the reviewer its own context | Eliminate self-review bias with an independent fresh-context reviewer instance | Khử thiên kiến tự kiểm tra bằng một phiên review độc lập có ngữ cảnh mới |
| 1 (`K3,S2`) | Check one file at a time | Run focused per-file local review passes to preserve attention depth | Chạy lượt review cục bộ theo từng file để giữ độ tập trung |
| 2 (`K3,S2`) | Test the producer and consumer together | Follow up with a cross-file integration pass for shared contracts | Tiếp nối bằng lượt review tích hợp xuyên file để kiểm hợp đồng giữa các module |
| 3 (`S3`) | Route confidence against evidence | Route findings by evidence rather than trusting self-reported confidence alone | Định tuyến finding theo bằng chứng thay vì chỉ tin độ tự tin tự báo cáo |

---

### Domain 5 — Context Management & Reliability (15%) — 6 lab

#### `5.1` `case-facts-context`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K3,S3`) | Project the lookup at the tool boundary | Trim verbose tool outputs (40+ fields → 5 relevant fields) to prevent context bloat | Cắt gọn đầu ra tool dài (40+ trường → 5 trường liên quan) để tránh phình ngữ cảnh |
| 1 (`K1,S1,S2`) | Attach the promise to the right issue | Extract a persistent "case facts" block to prevent progressive summarization loss | Tách khối "case facts" cố định để không mất số liệu và cam kết khi tóm tắt lũy tiến |
| 2 (`K4,S1`) | Build the next request deliberately | Re-inject case facts alongside summaries across multi-turn Messages requests | Nạp lại case facts cùng bản tóm tắt qua các lượt request Messages |
| 3 (`K2,S4`) | Lead the evidence packet with the key finding | Mitigate the "lost in the middle" effect with key findings first and clear headers | Giảm thiểu hiệu ứng "lost in the middle" bằng cách đặt phát hiện chính lên đầu và chia tiêu đề rõ |
| 4 (`S5,S6`) | Require traceable worker output | Enforce structured subagent output contracts with dates, citations and relevance | Chuẩn hóa hợp đồng đầu ra subagent gồm ngày tháng, trích dẫn nguồn và mức liên quan |

#### `5.2` `escalation-ambiguity`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1,S1`) | State the decision boundary in the system prompt | Define explicit escalation triggers and few-shot boundaries in the system prompt | Quy định rõ điều kiện chuyển cấp và ví dụ biên trong system prompt |
| 1 (`K2,K3,S3`) | Honor the customer’s stated preference | Escalate on explicit human requests—not sentiment or self-reported confidence | Chuyển cấp theo yêu cầu gặp người thật—không dựa vào cảm xúc hay độ tự tin tự báo |
| 2 (`K1,S4`) | Recognize a policy gap or a blocked remedy | Escalate policy gaps, exceptions and stalled resolution loops | Chuyển cấp khi gặp khoảng trống chính sách, ngoại lệ hoặc bế tắc xử lý |
| 3 (`K4,S5`) | Resolve multiple matches before taking action | Clarify ambiguous customer identities before taking irreversible actions | Hỏi thêm thông tin định danh khi nhiều hồ sơ cùng khớp trước khi thao tác |

#### `5.3` `error-propagation-recovery`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K2,S2`) | Record whether the query completed | Distinguish access failures from valid empty results (and API `stop_reason`) | Phân biệt lỗi truy cập với kết quả rỗng hợp lệ (và `stop_reason` của API) |
| 1 (`K1,K3,S1`) | Keep the evidence for a recovery decision | Propagate structured error context (failure type, queries, partials, alternatives) to coordinator | Truyền ngữ cảnh lỗi có cấu trúc (loại lỗi, truy vấn, kết quả một phần, hướng thay thế) về coordinator |
| 2 (`S3`) | Recover at the worker first | Apply bounded local retry in subagents before escalating unrecoverable failures | Thử phục hồi cục bộ có giới hạn tại subagent trước khi đẩy lỗi lên coordinator |
| 3 (`K4,S4`) | Annotate coverage in the synthesis | Annotate coverage gaps in synthesis instead of silently suppressing or aborting | Ghi chú phần thiếu dữ liệu trong bản tổng hợp thay vì che lỗi hoặc hủy toàn bộ |

#### `5.4` `codebase-exploration-context`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1,K3,S1`) | Delegate two bounded searches | Offload verbose codebase searches to read-only `Explore` subagents | Giao bước tìm kiếm dung lượng lớn cho subagent `Explore` chỉ đọc |
| 1 (`K2,S2`) | Write a scratchpad the next phase can read | Persist key file paths and symbol conclusions to scratchpad files across phases | Lưu đường dẫn file và kết luận trọng tâm vào file scratchpad giữa các giai đoạn |
| 2 (`S3`) | Inject the conclusion into phase two | Pass structured phase summaries into follow-up subagent prompts | Truyền bản tóm tắt có cấu trúc của giai đoạn trước vào prompt subagent kế tiếp |
| 3 (`K4,S4`) | Restore completed tasks from a manifest | Recover multi-phase workflows from crashes using state manifests and artifacts | Khôi phục quy trình đa giai đoạn sau sự cố bằng manifest trạng thái và artifact |
| 4 (`S5`) | Compact a live exploration session | Compress long exploration sessions with `/compact` and focus instructions | Nén phiên khảo sát dài bằng lệnh `/compact` kèm chỉ dẫn trọng tâm |

#### `5.5` `confidence-calibration-review`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K1,K4,S2`) | Break down the 97 correct fields | Measure stratified accuracy by document type and field (beyond 97% aggregate) | Đo độ chính xác phân tầng theo loại tài liệu và trường (vượt bẫy 97% tổng thể) |
| 1 (`K3,K4,S2,S3`) | Fit the score gate and check a separate set | Calibrate confidence thresholds on labeled validation sets and verify on holdout | Hiệu chuẩn ngưỡng confidence trên tập validation có nhãn và kiểm trên tập holdout |
| 2 (`K2,S1`) | Audit the approved population | Audit auto-approved outputs via stratified random sampling to catch novel errors | Kiểm tra mẫu nhóm tự duyệt bằng lấy mẫu ngẫu nhiên phân tầng để bắt lỗi mới |
| 3 (`S4`) | Queue human review and reserve audit slots | Route ambiguous and low-confidence fields to human review while keeping audit capacity | Định tuyến ca mơ hồ và confidence thấp sang người kiểm, đồng thời giữ suất audit |

#### `5.6` `provenance-multi-source-synthesis`
| Bước (IDs) | EN hiện tại | EN đề xuất | VI đề xuất |
| :---: | :--- | :--- | :--- |
| 0 (`K2,S1,S4`) | Capture the excerpt at extraction time | Preserve claim-source provenance (`citations`, URL, excerpt, date) at extraction | Bảo toàn nguồn gốc ngay lúc trích xuất (`citations`, URL, trích đoạn, ngày công bố) |
| 1 (`K1,K2,S1`) | Merge the claim and its evidence together | Maintain structured claim-source mappings across synthesis steps | Duy trì bảng ánh xạ nhận định–nguồn có cấu trúc qua các bước tổng hợp |
| 2 (`K3,K4,S2,S3,S4`) | Resolve the comparison period first | Annotate conflicting values with attribution and reconcile temporal differences | Ghi chú số liệu mâu thuẫn kèm nguồn gốc và phân biệt chênh lệch theo kỳ đo |
| 3 (`S2,S5`) | Choose a report format that keeps attribution | Render financial, news and technical findings in appropriate formats with full provenance | Trình bày số liệu tài chính, tin tức và kỹ thuật theo định dạng phù hợp mà không rơi nguồn |

---

## 4. Kế Hoạch Thực Thi Bằng Subagent & Kiểm Chứng

### Phân công song song (sở hữu file rời nhau)
| Vai trò | Phạm vi file | Số bước đổi |
| :--- | :--- | :---: |
| **Subagent 1 (D1 + D2)** | `1.1, 1.3, 1.4, 1.5, 1.7` (polish nhẹ) + `2.1, 2.2, 2.4, 2.5` *(giữ nguyên `1.2, 1.6, 2.3`)* | 12 polish/sửa + 18 sửa |
| **Subagent 2 (D3)** | `3.1–3.6` (6 file) | 28 sửa |
| **Subagent 3 (D4)** | `4.1–4.6` (6 file) | 27 sửa |
| **Subagent 4 (D5)** | `5.1–5.6` (6 file) | 26 sửa |
| **Điều phối viên** | Snapshot baseline → kiểm diff JSON → `sync_manifest.py` → `--strict` + `unittest` | Kiểm định toàn bộ 30 lab |

### Checklist nghiệm thu
- [x] Lưu snapshot baseline 30 file `data/ccarf/labs/*.json`, `data/manifest.json` và `data/ccarf/questions.json`.
- [x] Các subagent thực hiện **Mức 1**: chỉ sửa `mechanism.en[*].h` và `mechanism.vi[*].h` trên 27 file (`1.2`, `1.6`, `2.3` giữ nguyên; tổng `112/140` bước được chuẩn hóa/polish).
- [x] Chạy script đối chiếu cấu trúc JSON trước/sau:
  - `30/30` lab khớp bảng tiêu đề con; số bước EN = VI (`140` bước).
  - **0** dấu `**` ngoài backtick, **0** khoảng trắng thừa hay backtick đôi trong mọi `mechanism.*.h`.
  - Toàn bộ `p`, `code`, `syntax`, `coverage`, `refs`, `title`, `demo`, `diagram`, `questionIds`, `questions.json` và `manifest.json` giữ nguyên 100%.
- [x] Chạy `/opt/homebrew/bin/python3 -B scripts/validate_content.py ccarf --strict` → `VALIDATED OK: 30 labs checked, 0 errors`.
- [x] Chạy `/opt/homebrew/bin/python3 -B -m unittest discover -s tests` → `Ran 41 tests in 1.150s` (`OK`).
- [ ] Kiểm tra trực quan trên `learn.html` (EN & VI) ít nhất 1 bài đại diện mỗi domain (chưa chạy live Chrome do chưa bật `chrome://inspect/#remote-debugging`).

---

*Made by Anh Tu - Share to be share*

