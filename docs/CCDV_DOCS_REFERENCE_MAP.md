# Bản Đồ Tham Chiếu Tài Liệu Chính Xác Cho CCDV-F v1.1 (`CCDV_DOCS_REFERENCE_MAP`)

> **Nguyên tắc thiết kế:** **100% nguồn Anthropic local.** Mọi tham chiếu trong **29 bài học CCDV-F** (24 skill chính của **Exam Guide v1.1 · effective December 7, 2026** + 5 bài bổ trợ bảo toàn từ v1.0) đều trỏ trực tiếp tới file markdown đã crawl trong kho `sources/documentations` (`platform.claude.com/` & `code.claude.com/`) kèm số dòng `#Lx-Ly` đã kiểm chứng nằm trong biên file. **Không sử dụng URL ngoài Anthropic.**

---

## 1. Phạm vi kho tài liệu & Phân loại độ phủ

- **Kho nguồn:** `/Users/anhtus/Documents/Development/Documentary/vuanhtu1993.github.io/sources/documentations/`
  - `platform.claude.com/docs/en/`: Messages API, Tool Use, Prompting, Batch, Caching, Evals, Managed Agents, Security/Admin API Keys, Files API, Citations.
  - `code.claude.com/docs/en/`: Claude Code CLI/Desktop/IDE/Web/Mobile, `agent-sdk/`, `plugins/`, Skills, Hooks, Permissions, Sandboxing, MCP.
- **Lưu ý `source_url`:** 100% file được ánh xạ dưới đây đều có trường `source_url:` trong frontmatter (`https://...`) để khớp trực tiếp với trường `refs[].u` trong từng lab JSON.

### Phân loại độ phủ tài liệu để chống Hallucination
- **`[Docs 100%]`:** Cơ chế API, CLI flag, JSON schema, SDK method, error class, hook exit code, caching breakpoint nằm nguyên văn tại dòng được trỏ.
- **`[Docs Nền + Pattern Đề]`:** Tài liệu gốc cung cấp cơ chế kỹ thuật nền, còn tiêu chí ra quyết định theo tình huống (kiến trúc, trade-off nghiệp vụ, phân tích trace đề thi) bám theo `guideQuote` của bài học.
- **`[Kiến thức nền SWE — không gán nguồn ngoài]`:** Áp dụng cho các bài bổ trợ v1.0 về nền tảng kỹ thuật phần mềm thuần túy (requirements, SDLC, REST/JSON/Git) — không gán URL bên ngoài Anthropic.

---

## 2. Ánh Xạ Chính Xác 29 Bài Học CCDV-F (D1 → D8)

### Domain 1: Agents and Workflows (17%)

