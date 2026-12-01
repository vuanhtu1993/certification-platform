# CCAR-F · Đợt 05 · Domain 5 — Context Management & Reliability

> Khi triển khai, dùng `superpowers:executing-plans` hoặc `superpowers:subagent-driven-development` theo hình thức được chọn. Áp dụng `claude-certified-author` và R1–R9 cho từng bài.

**Mục tiêu.** Hoàn thiện sáu lab song ngữ cuối cùng của chương trình CCAR-F, chiếm 15% trọng số đề. Học viên phải chứng minh được ba quyết định xuyên suốt: giữ dữ kiện nào qua nhiều lượt, khi nào cần chuyển việc cho coordinator hoặc người thật, và bằng chứng nào đủ để tin một kết quả tổng hợp. Mỗi quyết định có fixture và kết quả quan sát được.

**Đặc tả.** [Đợt 5 trong kế hoạch tổng](2026-11-27-ccarf-content-review.md#đợt-5--domain-5-context-management--reliability-15--6-task) · [CSV đề cương](../../CCA-F%20Question%20banks%20-%20CCARF%20instruction.csv) · [Bản đồ nguồn](../../DOCS_REFERENCE_MAP.md). Đợt 5 hoàn tất biên tập nội dung. Đợt 6 sẽ bật strict mặc định và đồng bộ bản đồ nguồn cùng hướng dẫn biên tập.

## Phạm vi và baseline ngày 01/12/2026

Kiểm tra riêng từng slug cho kết quả **0/6 đạt strict, 77 lỗi**. Có 24 Knowledge + 29 Skills = 53 ánh xạ phải lập. Bốn lỗi còn lại ở mỗi lab liên quan đến guideQuote, refs, syntax của demo và code inline. Đọc đoạn hiện có trước khi viết lại. Sáu bài liên kết với **11 câu hỏi hiện hữu**.

| Task | File trong `data/ccarf/labs/` | CSV | K + S | Lỗi strict | questionIds |
|---|---|---:|---:|---:|---|
| 5.A / 5.1 | case-facts-context.json | 164 | 4 + 6 | 14 | cca2-055 |
| 5.B / 5.2 | escalation-ambiguity.json | 173 | 4 + 5 | 13 | cca1-003, cca2-056 |
| 5.C / 5.3 | error-propagation-recovery.json | 181 | 4 + 4 | 12 | cca1-017, cca2-057 |
| 5.D / 5.4 | codebase-exploration-context.json | 188 | 4 + 5 | 13 | cca2-052, cca2-053, cca2-054 |
| 5.E / 5.5 | confidence-calibration-review.json | 196 | 4 + 4 | 12 | cca2-058 |
| 5.F / 5.6 | provenance-multi-source-synthesis.json | 203 | 4 + 5 | 13 | cca2-059, cca2-060 |

**Tổ chức công việc.** Có thể chia ba nhóm: 5.A–B dùng chung tình huống hỗ trợ khách hàng; 5.C–D minh họa điều phối và phục hồi; 5.E–F đánh giá chất lượng extraction và bằng chứng tổng hợp. Mỗi demo phải chạy riêng. Khi làm song song, từng người sở hữu file lab; một người tích hợp questions, log, manifest và chạy checkpoint cuối.

## Quy trình chung cho mỗi lab

1. **R1–R3.** Từ repo root chạy `/opt/homebrew/bin/python3 -B scripts/exam_scope.py 5.1` và `/opt/homebrew/bin/python3 -B scripts/validate_content.py ccarf/case-facts-context --strict`, thay mã/slug theo bảng. Lấy tên EN từ task CSV và guideQuote nguyên văn từ script. Trước khi sửa JSON, ghi vào `docs/CCARF_REVIEW_LOG.md` bảng `ID | đoạn hoặc thao tác học viên thấy | file#Lx-Ly hoặc exam pattern`. Dùng mirror được cấu hình ở `scripts/exam_scope.py`; xác minh heading, range, frontmatter vì số dòng trong map có thể đã dịch chuyển.
2. **R4–R6.** Viết EN trước rồi dịch VI, giữ nguyên thuật ngữ kỹ thuật và số liệu fixture. Mỗi bài có 4–5 bước, khoảng 45–70 từ mỗi đoạn và snippet 3–12 dòng cạnh mỗi bước kỹ thuật. Demo tự đủ input, có syntax, ví dụ chẵn/lẻ lần lượt cho thấy sai và sửa. Với mỗi Skills bullet, ghi rõ đầu vào, quyết định của học viên và kết quả có thể kiểm chứng. Mọi primitive API/CLI phải có ref theo dòng với URL trùng source_url. Quét hình trong nguồn và overview; dùng hình chính thức liên quan kèm dòng gốc và caption EN/VI.
3. **R7.** Rà đủ 11 câu trong bảng, gồm stem, đáp án, distractor, rationale, glossary và takeaway ở cả hai ngôn ngữ. Chỉ sửa `data/ccarf/questions.json` khi cần, ghi lý do theo ID. Ghi backlog cho 5.1 và 5.5 mỗi bài hiện chỉ có một câu; việc soạn thêm câu hỏi nằm ngoài phạm vi lần biên tập này.
4. **R8–R9.** Chạy demo với fixture cục bộ, ghi expected/actual và giới hạn mô phỏng. Kiểm lại strict từng slug, kỳ vọng `VALIDATED OK: 1 labs checked, 0 errors`. Chạy `/opt/homebrew/bin/python3 -B scripts/sync_manifest.py`, kiểm diff, ghi log và commit scoped cho task. Bàn giao range mới hoặc nhãn doc/pattern cần chỉnh cho Đợt 6.

## 5.A · 5.1 · Duy trì dữ kiện qua hội thoại dài

- [x] **K1/K3/K4, S1–S3.** Tạo hội thoại hai yêu cầu trả hàng có order ID, số tiền, phần trăm, ngày, trạng thái và cam kết riêng. Lưu case facts theo ID ở ngoài phần tóm tắt, chiếu một lookup 40+ field xuống đúng 5 field liên quan. So sánh request tiếp theo giữa luồng Messages nhiều lượt gửi lại lịch sử và luồng chủ động nén lịch sử rồi đưa case facts vào prompt. Làm rõ dữ liệu ứng dụng phải lưu và truyền lại. Kiểm `context-editing.md#L191-L225`, `compaction.md#L1-L47`, `memory-tool.md#L1-L70`; bổ sung ref Messages cho phần lịch sử.
- [x] **K2, S4–S6.** Đặt một phát hiện quan trọng ở giữa tập kết quả dài, rồi trình bày bản có tóm tắt ở đầu và tiêu đề từng phần. Yêu cầu agent nguồn trả key facts, citation, ngày, vị trí nguồn, phương pháp và relevance score. Kiểm mục long-context trong prompting best practices; gọi “lost in the middle” là exam pattern nếu nguồn chỉ hỗ trợ cách sắp xếp prompt.
- [x] **Ca đạt.** Sau hai lượt nén giả lập, số tiền, tỷ lệ, ngày và cam kết của mỗi order phải khớp fixture; không lẫn dữ kiện giữa hai issue. Kiểm 5 field projection và metadata đến được bước synthesis. Kết quả replay chứng minh dữ liệu được giữ; đánh giá tác động vị trí lên model cần inference riêng.

## 5.B · 5.2 · Chọn xử lý, hỏi lại hoặc chuyển người thật

- [x] **K1–K3, S1–S4.** Viết system prompt có few-shot cho ba trigger: yêu cầu gặp người thật, khoảng trống/ngoại lệ chính sách, và không còn tiến triển. Dùng cùng một vấn đề đơn giản với hai lời khách khác nhau: thể hiện bực bội và yêu cầu rõ “cho tôi gặp nhân viên”. Thêm ca khách lặp lại mong muốn sau khi được đề nghị trợ giúp. Nguồn bắt đầu: `customer-support-chat.md#L1-L90`, `claude-prompting-best-practices.md#L252-L269`; ghi rõ quy tắc tình huống lấy từ đề.
- [x] **K4, S5.** Lookup trả hai khách trùng tên: yêu cầu thêm mã đơn hoặc định danh thích hợp trước khi chọn hồ sơ. Với price match của đối thủ, cung cấp policy chỉ điều chỉnh giá trên chính website rồi yêu cầu học viên chọn tuyến xử lý.
- [x] **Ca đạt.** Decision table gồm input, hành động kế tiếp và lý do. Yêu cầu trực tiếp → handoff ngay, 0 lookup; bực bội nhưng muốn giải quyết → ghi nhận và đề nghị xử lý; policy im lặng hoặc hết đường xử lý → escalation; nhiều match → hỏi lại. Đổi sentiment hoặc confidence trong fixture và chứng minh hai giá trị này không quyết định tuyến.

## 5.C · 5.3 · Truyền lỗi từ subagent đến coordinator

- [x] **K1–K3, S1–S3.** Dùng ba nguồn: thành công có kết quả, thành công rỗng và timeout. Demo retry cục bộ có giới hạn; nếu chưa phục hồi, chuyển failure type, query đã thử, partial results và alternatives. Kiểm mục Handle errors trong `agent-sdk/custom-tools.md` (mốc đã kiểm ở D2: L132–145) và `handling-stop-reasons.md#L84-L130`. Phân biệt stop reason, lỗi tool và các field nghiệp vụ do người viết ứng dụng đặt.
- [x] **K4, S4.** Đưa cùng đầu vào qua hai phản ví dụ: nuốt lỗi thành mảng rỗng và hủy toàn workflow. Bản sửa giữ kết quả tốt và gắn coverage theo chủ đề, kèm nguồn hỗ trợ hoặc lý do còn trống.
- [x] **Ca đạt.** Timeout phục hồi được tại chỗ → không đẩy lỗi lên; hết retry → trả số lần thử và kết quả một phần; truy vấn thành công rỗng → không retry. Học viên chỉ ra kết luận nào có bằng chứng và kết luận nào phải hoãn. Dùng bài 2.2 làm tham chiếu cho format lỗi ở một tool.

## 5.D · 5.4 · Khôi phục ngữ cảnh khi khảo sát codebase

- [x] **K1–K3, S1–S3.** Dựng repo nhỏ có file test và chuỗi phụ thuộc refund. Giao hai câu hỏi hẹp cho Explore. Lưu đường dẫn, symbol và kết luận vào scratchpad; đưa tóm tắt phase đầu vào prompt phase sau. Kiểm `sub-agents.md#L19-L65`, mục quản lý context của subagent và `large-codebases.md`.
- [x] **K4, S4–S5.** Mỗi agent xuất trạng thái về vị trí biết trước. Manifest ghi task, trạng thái và đường dẫn tới artifact. Minh họa coordinator đọc manifest sau crash, kiểm artifact tồn tại rồi nạp dữ kiện cho lượt tiếp. Đối chiếu hành vi thực tế của `/compact` ở `context-window.md`; mô tả rõ scratchpad/manifest là thiết kế ứng dụng.
- [x] **Ca đạt.** Ngắt sau phase 1, khởi tạo coordinator mới với lịch sử rỗng. Nó phải tìm lại đúng symbol/file, tiếp tục phần dang dở và phát hiện artifact thiếu thay vì đánh dấu hoàn tất. Kiểm riêng bước dùng `/compact` trong phiên dài; nếu quá trình nén chỉ được minh họa thì ghi đúng giới hạn đó.

## 5.E · 5.5 · Hiệu chuẩn confidence và phân bổ lượt human review

- [x] **K1/K4, S2.** Dùng fixture có nhãn với 90/90 field đúng trong nhóm A và 7/10 đúng trong nhóm B. Học viên tính 97% toàn bộ và 70% nhóm B; tiếp tục tách theo loại tài liệu × field, kèm mẫu số và cảnh báo cho nhóm quá ít mẫu. Kiểm `develop-tests.md#L39-L70` và `reduce-hallucinations.md#L1-L29`.
- [x] **K2–K3, S1/S3.** Mỗi field có confidence và nhãn đúng/sai. Chọn ngưỡng từ tập validation có nhãn rồi kiểm trên mẫu tách riêng. Lấy mẫu ngẫu nhiên có seed trong từng tầng của nhóm confidence cao để phát hiện cả lỗi mới; lưu population, sample size và số lỗi theo tầng.
- [x] **S4 và ca đạt.** Với ngân sách review hữu hạn, ưu tiên nguồn mâu thuẫn/mơ hồ và field confidence thấp, đồng thời giữ suất audit cho nhóm cao. Fixture có một dự đoán sai dù confidence cao. Học viên phải phát hiện nhóm yếu, giải thích ngưỡng và nêu nhóm nào cần thêm bằng chứng trước khi giảm kiểm thủ công.

## 5.F · 5.6 · Bảo toàn nguồn qua nhiều bước tổng hợp

- [x] **K1–K2, S1–S2.** Hai subagent trả danh sách claim gắn source URL, document name, excerpt, vị trí và phương pháp. So sánh với một bản tóm tắt đã làm rơi nguồn. Dựng bước merge giữ quan hệ nhiều nguồn cho một claim. Đối chiếu `citations.md#L17-L94` cho primitive của API; claim ID, bảng mapping và nhãn contested thuộc ứng dụng.
- [x] **K3–K4, S3–S4.** Tạo ba nguồn có ngày xuất bản và kỳ thu thập riêng. Hai nguồn đưa giá trị khác nhau cho cùng chỉ số/kỳ; nguồn thứ ba đo ở kỳ khác. Giữ cả giá trị và xuất xứ, phân biệt khác kỳ với xung đột thực; coordinator nhận phần chưa phân giải trước khi synthesis. Kiểm `reduce-hallucinations.md#L1-L29`.
- [x] **S5 và ca đạt.** Render số liệu tài chính thành bảng, tin tức thành đoạn văn, phát hiện kỹ thuật thành danh sách. Mỗi claim sau render vẫn truy ngược được đến excerpt gốc; báo cáo tách kết quả đã thống nhất khỏi kết quả còn tranh luận. Test một claim mất source ID phải bị đánh dấu trước khi xuất báo cáo.

## Checkpoint D5 và bàn giao Đợt 6

- [x] Từ repo root, chạy bốn kiểm tra sau. Mốc đầu phải đạt 6 lab D5, mốc thứ hai phải đạt đủ 30 lab CCAR-F.

```bash
/opt/homebrew/bin/python3 -B scripts/validate_content.py \
  ccarf/case-facts-context ccarf/escalation-ambiguity ccarf/error-propagation-recovery \
  ccarf/codebase-exploration-context ccarf/confidence-calibration-review \
  ccarf/provenance-multi-source-synthesis --strict
/opt/homebrew/bin/python3 -B scripts/validate_content.py ccarf --strict
/opt/homebrew/bin/python3 -B scripts/validate_content.py
/opt/homebrew/bin/python3 -B -m unittest discover -s tests
```

- [x] Review độc lập 53 bullet và 11 câu hỏi. Đối chiếu cả hai ngôn ngữ với đoạn thực sự hiển thị. Ghi số lượt retry/handoff, kết quả phục hồi, mẫu số khi tính accuracy và ánh xạ claim–source thực tế của fixture.
- [x] Mở sáu bài trên `learn.html` → CCAR-F → Domain 5, chuyển EN/VI, kiểm snippet, nhãn sai/đúng, sơ đồ và mở ít nhất một nguồn chính thức mỗi bài. Ghi kết quả thực chạy và giới hạn mô phỏng theo slug.
- [x] Chuyển cho Đợt 6 danh sách ref/range dịch chuyển, nhãn exam pattern, backlog câu hỏi 5.1/5.5 và kết quả strict 30/30. Nếu còn lỗi ở domain trước, ghi chính xác slug và lỗi để xử lý trước khi bật strict mặc định.

Kết quả đã ghi trong [nhật ký nghiệm thu D5](../../CCARF_REVIEW_LOG.md#checkpoint-d5--01122026).

*Made by Anh Tu - Share to be share*
