# CCAR-F · Đợt 02 · Domain 3 — Claude Code Configuration & Workflows

> Khi triển khai, dùng `superpowers:executing-plans` hoặc `superpowers:subagent-driven-development` theo hình thức được chọn. Mỗi lab áp dụng `claude-certified-author` và quy trình R1–R9 của kế hoạch tổng.

**Mục tiêu.** Học viên đọc sáu lab EN/VI và thực hành đủ 23 ý Knowledge cùng 26 ý Skills của Domain 3 (20% trọng số). Tên bài EN lấy từ cột task trong CSV, tên VI và đoạn mở đầu thể hiện cùng quyết định mà học viên cần đưa ra.

**Phạm vi.** [Kế hoạch tổng, Đợt 2](2026-11-27-ccarf-content-review.md#đợt-2--domain-3-claude-code-configuration--workflows-20--6-task) · [CSV đề cương](../../CCA-F%20Question%20banks%20-%20CCARF%20instruction.csv) · [Bản đồ nguồn](../../DOCS_REFERENCE_MAP.md). Dùng Python 3, JSON theo lab và renderer hiện có trên `learn.html`.

## Baseline ngày 01/12/2026

Checkpoint hiện tại báo **0/6 lab đạt, 73 lỗi strict**. Có 49 ID thiếu ánh xạ và bốn lỗi chung mỗi lab về guideQuote, refs, syntax của prompt và code inline. Khi triển khai, đọc từng đoạn hiện có để giữ nội dung dạy đúng bullet.

| Task | File trong `data/ccarf/labs/` | Dòng CSV | Knowledge + Skills | Lỗi | Câu hỏi liên kết |
|---|---|---:|---:|---:|---|
| 2.A / 3.1 | claude-md-hierarchy.json | 80 | 4 + 4 | 12 | cca2-028, cca2-029 |
| 2.B / 3.2 | slash-commands-skills.json | 87 | 4 + 5 | 13 | cca2-030, cca2-031, cca1-031 |
| 2.C / 3.3 | path-specific-rules.json | 95 | 3 + 3 | 10 | cca1-033, cca2-032, cca2-033 |
| 2.D / 3.4 | plan-mode-vs-direct.json | 100 | 4 + 4 | 12 | cca1-032, cca2-035, cca2-034 |
| 2.E / 3.5 | iterative-refinement.json | 107 | 4 + 5 | 13 | cca2-036, cca2-037 |
| 2.F / 3.6 | cicd-integration.json | 115 | 4 + 5 | 13 | cca1-046, cca2-038, cca2-039 |

## Cách hoàn tất một task

1. **R1–R3.** Chọn task và slug ở bảng. Chạy `/opt/homebrew/bin/python3 -B scripts/exam_scope.py 3.1` và `/opt/homebrew/bin/python3 -B scripts/validate_content.py ccarf/claude-md-hierarchy --strict`, thay tham số cho từng bài. Đọc đúng range ở mirror do `scripts/exam_scope.py` cấu hình. Trước khi sửa lab, ghi bảng `ID | đoạn hoặc ví dụ học viên thấy | doc#Lx-Ly hoặc exam pattern` vào `docs/CCARF_REVIEW_LOG.md`. Ghi range thay thế và đề xuất đổi nhãn cho Đợt 6 nếu map cũ đã lệch.
2. **R4–R6.** Đặt guideQuote nguyên văn từ script. Viết EN rồi dịch VI. Mỗi lab có 4–5 bước, khoảng 45–70 từ mỗi đoạn; đặt snippet 3–12 dòng bên cạnh từng bước kỹ thuật, bằng đúng cú pháp file/CLI. Demo chính tự đủ để thực hành. Các ví dụ chẵn/lẻ lần lượt cho thấy lỗi và cách sửa. Điền coverage tới đúng vị trí và refs với URL frontmatter cùng khoảng dòng. Quét hình trong nguồn/overview, thêm hình chính thức phù hợp với src, alt, caption EN/VI và dòng nguồn. Bọc glob trong backtick ở field qua `rich()`.
3. **R7.** Đọc câu hỏi, lựa chọn, lời giải, thuật ngữ và takeaway ở cả hai ngôn ngữ cho các ID trong bảng. Khi thuật ngữ đề thi và hành vi phiên bản hiện tại khác nhau, giải thích rõ tình huống đề và hành vi công cụ. Sửa phần mâu thuẫn trong `data/ccarf/questions.json`; ghi trường đã sửa và lý do vào log.
4. **R8–R9.** Chạy lại strict riêng, kỳ vọng `VALIDATED OK: 1 labs checked, 0 errors`. Chạy `/opt/homebrew/bin/python3 -B scripts/sync_manifest.py`. Đối chiếu diff, ghi kết quả, commit phần thay đổi của task với thông điệp `content(ccarf): review <task> <slug>`. Khi chia việc, mỗi người sở hữu một lab; điều phối viên tích hợp thay đổi ở questions, log và manifest.

## 2.A · 3.1 · Phân cấp CLAUDE.md và tổ chức hướng dẫn

- [x] **K1–K2, S1.** Dựng cây file minh họa user, project và subdirectory. Đưa tình huống thành viên mới clone repo nhưng thiếu quy ước vì tác giả lưu ở home. Học viên phải chọn nơi chuyển hướng dẫn chung và giải thích thời điểm chỉ dẫn thư mục con được nạp. Đối chiếu managed policy và CLAUDE.local.md trong ghi chú phiên bản, giữ ba phạm vi của câu thi ở phần chính.
- [x] **K3–K4, S2–S3.** Demo Markdown cho hai package import các file chuẩn khác nhau qua `@path`; tách hướng dẫn chung thành `testing.md`, `api-conventions.md`, `deployment.md` trong `.claude/rules/`. Nguồn mở đầu: `memory.md#L49-L113`.
- [x] **S4 và nghiệm thu.** Học viên dùng `/memory` để đối chiếu hai session và xác định file thiếu. Kiểm chính xác những gì lệnh hiển thị theo mirror, ghi ref cho lệnh rồi hoàn tất R7–R9.

## 2.B · 3.2 · Tạo slash command và cấu hình skill

- [x] **K1, K4, S1, S5.** So sánh command chung được commit ở `.claude/commands/`, command cá nhân ở `~/.claude/commands/`, skill cá nhân có tên riêng ở `~/.claude/skills/`. Cho học viên chọn giữa quy trình gọi theo nhu cầu và quy ước chung trong CLAUDE.md. Dạy đường dẫn command theo CSV và giải thích quan hệ với skills hiện nay.
- [x] **K2–K3, S2.** Demo `.claude/skills/review-package/SKILL.md` có YAML frontmatter và ví dụ gọi với tên package. Dùng `context: fork` cho lượt khảo sát dài; chỉ ra phần tóm tắt người dùng nhận về. Kiểm `skills.md#L81-L104`, `#L241-L260` và mục fork bắt đầu ở L460.
- [x] **S3–S4 và nghiệm thu.** Học viên giải thích quyền nào được cấp trước qua `allowed-tools` và thông tin nào xuất hiện khi autocomplete qua `argument-hint`. So sánh cách diễn đạt trong CSV với `skills.md#L252-L260` và mục L376: danh sách cấp trước không tự chặn mọi tool khác; hint không tự bắt buộc nhập tham số. Demo xử lý đối số thiếu trong phần chỉ dẫn của skill. Rà các distractor liên quan rồi hoàn tất R7–R9.

## 2.C · 3.3 · Nạp quy ước theo đường dẫn

- [x] **K1–K2, S1.** Viết file rule hoàn chỉnh với YAML frontmatter chứa `paths: ["terraform/**/*"]`. So sánh rule có paths với rule chung. Đối chiếu `memory.md#L104-L151` để mô tả cả cách nạp khi Read/Write/Edit file khớp và phạm vi tính đường dẫn.
- [x] **K3, S2–S3.** Dùng rule thứ hai với `**/*.test.tsx`. Cho ví dụ ở hai package để học viên giải thích vì sao một rule theo glob phù hợp hơn sao chép cùng quy ước vào nhiều CLAUDE.md thư mục con.
- [x] **Nghiệm thu.** Lập bảng kết quả cho `terraform/network/main.tf`, `packages/ui/Button.test.tsx`, `apps/web/Login.test.tsx`, `packages/ui/Button.tsx`. Hai file test phải cùng nhận quy ước test; file cuối nằm ngoài cả hai glob. Kiểm hai glob hiển thị nguyên vẹn ở EN/VI và hoàn tất R7–R9.

## 2.D · 3.4 · Chọn plan mode hay thực hiện trực tiếp

- [x] **K1–K3, S1–S2.** Đặt cạnh nhau migration thư viện ảnh hưởng 45+ file, có hai phương án kiến trúc, và bổ sung một điều kiện kiểm tra ngày ở một hàm. Với từng ca, yêu cầu người học chọn chế độ và nêu chi phí nếu chọn sai. Ghi rõ 45+ là quy mô ví dụ trong đề. Kiểm `permission-modes.md#L193-L219` và `common-workflows.md`.
- [x] **K4, S3.** Demo giao Explore câu hỏi khảo sát call sites, giới hạn đầu ra ở bản tóm tắt file và phụ thuộc cần chú ý. Đối chiếu phần built-in subagents của `sub-agents.md#L19-L65` trước khi mô tả quyền hoặc hành vi.
- [x] **S4 và nghiệm thu.** Cho học viên đọc kết quả Explore, chốt phương án migration trong plan mode rồi chuyển sang thực thi sau phê duyệt. Ví dụ EN/VI phải phân biệt thời điểm khảo sát, thời điểm sửa file và ca sửa nhỏ có thể làm trực tiếp. Hoàn tất R7–R9.

## 2.E · 3.5 · Tinh chỉnh theo ví dụ, test và phản hồi

- [x] **K1–K2, S1–S2, S4.** Dạy một phép chuyển đổi dữ liệu bằng 2–3 cặp input/output, gồm giá trị thông thường và `null`. Demo test trước khi sửa, gồm hành vi mong đợi, edge case và yêu cầu hiệu năng có tiêu chí đo. Hiển thị một failure cụ thể và phản hồi kèm input, expected, actual để chạy lại.
- [x] **K3, S3.** Dùng interview trước khi triển khai cache. Ít nhất một câu hỏi phải làm rõ invalidation và một câu làm rõ failure mode; cho thấy câu trả lời thay đổi thiết kế ra sao. Mirror có bằng chứng trực tiếp cho interview tại `best-practices.md#L89-L91`. Đối chiếu thêm `claude-prompting-best-practices.md` cho ví dụ cụ thể.
- [x] **K4, S5 và nghiệm thu.** Đưa hai cặp lỗi: hai bước chuyển đổi làm thay đổi input của nhau cần mô tả trong cùng phản hồi; hai lỗi độc lập có thể sửa tuần tự. Học viên chọn cách phản hồi cho từng cặp và giải thích quan hệ phụ thuộc. Ghi là exam pattern nếu mirror chưa nêu đúng nguyên tắc này. Hoàn tất R7–R9.

## 2.F · 3.6 · Tích hợp Claude Code vào CI/CD

- [x] **K1–K2, S1–S2.** Tạo demo Bash hoặc GitHub Actions chạy `claude -p` với `--output-format json` và `--json-schema`. Schema findings chứa path, line, message để ánh xạ thành inline comment trên diff giả lập. Đọc `structured_output` từ envelope; minh họa xử lý kết quả thiếu field trước khi tạo comment. Kiểm `headless.md#L11-L44`, `#L98-L110` và `github-actions.md`. Dùng dữ liệu cục bộ cho nghiệm thu.
- [x] **K3, S4–S5.** Cung cấp file test hiện có cùng CLAUDE.md ghi fixture, tiêu chí test có giá trị và quy ước dự án. Cho học viên xác định case đã được test và chọn một case mới có ích.
- [x] **K4, S3 và nghiệm thu.** Dùng phiên review độc lập với phiên viết code. Khi có commit mới, cung cấp diff và findings trước đó, phân biệt lỗi mới, còn tồn tại và đã sửa. Fixture có đủ ba loại; output chỉ giữ lỗi mới và còn tồn tại, bước xử lý tránh đăng trùng comment đã có. Hoàn tất R7–R9.

## Checkpoint Đợt 02

- [x] Chạy checkpoint D3 từ repo root và bộ test hiện có.

```bash
/opt/homebrew/bin/python3 -B scripts/validate_content.py \
  ccarf/claude-md-hierarchy ccarf/slash-commands-skills ccarf/path-specific-rules \
  ccarf/plan-mode-vs-direct ccarf/iterative-refinement ccarf/cicd-integration --strict
/opt/homebrew/bin/python3 -B -m unittest discover -s tests
```

- [x] Kết quả cần đạt: `VALIDATED OK: 6 labs checked, 0 errors` và unit test `OK`. Đối chiếu 49 ID với **đoạn dạy hoặc thao tác thực tế** trong EN và VI. Với từng Skills bullet, reviewer phải chỉ được đầu vào, quyết định của học viên và kết quả quan sát được. Ghi kết quả cho cả 16 câu hỏi liên kết.
- [x] Trên `learn.html` → CCAR-F → Domain 3, mở lần lượt cả 6 lab ở EN và VI. Kiểm tên bài, code, glob, nhãn ví dụ, hình và link đến ít nhất một nguồn chính thức mỗi bài. Ghi kết quả thực tế, giới hạn của demo offline và các range cần đồng bộ ở Đợt 6 vào review log.

Kết quả thực hiện, các khác biệt với phiên bản tài liệu hiện tại và kiểm tra từng lab được ghi trong [nhật ký Đợt 02](../../CCARF_REVIEW_LOG.md#checkpoint-d3--01122026).

*Made by Anh Tu - Share to be share*
