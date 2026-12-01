# Kho Lưu Trữ Offline — Luyện Đề Chứng Chỉ & Khóa Học (`learning/`)

Thư mục này chứa bản **Clone 100% dữ liệu và giao diện** từ `https://learning.hoangduong92.workers.dev/learning/`, đã được cấu hình để chạy độc lập hoàn toàn (Offline/Local) không phụ thuộc vào phiên đăng nhập Cloudflare Workers.

---

## 1. Cách khởi chạy trên máy cục bộ (Localhost)

Vì các trang HTML sử dụng đường dẫn tuyệt đối `/learning/...`, bạn hãy chạy HTTP Server từ **thư mục gốc của workspace** (`/Users/anhtus/Documents/FSA/fsa-training`):

```bash
cd /Users/anhtus/Documents/FSA/fsa-training
python3 -m http.server 8080
```

Sau đó mở trình duyệt truy cập:
- **Trang chủ (Tất cả chứng chỉ):** `http://localhost:8080/learning/`
- **Cụm Claude & Terraform (Labs + Đề):** `http://localhost:8080/learning/learn.html`
- **Cụm AWS & Databricks (15 chứng chỉ):** `http://localhost:8080/learning/aws/index.html`
- **Cụm PMP Exam Lab 2026:** `http://localhost:8080/learning/pmp/index.html`
- **Khóa học Cloud Architecture in Practice (WA):** `http://localhost:8080/learning/public/wa/index.html`

---

## 2. Kiểm kê toàn bộ dữ liệu đã tải về (54 files — ~36 MB)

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

