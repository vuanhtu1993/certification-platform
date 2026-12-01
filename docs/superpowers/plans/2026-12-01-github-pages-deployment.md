# Kế hoạch triển khai GitHub Pages

> Khi triển khai kế hoạch, dùng `superpowers:executing-plans` hoặc `superpowers:subagent-driven-development` để thực hiện từng mục.

**Mục tiêu.** Mỗi lần push lên `main` của `vuanhtu1993/certification-platform`, GitHub Actions tự kiểm thử, xuất bản tĩnh và cập nhật website tại `https://vuanhtu1993.github.io/certification-platform/`.

**Thiết kế.** Tiếp tục dùng repo hiện tại. GitHub Actions lấy source từ commit vừa push, chạy script export vào một thư mục tạm trên máy của GitHub, rồi gửi thư mục đó cho GitHub Pages. Bản xuất có `index.html` ở gốc vì Pages tự đặt website dưới `/certification-platform/`.

**Công cụ.** GitHub Actions, GitHub Pages, Python 3.13, Node.js cho bộ kiểm thử service worker. Ứng dụng là HTML, CSS, JavaScript và JSON tĩnh.

**Yêu cầu.** Theo luồng đã thống nhất trong hội thoại, người dùng sửa source trong `certification-review-platform` rồi commit và push lên `main`. Thiết lập Pages một lần trên GitHub. Các tính năng Cloudflare như đăng xuất và giải thích AI cần backend riêng.

## 1. Chuẩn bị source cho lần push đầu tiên

**Tệp.** `api/session`, `.gitignore`, `scripts/export_to_site.py`, `tests/test_export_to_site.py`.

- [ ] Thay danh tính hiện có trong `api/session` của **source** bằng dữ liệu mẫu `learner@example.com`, tên `Học viên`, giữ các trường fixture cần cho bản tĩnh. Kiểm tra cả nội dung sẽ commit vì repo source có thể được công khai độc lập với website.
- [ ] Bỏ qua `__pycache__/`, `*.pyc` và `.DS_Store` trong Git. Rà danh sách tệp trước khi stage. Ở thời điểm lập kế hoạch, hầu hết tệp ứng dụng chưa được Git theo dõi. Chọn các tệp cần để chạy ứng dụng, export và kiểm thử. Kiểm tra quyền chia sẻ đối với học liệu thuộc bên thứ ba trước lần push công khai.
- [ ] Mở rộng `test_export_excludes_dev_directories` để kiểm tra `.github` và `.gitignore` bằng dữ liệu thử. Cập nhật `EXCLUDED_TOP_LEVEL` trong exporter cho hai mục này. Giữ nguyên cách gọi export hiện có và kiểm tra `index.html`, thư mục `assets/` và dữ liệu vẫn có trong bản xuất.
- [ ] Chạy `python3.13 -m unittest discover -s tests -p 'test_export_to_site.py'`.

## 2. Kiểm tra ứng dụng chạy dưới đường dẫn của repo

**Tệp.** Các trang đề trong `aws/` còn tham chiếu `/learning/track.js`, `sw.js`, `tests/test_subpath_readiness.py`, `tests/test_sw_cache.py`.

- [ ] Mở rộng kiểm thử đường dẫn script cho tất cả các trang đề AWS. Đổi `src="/learning/track.js"` thành `src="../track.js"` ở các trang có đường dẫn cũ. Kiểm tra đường dẫn tương đối trỏ đúng về `track.js` tại gốc site.
- [ ] Kiểm tra các liên kết và yêu cầu mạng từ trang chủ và trang đề. Giữ điều kiện hiện có giới hạn API Cloudflare và liên kết mang tiến độ ở `/learning/`. Loại `move-in.html` khỏi gói Pages vì trang đó cần các script Cloudflare vắng mặt trong ứng dụng tĩnh.
- [ ] Xác định đường dẫn loại khỏi cache theo phạm vi đăng ký service worker để `api/session` dưới `/certification-platform/` luôn đi qua mạng. Giới hạn dọn cache cũ theo phạm vi của site để các site Pages khác cùng tên miền giữ cache của chúng. Thêm kiểm thử cho cả `/certification/` và `/certification-platform/`, cùng trường hợp có cache thuộc site khác.
- [ ] Gắn mã commit vào tên cache của service worker trong bản xuất Pages để trình duyệt lấy tài nguyên mới sau mỗi lần deploy. Giữ tên cache hiện tại làm mặc định cho đường chạy local. Kiểm tra hai bản xuất từ hai commit khác nhau tạo hai tên cache khác nhau.
- [ ] Chạy `python3.13 -m unittest discover -s tests`. Dùng Node.js cho các bài kiểm thử service worker. Bộ kiểm thử gốc đã chạy thành công 43 bài trên Python 3.13. Python 3.9 trên máy lỗi khi đọc cú pháp kiểu của bộ kiểm tra nội dung.

