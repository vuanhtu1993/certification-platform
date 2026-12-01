# Nâng cấp trải nghiệm học trên điện thoại và PWA

**Mục tiêu.** Người học mở ứng dụng từ trình duyệt hoặc màn hình chính, chọn bài, đọc và trả lời câu hỏi bằng một tay. Nội dung và điều hướng nằm trong vùng nhìn khả dụng khi thanh trình duyệt xuất hiện, khi xoay máy và trên thiết bị có tai thỏ.

**Thiết kế đề xuất.** Dùng chung một giao diện responsive cho tab trình duyệt và ứng dụng đã cài. Dùng chế độ `standalone` hiện có trên GitHub Pages. Ưu tiên đọc lại bài đã mở khi mất mạng. Tải trước toàn bộ kho câu hỏi là một quyết định sản phẩm riêng vì ảnh hưởng dung lượng và thời gian cài lần đầu.

## 1. Sửa hai lỗi cản trở thao tác

- [ ] Trong `index.html` và `aws/index.html`, chỉnh header theo chiều rộng thực tế của nội dung. Ở màn hẹp, rút gọn liên kết quay lại thành biểu tượng có tên truy cập, dành chỗ cho tiêu đề và các nút điều khiển. Giữ đích đến của liên kết. Nếu tiêu đề dài, cho phép rút gọn phần chữ. Tránh dùng `overflow-x: hidden` trên toàn trang để che lỗi.
- [ ] Trong `quick-lang.js`, `learn.html` và `assets/css/app.css`, dùng cụm VI/EN trên header làm điểm đổi ngôn ngữ trên điện thoại có thanh tab dưới. Kiểm tra tính năng nhấn giữ để xem nhanh bản dịch và giữ một cách truy cập thao tác này. Kiểm tra riêng trang dùng chung script nhưng có điều hướng khác, gồm `public/wa/index.html`.
- [ ] Từ trang chủ, mở CCAR-F, chạm giữa tab **Điểm yếu**, rồi đổi VI/EN và quay lại bài học. Kiểm tra đúng tab nhận sự kiện chạm, đúng bài đang mở và tiến độ được giữ.
- [ ] Nghiệm thu ở 320, 360, 390 và 430 CSS px, cả VI và EN. Chiều rộng tài liệu phải bằng chiều rộng viewport. Tất cả nút header và thanh tab phải nằm trong màn hình. Đối chiếu với số đo ban đầu ở 320 px, trang chủ rộng 386 px và danh mục AWS rộng 397 px.

## 2. Tăng vùng đọc và cải thiện thao tác

- [ ] Trong `assets/css/app.css` và phần xuất HTML bài học của `assets/js/app.js`, tăng vùng bấm của các nút nhảy đến bước đang cao khoảng 21 px. Đặt mục tiêu 44 × 44 CSS px cho điều khiển chính. Cho các nhóm nút xuống dòng khi cần.
- [ ] Trong bài CCAR-F, thu gọn phần tiến độ và tiêu đề lặp ở đầu bài. Giữ truy cập danh sách bài, các mục nội dung và vị trí học hiện tại. Chụp cùng bài ở 390 × 844 trước và sau, so sánh vị trí đoạn nội dung đầu tiên.
- [ ] Với PMP, bắt đầu từ `pmp/index.html` và stylesheet trang này đang nạp. Thu gọn header cao 119 px ở màn 320 × 568. Ưu tiên thao tác vào bài học và luyện đề, giữ các mục còn lại truy cập được. Mục tiêu đề xuất là header tối đa 88 px ở 320 px với cỡ chữ mặc định. Khi phóng chữ, ưu tiên đọc đủ nhãn.
- [ ] Kiểm tra một vòng thao tác thật trên mỗi luồng: đọc bài CCAR-F và trả lời câu hỏi, mở bộ CLF-C02 và chuyển câu, bắt đầu luyện PMP và xem lại kết quả. Kiểm tra thêm trang WA khi thay đổi thành phần dùng chung.

## 3. Hoàn thiện chế độ PWA