| Task | Slug | Độ phủ | Nguồn chuẩn xác nhất (File & Dòng) | Điểm neo kỹ thuật đã kiểm chứng |
| :--- | :--- | :---: | :--- | :--- |
| **1.1** | `workflow-vs-agent` | `[Docs Nền + Pattern Đề]` | • [managed-agents/overview.md](docs/platform.claude.com/docs/en/managed-agents/overview.md#L26-L79)<br>• [choosing-an-environment.md](docs/platform.claude.com/docs/en/managed-agents/choosing-an-environment.md#L16-L57)<br>• [multiagent-orchestration.md](docs/platform.claude.com/docs/en/managed-agents/multiagent-orchestration.md#L13-L120)<br>• [self-hosted.md](docs/platform.claude.com/docs/en/managed-agents/self-hosted.md#L26-L63) | Phân biệt workflow vs agent, mô hình orchestrator/subagent, chọn môi trường chạy: self-hosted harness vs Managed Agents sandboxed runtime (Anthropic-hosted / self-hosted sandbox). |
| **1.2** | `agent-construction-methods` | `[Docs 100%]` | • [agent-sdk/overview.md](docs/code.claude.com/docs/en/agent-sdk/overview.md#L13-L40)<br>• [agent-sdk/agent-loop.md](docs/code.claude.com/docs/en/agent-sdk/agent-loop.md#L9-L105)<br>• [agent-sdk/hooks.md](docs/code.claude.com/docs/en/agent-sdk/hooks.md#L15-L148)<br>• [hooks.md](docs/code.claude.com/docs/en/hooks.md#L9-L92) | Xây dựng Agent SDK definition, vòng lặp/harness tùy chỉnh, và cấu hình hook (`PreToolUse`/`PostToolUse`) để cưỡng chế hành động tất định thay vì để model tự quyết. |
| **1.3** | `agent-patterns-frameworks` | `[Docs Nền + Pattern Đề]` | • [how-tool-use-works.md](docs/platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works.md#L39-L94)<br>• [agent-sdk/subagents.md](docs/code.claude.com/docs/en/agent-sdk/subagents.md#L19-L105)<br>• [sub-agents.md](docs/code.claude.com/docs/en/sub-agents.md#L88-L165)<br>• [workflows.md](docs/code.claude.com/docs/en/workflows.md#L9-L65) | Chẩn đoán trace agent lỗi: điều kiện dừng vòng lặp `tool_use`, cô lập context bằng subagent, bộ nhớ ngoài và quản lý context window. |

---

### Domain 2: Applications and Integration (20%)

| Task | Slug | Độ phủ | Nguồn chuẩn xác nhất (File & Dòng) | Điểm neo kỹ thuật đã kiểm chứng |
| :--- | :--- | :---: | :--- | :--- |
| **2.1** | `messages-api-tool-use` | `[Docs 100%]` | • [working-with-messages.md](docs/platform.claude.com/docs/en/build-with-claude/working-with-messages.md#L18-L90)<br>• [streaming.md](docs/platform.claude.com/docs/en/build-with-claude/streaming.md#L11-L75)<br>• [vision.md](docs/platform.claude.com/docs/en/build-with-claude/vision.md#L13-L111)<br>• [thinking.md](docs/platform.claude.com/docs/en/build-with-claude/thinking.md#L15-L140)<br>• [handling-stop-reasons.md](docs/platform.claude.com/docs/en/build-with-claude/handling-stop-reasons.md#L13-L130) | Đầy đủ cơ chế Messages API: message structure, tool use, streaming, vision, thinking, prompt caching, structured output, stop reasons, và chọn realtime vs batch processing. |
| **2.2** | `claude-application-design` | `[Docs Nền + Pattern Đề]` | • [overview.md](docs/code.claude.com/docs/en/overview.md#L71-L90)<br>• [platforms.md](docs/code.claude.com/docs/en/platforms.md#L13-L55)<br>• [features-overview.md](docs/code.claude.com/docs/en/features-overview.md#L15-L181)<br>• [agent-sdk/hosting.md](docs/code.claude.com/docs/en/agent-sdk/hosting.md#L9-L88) | Đánh giá cách Claude diễn giải chỉ dẫn qua các surface (Claude Code, Desktop, web, API, SDK), ranh giới ứng dụng (content boundary), schema và quản lý session. |
| **2.3** | `configuration-management` | `[Docs 100%]` | • [memory.md](docs/code.claude.com/docs/en/memory.md#L34-L190)<br>• [settings.md](docs/code.claude.com/docs/en/settings.md#L11-L259)<br>• [model-ids-and-versions.md](docs/platform.claude.com/docs/en/about-claude/models/model-ids-and-versions.md#L11-L70)<br>• [plugins/dependencies.md](docs/code.claude.com/docs/en/plugins/dependencies.md#L11-L139)<br>• [github-actions.md](docs/code.claude.com/docs/en/github-actions.md#L14-L159) | Cấu hình `CLAUDE.md`, `settings.json` và độ ưu tiên (precedence), ghim phiên bản model (`model-ids-and-versions`), prompt versioning, phụ thuộc plugin và tích hợp CI. |
| **2.4** | `integration-resilience` *(MỚI)* | `[Docs 100%]` | • [api/errors.md](docs/platform.claude.com/docs/en/api/errors.md#L11-L146)<br>• [api/handle-errors.md](docs/platform.claude.com/docs/en/api/handle-errors.md#L11-L42)<br>• [api/rate-limits.md](docs/platform.claude.com/docs/en/api/rate-limits.md#L16-L100)<br>• [streaming.md](docs/platform.claude.com/docs/en/build-with-claude/streaming.md#L76-L153)<br>• [files.md](docs/platform.claude.com/docs/en/build-with-claude/files.md#L11-L245) | Phân biệt lớp lỗi Anthropic (400 invalid request, 429 rate limit, 529 overloaded, timeout), xử lý terminal streaming events (`message_stop`/`message_delta`), retry/fallback, và Files API ingestion đa định dạng. |
| **2.5** | `requirements-functional-infra` *(Bổ trợ v1.0)* | `[Kiến thức nền SWE — không gán nguồn ngoài]` | *(Không gán URL bên ngoài Anthropic)* | Bài bổ trợ bảo toàn từ v1.0 (`2.1` Understanding Requirements): yêu cầu chức năng & hạ tầng từ bài toán nghiệp vụ. |
| **2.6** | `systems-life-cycle` *(Bổ trợ v1.0)* | `[Kiến thức nền SWE — không gán nguồn ngoài]` | *(Không gán URL bên ngoài Anthropic)* | Bài bổ trợ bảo toàn từ v1.0 (`2.2` Systems Life Cycle): các giai đoạn phát triển, triển khai, vận hành và bảo trì hệ thống IT. |
| **2.7** | `software-engineering-foundations` *(Bổ trợ v1.0)* | `[Kiến thức nền SWE — không gán nguồn ngoài]` | *(Không gán URL bên ngoài Anthropic)* | Bài bổ trợ bảo toàn từ v1.0 (`2.4` Software Engineering Foundations): REST API, JSON, async, version control, code review & refactoring. |

---

### Domain 3: Claude Code (8%)

| Task | Slug | Độ phủ | Nguồn chuẩn xác nhất (File & Dòng) | Điểm neo kỹ thuật đã kiểm chứng |
| :--- | :--- | :---: | :--- | :--- |
| **3.1** | `claude-code-operation` | `[Docs 100%]` | • [sessions.md](docs/code.claude.com/docs/en/sessions.md#L9-L196)<br>• [permission-modes.md](docs/code.claude.com/docs/en/permission-modes.md#L9-L192)<br>• [headless.md](docs/code.claude.com/docs/en/headless.md#L11-L120)<br>• [desktop.md](docs/code.claude.com/docs/en/desktop.md#L23-L100)<br>• [vs-code.md](docs/code.claude.com/docs/en/vs-code.md#L17-L100)<br>• [claude-code-on-the-web.md](docs/code.claude.com/docs/en/claude-code-on-the-web.md#L17-L100)<br>• [mobile.md](docs/code.claude.com/docs/en/mobile.md#L13-L64) | Vận hành Claude Code qua đủ 5 surface (CLI, Desktop, IDE, Web, Mobile), quản lý session, `CLAUDE.md` hierarchy, `settings.json`, permission modes, headless/streaming modes và lệnh tích hợp sẵn. |
| **3.2** | `claude-code-customization` *(MỚI)* | `[Docs 100%]` | • [skills.md](docs/code.claude.com/docs/en/skills.md#L69-L228)<br>• [plugins.md](docs/code.claude.com/docs/en/plugins.md#L15-L88)<br>• [plugins/create.md](docs/code.claude.com/docs/en/plugins/create.md#L14-L122)<br>• [plugins/components.md](docs/code.claude.com/docs/en/plugins/components.md#L9-L120)<br>• [plugins/manifest-reference.md](docs/code.claude.com/docs/en/plugins/manifest-reference.md#L17-L123) | Chọn đúng cơ chế mở rộng cho workflow lặp lại của team: Skill (`SKILL.md`), Plugin, Rules file (`.claude/rules/`), Hook, Subagent, Slash command; đóng gói và phân phối plugin. |

---

### Domain 4: Eval, Testing, and Debugging (10%)

| Task | Slug | Độ phủ | Nguồn chuẩn xác nhất (File & Dòng) | Điểm neo kỹ thuật đã kiểm chứng |
| :--- | :--- | :---: | :--- | :--- |
| **4.1** | `evaluation-design` *(MỚI)* | `[Docs 100%]` | • [develop-tests.md](docs/platform.claude.com/docs/en/test-and-evaluate/develop-tests.md#L11-L76)<br>• [plugin-evals.md](docs/code.claude.com/docs/en/plugin-evals.md#L24-L153)<br>• [optimizing-for-cost-and-intelligence.md](docs/platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence.md#L477-L545) | Thiết kế bộ đánh giá (evals) theo mục tiêu chất lượng: LLM-as-judge hiệu chuẩn theo dữ liệu gán nhãn người (human-labeled data), golden sets, regression tests, behavioral checks và chọn metric hợp lý. |
| **4.2** | `debugging-error-handling` | `[Docs 100%]` | • [troubleshooting-tool-use.md](docs/platform.claude.com/docs/en/agents-and-tools/tool-use/troubleshooting-tool-use.md#L11-L86)<br>• [refusals-and-fallback.md](docs/platform.claude.com/docs/en/build-with-claude/refusals-and-fallback.md#L24-L90)<br>• [handle-streaming-refusals.md](docs/platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/handle-streaming-refusals.md#L11-L45)<br>• [troubleshooting.md](docs/code.claude.com/docs/en/troubleshooting.md#L29-L100) | Phân tích trace xác định failure mode (hallucination, refusal, under-acting, context loss, format drift, inconsistent output), cô lập lỗi nằm ở tầng tích hợp hay output model, và sửa tận gốc. |

---

### Domain 5: Model Selection and Optimization (12%)

| Task | Slug | Độ phủ | Nguồn chuẩn xác nhất (File & Dòng) | Điểm neo kỹ thuật đã kiểm chứng |
| :--- | :--- | :---: | :--- | :--- |
| **5.1** | `next-token-generation-basics` | `[Docs 100%]` | • [context-windows.md](docs/platform.claude.com/docs/en/build-with-claude/context-windows.md#L11-L120)<br>• [effort.md](docs/platform.claude.com/docs/en/build-with-claude/effort.md#L11-L90)<br>• [token-counting.md](docs/platform.claude.com/docs/en/build-with-claude/token-counting.md#L17-L70)<br>• [fast-mode.md](docs/platform.claude.com/docs/en/build-with-claude/fast-mode.md#L11-L57) | Token, context window, sampling & tính phi tất định (non-determinism), adaptive thinking và effort levels để dự đoán và kiểm soát hành vi model. |
| **5.2** | `model-tier-tradeoffs` | `[Docs 100%]` | • [choosing-a-model.md](docs/platform.claude.com/docs/en/about-claude/models/choosing-a-model.md#L9-L92)<br>• [optimizing-for-cost-and-intelligence.md](docs/platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence.md#L257-L415)<br>• [migration-guide.md](docs/platform.claude.com/docs/en/about-claude/models/migration-guide.md#L1-L21) | Cân nhắc trade-off giữa các tier model (chất lượng, độ trễ, chi phí) theo ràng buộc thực tế và lập kế hoạch thay đổi hành vi qua các bản phát hành bằng regression evals. |
| **5.3** | `prompt-caching-and-token-budget` | `[Docs 100%]` | • [prompt-caching.md](docs/platform.claude.com/docs/en/build-with-claude/prompt-caching.md#L22-L90), [#L844-L980](docs/platform.claude.com/docs/en/build-with-claude/prompt-caching.md#L844-L980)<br>• [cache-diagnostics.md](docs/platform.claude.com/docs/en/build-with-claude/cache-diagnostics.md#L13-L107)<br>• [task-budgets.md](docs/platform.claude.com/docs/en/build-with-claude/task-budgets.md#L11-L98)<br>• [pricing.md](docs/platform.claude.com/docs/en/about-claude/pricing.md#L13-L80) | Chẩn đoán chi phí chủ đạo, chọn tối ưu: prompt caching (single, layered, rolling breakpoints & checkpoint placement), batch processing, task/token budgets và định lượng tác động. |
| **5.4** | `realtime-vs-batch-mechanics` *(Bổ trợ v1.0)* | `[Docs 100%]` | • [batch-processing.md](docs/platform.claude.com/docs/en/build-with-claude/batch-processing.md#L18-L78)<br>• [streaming.md](docs/platform.claude.com/docs/en/build-with-claude/streaming.md#L11-L45) | Bài bổ trợ bảo toàn từ v1.0 (`5.2` Technical Fundamentals): so sánh realtime Messages API vs Message Batches API (bất đồng bộ 24h, giảm 50% chi phí). |

---

### Domain 6: Prompt and Context Engineering (15%)

| Task | Slug | Độ phủ | Nguồn chuẩn xác nhất (File & Dòng) | Điểm neo kỹ thuật đã kiểm chứng |
| :--- | :--- | :---: | :--- | :--- |
| **6.1** | `context-window-management` | `[Docs 100%]` | • [compaction.md](docs/platform.claude.com/docs/en/build-with-claude/compaction.md#L1-L47)<br>• [context-editing.md](docs/platform.claude.com/docs/en/build-with-claude/context-editing.md#L9-L102)<br>• [context-window.md](docs/code.claude.com/docs/en/context-window.md#L49-L126) | Xử lý context bloat/drift ở phiên chạy dài: compaction, tool-output pruning (clearing), cô lập bằng subagent và tiêu chí bắt đầu session mới. |
| **6.2** | `prompt-structure-and-constraints` | `[Docs 100%]` | • [claude-prompting-best-practices.md](docs/platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md#L31-L143)<br>• [increase-consistency.md](docs/platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/increase-consistency.md#L1-L36) | Chỉnh sửa prompt để đóng khoảng cách giữa kết quả kỳ vọng và thực tế (phát hiện từ regression evals): clarity, system vs user placement, zero/single/multi-shot examples, output constraints và input sanitization. |
| **6.3** | `structured-output-and-validation` | `[Docs 100%]` | • [structured-outputs.md](docs/platform.claude.com/docs/en/build-with-claude/structured-outputs.md#L16-L150)<br>• [strict-tool-use.md](docs/platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use.md#L18-L63) | Structured outputs với strict schema validation, response validation và defensive parsing cho fallback văn bản tự do để bảo vệ code hạ lưu. |
| **6.4** | `grounding-and-source-citation` *(MỚI)* | `[Docs 100%]` | • [citations.md](docs/platform.claude.com/docs/en/build-with-claude/citations.md#L17-L130)<br>• [search-results.md](docs/platform.claude.com/docs/en/build-with-claude/search-results.md#L11-L91)<br>• [reduce-hallucinations.md](docs/platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations.md#L1-L29) | Neo câu trả lời vào tài liệu cung cấp, trích dẫn nguồn (`citations`), trả về `'not found'` khi không có thông tin; quyết định full-context vs retrieval dựa trên kích thước corpus, chi phí và độ tươi dữ liệu. |

---

### Domain 7: Security and Safety (8%)

| Task | Slug | Độ phủ | Nguồn chuẩn xác nhất (File & Dòng) | Điểm neo kỹ thuật đã kiểm chứng |
| :--- | :--- | :---: | :--- | :--- |
| **7.1** | `untrusted-input-defense` | `[Docs 100%]` | • [mitigate-jailbreaks.md](docs/platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks.md#L16-L62)<br>• [reduce-prompt-leak.md](docs/platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-prompt-leak.md#L1-L27)<br>• [security.md](docs/code.claude.com/docs/en/security.md#L41-L99) | Đánh giá rủi ro prompt injection / jailbreak với đầu vào không đáng tin, chọn lớp giảm thiểu đa tầng ngăn rò rỉ dữ liệu và hành động ngoài ý muốn. |
| **7.2** | `guardrail-layering` | `[Docs 100%]` | • [permissions.md](docs/code.claude.com/docs/en/permissions.md#L9-L120)<br>• [sandboxing.md](docs/code.claude.com/docs/en/sandboxing.md#L9-L100)<br>• [agent-sdk/permissions.md](docs/code.claude.com/docs/en/agent-sdk/permissions.md#L9-L64)<br>• [hooks.md](docs/code.claude.com/docs/en/hooks.md#L966-L1030) | Áp dụng guardrail đa tầng, least privilege và hooks cưỡng chế tất định để hành động phá hủy không thể chạy ngay cả khi có chỉ dẫn đối nghịch (adversarial). |
| **7.3** | `secrets-and-key-management` | `[Docs 100%]` | • [get-api-key.md](docs/platform.claude.com/docs/en/get-api-key.md#L11-L50)<br>• [admin-api-keys.md](docs/platform.claude.com/docs/en/manage-claude/admin-api-keys.md#L11-L107)<br>• [workspaces.md](docs/platform.claude.com/docs/en/manage-claude/workspaces.md#L11-L183)<br>• [authentication.md](docs/platform.claude.com/docs/en/manage-claude/authentication.md#L20-L100)<br>• [usage-cost-api.md](docs/platform.claude.com/docs/en/manage-claude/usage-cost-api.md#L19-L105) | Server-side proxy thay vì nhúng key ở client, phân biệt workspace-scoped key vs admin key, tách biệt môi trường, xoay vòng (rotation) và giám sát truy cập. |
| **7.4** | `hook-safety-controls` *(Bổ trợ v1.0)* | `[Docs 100%]` | • [hooks.md](docs/code.claude.com/docs/en/hooks.md#L363-L450)<br>• [agent-sdk/hooks.md](docs/code.claude.com/docs/en/agent-sdk/hooks.md#L149-L208) | Bài bổ trợ bảo toàn từ v1.0 (`7.3` Claude Hooks): dùng hook chặn lệnh phá hủy trước khi thực thi (`PreToolUse`, exit code `2`). |

---

### Domain 8: Tools and MCP (10%)

| Task | Slug | Độ phủ | Nguồn chuẩn xác nhất (File & Dòng) | Điểm neo kỹ thuật đã kiểm chứng |
| :--- | :--- | :---: | :--- | :--- |
| **8.1** | `tool-schema-and-errors` | `[Docs 100%]` | • [define-tools.md](docs/platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools.md#L14-L103)<br>• [handle-tool-calls.md](docs/platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls.md#L13-L57)<br>• [server-tools.md](docs/platform.claude.com/docs/en/agents-and-tools/tool-use/server-tools.md#L11-L63)<br>• [manage-tool-context.md](docs/platform.claude.com/docs/en/agents-and-tools/tool-use/manage-tool-context.md#L11-L57) | Thiết kế function schema & description, response shaping gọn nhẹ/hành động được, xử lý lỗi `is_error`, chọn phía thực thi (client-side vs server-side) và approval pattern. |
| **8.2** | `mcp` | `[Docs 100%]` | • [mcp.md](docs/code.claude.com/docs/en/mcp.md#L9-L80), [#L508-L620](docs/code.claude.com/docs/en/mcp.md#L508-L620)<br>• [agent-sdk/mcp.md](docs/code.claude.com/docs/en/agent-sdk/mcp.md#L9-L135)<br>• [mcp-connector.md](docs/platform.claude.com/docs/en/agents-and-tools/mcp-connector.md#L11-L80)<br>• [remote-mcp-servers.md](docs/platform.claude.com/docs/en/agents-and-tools/remote-mcp-servers.md#L1-L80) | Xây dựng, triển khai và tích hợp MCP server: resources, tools, prompts; chọn transport (`stdio` vs HTTP); và xác thực (authentication). |
| **8.3** | `tool-skill-mcp-tradeoffs` | `[Docs 100%]` | • [agent-skills/overview.md](docs/platform.claude.com/docs/en/agents-and-tools/agent-skills/overview.md#L9-L140)<br>• [tools-reference.md](docs/code.claude.com/docs/en/tools-reference.md#L66-L140)<br>• [agent-sdk/custom-tools.md](docs/code.claude.com/docs/en/agent-sdk/custom-tools.md#L9-L103)<br>• [tool-search-tool.md](docs/platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool.md#L49-L115) | So sánh và chọn đúng cơ chế năng lực: Built-in tool vs Custom tool vs Skill vs MCP server dựa trên nơi năng lực tồn tại, ai bảo trì và cách Claude khám phá/gọi. |

---

## 3. Quy tắc kiểm chứng bắt buộc cho Tasks 1–8

1. Mọi `refs` trong JSON của 24 bài chính + 2 bài bổ trợ có nguồn Anthropic phải có `u` khớp **từng ký tự** với `source_url:` của file local tương ứng.
2. Mọi `#Lx-Ly` phải nằm trong biên số dòng thực tế của file và trực tiếp hỗ trợ nội dung kỹ thuật trong bài.
3. Ba bài bổ trợ `[Kiến thức nền SWE — không gán nguồn ngoài]` (`2.5`, `2.6`, `2.7`) giữ `refs: []` và không gán URL ngoài Anthropic.

---
Made by Anh Tu - Share to be share