## 3. Tạo workflow deploy

**Tệp.** `.github/workflows/deploy-pages.yml`, `README.md`.

- [ ] Cấu hình sự kiện push vào `main` và nút **Run workflow**. Job kiểm thử và đóng gói dùng quyền `contents: read`. Job deploy chạy sau khi đóng gói thành công, đặt environment `github-pages` và có quyền `pages: write`, `id-token: write`. Dùng nhóm concurrency dành cho Pages để các lần deploy liên tiếp không ghi đè sai thứ tự.
- [ ] Checkout commit, cài Python 3.13 và Node.js. Chạy nhóm kiểm thử deploy bằng lệnh dưới đây. Giữ `docs/DEPLOY_ANHHTUS_STORIES.md` trong source vì `test_export_e2e` đọc tệp đó. Bộ `test_validate_content` vẫn chạy trên máy có kho tài liệu tham chiếu vì nó đọc tệp ngoài checkout GitHub.

  ```bash
  PYTHONPATH=tests python -m unittest test_export_to_site test_export_e2e \
    test_subpath_readiness test_sw_cache test_back_navigation test_highlight
  ```

- [ ] Tạo thư mục tạm riêng cho mỗi lần chạy bằng `mktemp` dưới `RUNNER_TEMP`. Gọi `scripts/export_to_site.py` với `--no-clean --nojekyll --pages-revision "$GITHUB_SHA"` và kiểm tra `index.html` nằm ngay trong thư mục được upload.
- [ ] Dùng các action chính thức `configure-pages`, `upload-pages-artifact` và `deploy-pages`. Kiểm tra phiên bản theo tài liệu GitHub lúc triển khai. Ghi URL từ kết quả deploy vào environment.
- [ ] Thêm vào README hướng dẫn bật Pages một lần, quy trình cập nhật bằng commit và push, và cách mở tab **Actions** để xem bước lỗi. Giữ tài liệu `docs/DEPLOY_ANHHTUS_STORIES.md` cho cách tích hợp site hiện có.

## 4. Bật Pages và xác nhận triển khai

- [ ] Xác nhận repo `vuanhtu1993/certification-platform` có GitHub Pages theo gói tài khoản và quyền quản lý repo. Trong **Settings → Pages**, chọn **Source → GitHub Actions**.
- [ ] Commit và push source đã rà soát cùng workflow lên `main`. Trong tab **Actions**, xác nhận cả bước kiểm thử, đóng gói và deploy đều thành công.
- [ ] Mở `https://vuanhtu1993.github.io/certification-platform/`. Từ trang chủ, mở một bài CCAR-F, một đề AWS và trang PMP. Kiểm tra file JS, CSS và JSON tải thành công, phiên mẫu hiển thị đúng và link về trang chủ giữ đường dẫn `/certification-platform/`.
- [ ] Kiểm tra lần push tiếp theo kích hoạt workflow và bản online cập nhật trên trình duyệt đã từng ghé site. Đối chiếu commit workflow với commit vừa push.
- [ ] Khi lần deploy lỗi, xem bước lỗi trong **Actions** rồi push bản sửa. Nếu cần quay về một bản đã chạy tốt, dùng `git revert` cho commit gây lỗi rồi push để workflow triển khai lại.

## Tài liệu GitHub

- [Cấu hình nguồn xuất bản GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Dùng workflow tùy chỉnh với GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Kết quả triển khai lần đầu

Commit `a6fe761` đã kích hoạt workflow từ nhánh `main`. Job `build` chạy 29 bài kiểm thử triển khai và tạo gói xuất. Job `deploy` đã đưa gói đó lên GitHub Pages. Trang chủ, trang học Claude, một đề AWS, trang PMP, dữ liệu mẫu và service worker đều trả về HTTP 200. Service worker online chứa đúng mã commit của lần deploy. [Lần chạy đầu tiên](https://github.com/vuanhtu1993/certification-platform/actions/runs/46599828783)