- [ ] Kiểm tra bản xuất tại `/certification-platform/` với `manifest.webmanifest`, icon 192/512, Apple touch icon, `start_url`, `scope` và registration của `sw.js`. Mở từ biểu tượng đã cài phải vào đúng trang chủ và đi được tới Claude, AWS và PMP trong phạm vi ứng dụng.
- [ ] Kiểm tra safe area ở cả hai mép màn hình. Trang chủ và Claude đã có `viewport-fit=cover`, trong khi các trang AWS dùng cấu hình viewport khác. Chỉ bật phủ mép ở trang đã xử lý khoảng đệm. Kiểm tra header, tab dưới và nút chuyển câu khi xoay ngang, mở bàn phím hoặc trở lại từ nền.
- [ ] Rà `sw.js` cùng luồng tải dữ liệu trong `assets/js/app.js`. Mở một bài và bộ câu hỏi khi online, chờ dữ liệu tải xong, bật chế độ máy bay rồi đóng và mở lại PWA. Bài đã tải phải đọc được và trả lời được câu hỏi. Với bài chưa tải, hiển thị thông báo tiếng Việt/Anh cùng thao tác quay lại hoặc thử lại khi có mạng.
- [ ] Kiểm tra cách service worker dọn cache khi nhận bản deploy mới. Xác minh tiến độ đã lưu còn nguyên và bài từng tải vẫn đáp ứng cam kết offline sau cập nhật. Nếu cache phiên bản mới làm mất nội dung đã tải, bổ sung cơ chế giữ dữ liệu học theo phạm vi site, cập nhật JSON từ mạng khi online. Mở rộng `tests/test_sw_cache.py` cho offline, cập nhật và cache của site khác.
- [ ] Thêm vào `README.md` hướng dẫn cài từ Safari trên iPhone và Chrome trên Android, cùng mô tả chính xác phần nội dung có thể dùng offline sau kiểm thử.

## 4. Kiểm thử và phát hành

| Môi trường | Điều cần xác nhận |
|---|---|
| Chrome mô phỏng 320, 360, 390, 430 px | Header vừa màn hình, tab nhận chạm đúng, chữ và nút không đè lên nhau. Bổ sung kiểm thử trình duyệt cho hai lỗi ở mục 1. |
| iPhone, Safari và PWA từ màn hình chính | So sánh vùng đọc của cùng một bài, kiểm tra tai thỏ, vùng vuốt Home, xoay máy và hành vi offline. |
| Android, Chrome và PWA đã cài | Cài và mở lại từ biểu tượng, dùng nút Back, luyện đề offline và nhận bản cập nhật. |
| Desktop và tablet | Kiểm tra điều hướng, đổi ngôn ngữ và bố cục ở hai phía breakpoint 760 px. |

- [ ] Chạy nhóm kiểm thử deploy trong `.github/workflows/deploy-pages.yml`, xuất site bằng `scripts/export_to_site.py` với `--pages-revision`, rồi chạy kiểm thử trình duyệt trên chính bản xuất.
- [ ] Chia thành hai đợt có thể phát hành độc lập. Đợt đầu gồm các sửa UI ở mục 1–2. Đợt sau gồm cải tiến standalone và offline ở mục 3. Mỗi đợt push lên `main` qua workflow hiện có và kiểm tra URL công khai sau khi deploy.
- [ ] Ghi thiết bị, phiên bản hệ điều hành, chế độ mở và kết quả thực tế. Các mục cài đặt, safe area và cập nhật PWA trên thiết bị thật chỉ đánh dấu đạt sau khi chạy trên thiết bị tương ứng.

## Kết quả kiểm thử

- Chrome headless trên macOS, chạy bản xuất dưới `/certification-platform/`. Trang chủ và danh mục AWS vừa viewport 320, 360, 390 và 430 CSS px. Tab **Điểm yếu** nhận thao tác ở giữa nút trong cả hai ngôn ngữ. Danh mục AWS hiện dùng tiếng Việt ở cả hai lần đo.
- Ở 390 × 844 CSS px, đoạn đầu của cùng một bài CCAR-F xuất hiện cao hơn 114 px. Ở 320 × 568, header PMP đo được 87 px. Hai mục Labs và Luyện đề vẫn có thể mở trực tiếp.
- Đợt giao diện `00af617` đã qua cả hai job `build` và `deploy`. Trang chủ, Claude, CLF-C02, PMP và các tài nguyên mẫu trả về HTTP 200. Service worker công khai chứa đúng mã commit. [GitHub Actions](https://github.com/vuanhtu1993/certification-platform/actions/runs/46605374245)
- Chrome ở 390 × 844 đã kiểm tra chọn đáp án, xem giải thích và chuyển câu ở CLF-C02. Trong PMP, đã xác nhận câu trả lời sai xuất hiện đúng ở màn ôn tập và có thao tác luyện lại.
- Kiểm tra offline bằng Chrome trên bản xuất. Bài CCAR-F đã tải và câu trả lời hiển thị sau khi đóng rồi mở lại tab khi mất mạng. Bài chưa tải hiển thị thông báo VI/EN và thử lại được khi kết nối lại. Bài và câu trả lời vẫn mở được sau khi kích hoạt service worker mới.
- Bản giao diện đầu tiên vẫn dùng cơ chế cache cũ. Nếu thiết bị đã kích hoạt bản đó và cache định dạng cũ bị dọn, người học cần mở lại bài khi có mạng để lưu bản offline. Tiến độ của tài khoản mẫu lưu riêng trên thiết bị.
- Các bài kiểm tra cài từ màn hình chính, safe area, xoay máy và offline trên iPhone hay Android thật đang chờ thiết bị.
