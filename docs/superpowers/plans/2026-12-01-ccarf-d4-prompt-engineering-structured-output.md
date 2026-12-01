# CCAR-F · Đợt 03 · Domain 4 — Prompt Engineering & Structured Output

> Triển khai từng task bằng `superpowers:executing-plans` hoặc `superpowers:subagent-driven-development` theo hình thức được chọn. Dùng `claude-certified-author` cho từng lab và đánh dấu các bước sau khi có bằng chứng kiểm tra.

**Mục tiêu.** Sáu bài song ngữ dạy đủ 22 Knowledge và 25 Skills của Domain 4 (20% trọng số đề). Học viên thực hành từ viết tiêu chí review đến trích xuất có schema, xử lý lỗi, chọn batch và tổ chức review độc lập. Giữ nguyên nghĩa từng bullet trong CSV, đặc biệt khi docs mô tả điều kiện chặt hơn cách viết của đề.

**Nguồn.** [Kế hoạch tổng, Đợt 3](2026-11-27-ccarf-content-review.md#đợt-3--domain-4-prompt-engineering--structured-output-20--6-task) · [CCAR-F instruction](../../CCA-F%20Question%20banks%20-%20CCARF%20instruction.csv) · [Bản đồ nguồn](../../DOCS_REFERENCE_MAP.md). Kế hoạch và báo cáo `2026-11-30-ccarf-d4-quality-review*` trong thư mục này kiểm định **Đợt 04, Domain 2**. Baseline dưới đây được đo trực tiếp trên **Đợt 03, Domain 4**.

## Phạm vi và baseline ngày 01/12/2026

Chạy strict riêng cho từng slug và lệnh gộp ở checkpoint. Kết quả **0/6 đạt, 71 lỗi**. Sáu lab đều có nội dung ban đầu; hiện thiếu cả 47 ID coverage, và mỗi lab có thêm bốn lỗi về guideQuote, refs, syntax của prompt và code inline. Số ID thiếu cho biết cần lập bao nhiêu ánh xạ; khi biên tập hãy giữ các đoạn đã dạy đúng mục tiêu.

| Task | File trong `data/ccarf/labs/` | CSV | K + S | Lỗi | questionIds |
|---|---|---:|---:|---:|---|
| 3.A / 4.1 | explicit-criteria-precision.json | 123 | 3 + 3 | 10 | cca2-040, cca2-041 |
| 3.B / 4.2 | few-shot-consistency.json | 128 | 4 + 5 | 13 | cca2-042, cca2-043 |
| 3.C / 4.3 | prompt-structured-output.json | 136 | 4 + 6 | 14 | cca2-044, cca2-045 |
| 3.D / 4.4 | validation-retry-feedback.json | 145 | 4 + 4 | 12 | cca2-046, cca2-047 |
| 3.E / 4.5 | batch-processing-strategy.json | 152 | 4 + 4 | 12 | cca1-047, cca2-048, cca2-049 |
| 3.F / 4.6 | multi-instance-review.json | 159 | 3 + 3 | 10 | cca2-050, cca2-051 |

**Thứ tự triển khai.** Dùng 4.1 làm chuẩn cho finding có bằng chứng và severity. Bài 4.2 bổ sung ví dụ để dạy phán đoán; 4.6 tái sử dụng rubric cho bước review độc lập. Thiết kế fixture hóa đơn của 4.3 trước phần retry ở 4.4 để hai bài thống nhất về ý nghĩa field và kết quả mong đợi. Mỗi demo chứa đủ dữ liệu để chạy riêng. Bài 4.5 có thể biên tập độc lập.

## Quy trình R1–R9 cho từng lab

1. **R1–R3.** Từ repo root, chạy `/opt/homebrew/bin/python3 -B scripts/exam_scope.py 4.1` và `/opt/homebrew/bin/python3 -B scripts/validate_content.py ccarf/explicit-criteria-precision --strict`, thay task và slug theo bảng. Lấy tên EN từ cột task và guideQuote nguyên văn từ script. Trước khi sửa JSON, ghi bảng `ID | đoạn hoặc thao tác học viên thấy | doc#Lx-Ly hoặc exam pattern` vào `docs/CCARF_REVIEW_LOG.md`. Đọc đúng file trong mirror do `scripts/exam_scope.py` cấu hình; phân biệt tài liệu Messages API trên platform với trang cùng tên của Agent SDK. Ghi range hoặc nhãn cần đồng bộ vào Đợt 6.
2. **R4–R6.** Viết EN trước, dịch VI và giữ các literal kỹ thuật. Mỗi bài có 4–5 bước, mỗi đoạn khoảng 45–70 từ; đặt snippet 3–12 dòng bên cạnh từng cơ chế. Gắn syntax theo nội dung. Các cặp ví dụ có trường hợp sai ở index chẵn, sửa đúng ở index lẻ. Mỗi field API, flag, model và hình chính thức đều có nguồn theo dòng; dùng `source_url` trong frontmatter. Kiểm hình cả ở nguồn mapped và overview liên quan. Trong phần học viên nhìn thấy, gọi rõ field do ứng dụng đặt, số liệu giả lập và chiến lược của đề.
3. **R7.** Đọc stem, lựa chọn, lời giải, glossary và takeaway EN/VI của 13 ID theo bảng. Nếu đáp án đúng nhưng lý do sai, sửa trường liên quan trong `data/ccarf/questions.json`. Nếu một đáp án thực sự mâu thuẫn nguồn, ghi lý do và đối chiếu tất cả lựa chọn trước khi thay key.
4. **R8–R9.** Chạy demo với fixture, ghi input, quyết định và output kỳ vọng/thực tế. Nếu dùng phản hồi API mô phỏng, ghi rõ phần nào đã chạy offline. Chạy lại strict riêng, kỳ vọng `VALIDATED OK: 1 labs checked, 0 errors`. Chạy `scripts/sync_manifest.py` bằng cùng Python. Ghi kết quả vào log, xem diff và commit phần thuộc task. Nếu chia subagent, mỗi người sở hữu một lab; điều phối viên tích hợp câu hỏi, log và manifest.

## 3.A · 4.1 · Viết tiêu chí để tăng độ chính xác của review

- [x] **K1–K2, S1.** Tạo diff nhỏ chứa comment đúng, comment mâu thuẫn với code, lỗi logic và khác biệt style. So hai prompt trên cùng diff, giữ câu của đề “flag comments only when claimed behavior contradicts actual code behavior”. Cho người học quyết định report/skip từng vị trí và dẫn chứng. Đối chiếu `claude-prompting-best-practices.md#L35-L51` và `develop-tests.md#L11-L47`.
- [x] **K3, S2–S3.** Với dữ liệu đã gán nhãn theo category, cho thấy nhiều cảnh báo sai ở một nhóm làm người đọc nghi ngờ nhóm còn lại. Demo tạm tắt category nhiễu, sửa prompt, đánh giá lại trên cùng mẫu trước khi bật lại. Viết rubric severity có ví dụ code cho từng mức.
- [x] **Ca đạt.** Hai reviewer dùng cùng rubric phải chỉ ra được vì sao lỗi hành vi được báo, style được bỏ qua và severity nào phù hợp. Đối chiếu kết quả theo category với nhãn mẫu; ghi rõ mẫu nhỏ và chính sách tạm tắt thuộc bài tập. Hoàn tất R7–R9.

## 3.B · 4.2 · Dạy phán đoán và định dạng bằng few-shot

- [x] **K1–K3, S1–S3.** Dùng 2–4 ví dụ có chủ đích trong `<examples>`: một pattern hợp lệ, một lỗi thật và một ca mơ hồ như thiếu test ở một nhánh. Mỗi ví dụ nêu dấu hiệu quan sát được khiến đáp án phù hợp hơn phương án còn lại. Finding có location, issue, severity và suggested fix; ca bỏ qua có kết quả rỗng rõ ràng. Đối chiếu `claude-prompting-best-practices.md#L52-L70` và `increase-consistency.md#L1-L36`.
- [x] **K4, S4–S5.** Làm bộ ví dụ extraction riêng, giữ cùng schema khi citation nằm inline hoặc cuối tài liệu, và khi đơn vị đo được viết không trang trọng trong phần mô tả. Hiển thị bằng chứng gốc của từng giá trị và cách xử lý dữ kiện vắng mặt.
- [x] **Ca đạt.** Dùng một diff và một tài liệu chưa xuất hiện trong ví dụ, đổi vị trí dữ kiện. Người học phân loại đúng diff, trích được field dù layout đổi và trả null nếu thực sự thiếu. Tách output kỳ vọng khỏi kết quả model đã quan sát. Hoàn tất R7–R9.

## 3.C · 4.3 · Trích xuất bằng tool schema và tool_choice

- [x] **K1–K2, S1–S3.** Định nghĩa hai extraction tool có `input_schema`; minh họa `strict: true` đúng cấp. Với model/settings hỗ trợ, dùng `auto` cho phép text, `{"type":"any"}` khi chưa biết loại tài liệu, và `{"type":"tool","name":"extract_metadata"}` ở request bắt buộc lấy metadata trước enrichment. Ứng dụng kiểm stop reason, chọn block `tool_use`, đọc `input` rồi xử lý kết quả. Ghi chú `none` ở phần mở rộng. Nguồn: `define-tools.md#L14-L27`, `#L64-L93`; trang **platform** `build-with-claude/structured-outputs.md#L62-L99`, `#L128-L156`.
- [x] **K3–K4, S4–S6.** Dùng fixture có ngày tháng theo định dạng nguồn đã biết, hóa đơn thiếu mã tham chiếu, category mơ hồ hoặc nằm ngoài enum. Phân biệt field có thể bỏ với field bắt buộc nhưng cho phép null; dạy `unclear`, `other` và detail. Chuẩn hóa ngày theo quy ước đầu vào minh bạch. Không suy đoán ngày nhập nhằng.
- [x] **Ca đạt.** Với nguồn có hai dòng 40 và 60 nhưng tổng in là 105, payload đúng schema phải giữ nguyên 105 và chuyển sang kiểm tra ngữ nghĩa. Test thêm trường hợp không có block tool, field thiếu và category ngoài danh mục. Xác nhận demo không tuyên bố strict bảo đảm giá trị trích đúng thực tế. Hoàn tất R7–R9.

## 3.D · 4.4 · Quyết định khi nào retry và phản hồi điều gì

- [x] **K1–K2, S1–S2.** Chạy fixture lỗi định dạng sửa được: lượt sau nhận văn bản gốc, bản trích lỗi và lỗi cụ thể gồm field, expected, actual. Đặt giới hạn lượt thử. Thêm ca giá trị chỉ có trong phụ lục chưa cung cấp; trả trạng thái thiếu nguồn ngay. Với client tool result, ghép đúng `tool_use_id` khi sử dụng `is_error`; phân biệt với user feedback ở lượt sửa extraction. Kiểm `handle-tool-calls.md#L23-L51`.
- [x] **K3–K4, S3–S4.** Tiếp tục fixture 40 + 60/105. Tính tổng bằng code, lưu cả `calculated_total` và `stated_total`, bật `conflict_detected`. Ở ví dụ review, lưu `detected_pattern` cạnh finding bị dismiss và nhóm kết quả theo pattern. Ghi rõ bốn field thuộc schema ứng dụng. Đọc `structured-outputs.md#L128-L156` để phân biệt lỗi đầu ra API với lỗi nghiệp vụ.
- [x] **Ca đạt.** Ba đầu vào dẫn đến ba kết quả quan sát được: sửa đúng sau feedback, dừng khi thiếu nguồn, hoặc báo xung đột giữ nguyên chứng cứ. Kiểm số lượt gọi và bảng đếm dismissed theo pattern. Hoàn tất R7–R9.

## 3.E · 4.5 · Chọn batch theo thời gian chờ và xử lý từng kết quả

- [x] **K1–K3, S1–S2.** Đặt pre-merge check cạnh báo cáo qua đêm. Dạy mức tiết kiệm theo tài liệu, cửa sổ xử lý, expiry và giới hạn vòng lặp tool: nếu cần kết quả tool cho lượt kế tiếp, ứng dụng phải thực hiện lượt mới. Kiểm lại `batch-processing.md#L18-L78` khi triển khai. Tính từ lúc tài liệu đến: chờ gom tối đa 4 giờ + cửa sổ xử lý 24 giờ = 28 giờ, còn 2 giờ trong ngân sách 30 giờ. Phân biệt phép tính lịch gửi với cam kết hoàn thành thành công, nhất là khi item hết hạn hoặc cần retry.
- [x] **K4, S3–S4.** Demo kết quả đảo thứ tự; dùng `custom_id` ghép về từng tài liệu. Phân loại succeeded, errored, expired, canceled dựa trên `batch-processing.md` từ L495. Với lỗi vượt context, chia tài liệu thành phần nhỏ có ID truy ngược được; chọn item cần gửi lại theo nguyên nhân. Thử prompt trên mẫu đã gán nhãn trước khi áp dụng diện rộng.
- [x] **Ca đạt.** Bảng đối soát giữ nguyên tài liệu thành công khi kết quả đảo thứ tự; danh sách gửi lại chỉ có item phù hợp. Học viên giải thích quyết định sync/batch, tính được độ trễ và kiểm chất lượng mẫu. Dùng fixture offline cho phần đối soát. Hoàn tất R7–R9.

## 3.F · 4.6 · Review độc lập và điều phối xác minh

- [x] **K1–K2, S1.** Chuẩn bị đầu vào cho reviewer mới gồm yêu cầu, diff, rubric, test; loại reasoning và kết luận của generator khỏi ngữ cảnh. Đối chiếu session/subagent có context riêng với fork kế thừa lịch sử. Xác minh range trong `sub-agents.md` ở các mục isolate high-volume operations, manage subagent context, fork; đối chiếu `ultrareview.md#L7-L20`. Liên hệ bài 3.6 về tách phiên.
- [x] **K3, S2.** Demo hai file có lỗi cục bộ và một thay đổi tên field khiến producer/consumer lệch hợp đồng. Pass theo file trả bằng chứng tại dòng; pass tích hợp lần theo field qua cả hai file, hợp nhất finding trùng và xử lý kết luận mâu thuẫn. Liên hệ bài 1.6.
- [x] **S3 và ca đạt.** Verification pass bổ sung bằng chứng, confidence tự báo và quyết định chuyển người review. Dùng finding gán nhãn để kiểm xem nhóm confidence cao thực sự đúng bao nhiêu; ghi rõ quy tắc định tuyến là exam pattern. Học viên phải bắt được lỗi liên file và chuyển ca thiếu bằng chứng dù reviewer tự tin. Hoàn tất R7–R9.

## Checkpoint Đợt 03

- [x] Chạy từ repo root; kỳ vọng strict đúng sáu lab, validator toàn repo đạt và unit test trả OK.

```bash
/opt/homebrew/bin/python3 -B scripts/validate_content.py \
  ccarf/explicit-criteria-precision ccarf/few-shot-consistency \
  ccarf/prompt-structured-output ccarf/validation-retry-feedback \
  ccarf/batch-processing-strategy ccarf/multi-instance-review --strict
/opt/homebrew/bin/python3 -B scripts/validate_content.py
/opt/homebrew/bin/python3 -B -m unittest discover -s tests
```

- [x] Reviewer đối chiếu 47 bullet với đoạn dạy EN/VI và 13 câu hỏi với đáp án, lời giải. Với mỗi Skills bullet, ghi được đầu vào, quyết định cần đưa ra và kết quả có thể kiểm tra. Kiểm riêng bốn ranh giới: schema/ngữ nghĩa, lỗi sửa được/nguồn thiếu, cửa sổ batch/SLA, confidence/bằng chứng.
- [x] Trên `learn.html` → CCAR-F → Domain 4, mở đủ sáu lab, chuyển EN/VI, kiểm snippet, XML/JSON, nhãn ví dụ, hình và một link nguồn mỗi bài. Ghi số liệu thực chạy, giới hạn demo và range cần đồng bộ vào review log; chỉ đánh dấu hoàn tất khi strict báo `VALIDATED OK: 6 labs checked, 0 errors` và ca ngữ nghĩa của từng lab đã đạt.

Kết quả từng lab và checkpoint ngày 01/12/2026 đã ghi trong [nhật ký nghiệm thu D4](../../CCARF_REVIEW_LOG.md#checkpoint-d4--01122026).

*Made by Anh Tu - Share to be share*
