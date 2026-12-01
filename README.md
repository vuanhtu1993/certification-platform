# Nền tảng ôn luyện chứng chỉ

Ứng dụng tĩnh gồm đề ôn tập và bài học cho Claude, Terraform, AWS, Databricks và PMP. Bản chạy độc lập được chuyển thể từ [trang học liệu gốc](https://learning.hoangduong92.workers.dev/learning/).

## Xem trước trên máy

Từ thư mục gốc của repo, xuất bản sao vào một thư mục tạm mới và chạy HTTP server với Python 3.13.

```bash
preview_dir="$(mktemp -d)" &&
python3.13 scripts/export_to_site.py --target "$preview_dir/certification-platform" \
  --no-clean --nojekyll --pages-revision "$(git rev-parse HEAD)" &&
python3.13 -m http.server 8080 --directory "$preview_dir"
```

Mở [trang chủ trên localhost](http://localhost:8080/certification-platform/). Từ đó có thể mở bài học Claude và Terraform, đề AWS và Databricks, hoặc trang PMP. Nhấn `Ctrl+C` trong terminal để dừng server.

Để chạy kiểm thử bố cục mobile trên bản xuất, dùng Node.js 22 trở lên và truyền đường dẫn đến Chrome hoặc Chromium đang cài trên máy.

```bash
node tests/mobile_layout.cjs http://localhost:8080/certification-platform/ /path/to/chrome
```

## Cài ứng dụng trên điện thoại

- **iPhone.** Mở trang bằng Safari, chọn **Chia sẻ → Thêm vào màn hình chính**. Bật **Mở dưới dạng ứng dụng web** nếu Safari hiển thị tuỳ chọn này, rồi mở từ biểu tượng vừa thêm.
- **Android.** Mở trang bằng Chrome, chọn **⋮ → Cài đặt ứng dụng** hoặc **Thêm vào màn hình chính** rồi mở từ biểu tượng vừa thêm.

Để chuẩn bị học offline trong Claude hoặc Terraform, hãy mở ứng dụng đã cài khi có mạng, vào bài cần học và chờ phần câu hỏi hiển thị. Bài và bộ câu hỏi đã lưu đệm có thể dùng tiếp khi mất mạng. Với bài chưa tải, mở lại khi có mạng. Tiến độ học được lưu trên thiết bị.

## Xuất bản bằng GitHub Pages

### Thiết lập một lần

1. Mở repo [vuanhtu1993/certification-platform](https://github.com/vuanhtu1993/certification-platform) trên GitHub.
2. Vào **Settings → Pages**. Trong **Build and deployment**, chọn **GitHub Actions** ở mục **Source**.
3. Khi workflow đã có trên `main`, vào **Actions → Deploy GitHub Pages → Run workflow**, chọn nhánh `main` và bấm **Run workflow** để triển khai thủ công nếu cần.

Sau khi job `deploy` thành công, mở [website ôn luyện chứng chỉ](https://vuanhtu1993.github.io/certification-platform/). Trang tĩnh dùng phiên học viên mẫu. Các tính năng đăng xuất và giải thích bằng AI cần backend Cloudflare.

### Cập nhật website

Sửa các tệp trong repo, kiểm tra thay đổi bằng `git status` và `git diff`, rồi stage các tệp cần đưa lên bằng `git add`. Commit và push khi đang ở nhánh `main`.

```bash
git commit -m "Cập nhật nội dung ôn luyện"
git push origin main
```

Mỗi lần push lên `main`, GitHub Actions chạy kiểm thử, tạo bản xuất tĩnh và triển khai nếu các bước trước thành công. Trong tab **Actions**, chọn **Deploy GitHub Pages** và mở lần chạy có commit vừa push. Nếu lần chạy lỗi, mở job `build` hoặc `deploy` có dấu đỏ rồi mở bước bị lỗi để xem log. Sau khi sửa, commit và push lại.

Hướng dẫn tích hợp vào `/certification/` trên Anhhtus Stories nằm trong [tài liệu triển khai Anhhtus Stories](docs/DEPLOY_ANHHTUS_STORIES.md).

---

## Kiểm kê dữ liệu

| Phân hệ | Đường dẫn file | Quy mô dữ liệu | Cấu trúc biến JS chứa dữ liệu (để bóc tách sau này) |
| :--- | :--- | :--- | :--- |
| **Trang chủ** | `index.html` | 21 chứng chỉ, mục lục 160 bài Labs | `var APPS = [...]`, `var LABS = [...]` |
| **Claude & Terraform** | `learn.html` (8.15 MB) | **672 câu hỏi** + **160 bài học (Labs)** + Flashcards (`CCAO-F`, `CCDV-F`, `CCAR-F`, `CCAR-P`, `TFA-004`) | Nhúng trực tiếp trong các khối `<script>` của `learn.html` |
| **AWS & Databricks (Hub)** | `aws/index.html` | Danh mục 15 chứng chỉ Cloud & Data | `const HUB_EXAMS = {...}` |
| **AWS & Databricks (16 đề)** | `aws/*.html` (`sap-c02`, `scs-c03`, `dop-c02`, `ans-c01`, `aip-c01`, `dea`, `dea-v2`, `clf-c02`, `aif-c01`, `aib-c01`, `saa-c03`, `dva-c03`, `soa-c03`, `dea-c01`, `mla-c02`, `sap-c03`) | **3.146 câu hỏi** + Giải thích chi tiết + Bài giảng + Interactive SVG Labs + Flashcards | `BANK`, `SETS`, `PRIMERS`, `SHEETS`, `PLAN`, `LESSONS`, `LABS`, `CONCEPTS` |
| **PMP Exam Lab 2026** | `pmp/index.html` + `pmp/assets/*.js` | **560 câu hỏi** + ECO 2026 + Glossary + Sentence Analysis | `original-bank-Dnv82Q9P.js`, `reference-bank-001-100-vCwAgNzp.js`, `reference-bank-101-200-BOtC1wif.js`, `eco2026-SLoB0GzR.js`, `glossary-BwjtjzL7.js` |
| **Cloud Architecture (WA)** | `public/wa/index.html` (1.3 MB) | **15 bài học** + **7 trang lý thuyết** + Sơ đồ SVG + Đề thiết kế (`briefs`) | `var D = { course, pillars, theory, glossary, catalog, lessons, briefs }` |
| **Bản gốc hệ thống** | `_orig/account.js`, `_orig/track.js`, `_orig/sw.js` | Bản sao lưu nguyên gốc trước khi vá Offline | Đã được thay thế ở thư mục ngoài bằng bản vá không xóa cache & tắt telemetry |

---
*Made by Anh Tu - Share to be share*

