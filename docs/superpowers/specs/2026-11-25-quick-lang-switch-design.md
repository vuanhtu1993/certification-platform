# Thiết kế: Chuyển nhanh ngôn ngữ VI | EN (Toggle + Peek) & Chống Layout Shift

## 1. Bối cảnh & Vấn đề (Root Cause)
- Người học gặp nhiều thuật ngữ chuyên ngành khó khi đọc bài bằng tiếng Việt hoặc tiếng Anh, cần đối chiếu nhanh `VI ↔ EN`.
- Trên Desktop, bấm nút `VI | EN` ở thanh trên khá bất tiện khi đang cuộn sâu; trên Mobile, thanh trên tự ẩn khi cuộn (`top-hidden` trong `learn.html`), khiến nút đổi ngôn ngữ biến mất.
- Khi chuyển `VI ↔ EN`, chiều dài văn bản (và việc ẩn/hiện phần dịch song ngữ `.vi`, `.ovi` ở câu hỏi trắc nghiệm) thay đổi đáng kể, gây **layout shift** làm người đọc mất dấu dòng đang xem.

## 2. Mục tiêu & Phạm vi
- **Phạm vi:** 3 trang song ngữ trong `certification-review-platform/`:
  1. `learn.html` (bài học Labs, Flashcards, Luyện đề `iframe#pv-frame`, ArchLab, Review, Prep)
  2. `public/wa/index.html` (Cloud Architecture in Practice)
  3. `index.html` (Trang chủ danh mục chứng chỉ)
- **Tương tác:**
  - **Desktop (`Space`):** Nhấn nhanh (`< 220ms`) → Toggle `VI ↔ EN` (lưu `localStorage`). Nhấn giữ (`≥ 220ms`) → **Peek** (tạm chuyển sang ngôn ngữ kia để soi, thả phím ra tự quay lại ngôn ngữ cũ và không ghi đè `localStorage`).
  - **Mobile & Touch (Floating Pill):** Nút nổi `VI ⇄ EN` cố định góc dưới-phải; chạm nhanh = Toggle, nhấn giữ (`≥ 220ms`) = Peek.
  - **Chống xung đột:** Bỏ qua phím `Space` khi focus đang ở `INPUT`, `TEXTAREA`, `SELECT`, `[contenteditable]`, hoặc đang ở modal/input tương tác nhập liệu; chặn cuộn trang mặc định khi nhấn `Space` để chuyển ngôn ngữ.
- **Chống Layout Shift (Phương án 1 — Semantic Scroll Anchoring):**
  - Trước khi `render()` / `paint()`, xác định khối nội dung có định danh ổn định (`[data-anchor]` hoặc `id`) nằm gần vùng đọc (`~30%` chiều cao viewport).
  - Lưu `anchorKey` và `oldTop = el.getBoundingClientRect().top`.
  - Ngay sau khi `render()` hoàn tất đồng bộ trong cùng frame, tìm lại đúng `anchorKey`, đo `newTop` và bù trừ tức thì `window.scrollTo({ top: window.scrollY + (newTop - oldTop), behavior: "instant" })`.

## 3. Kiến trúc triển khai
- Tạo module dùng chung `certification-review-platform/quick-lang.js` (IIFE, `window.QuickLang`) chứa:
  - Logic nhận diện nhấn nhanh vs nhấn giữ (`Space` + Pointer Events cho Floating Pill).
  - Toast/Badge chỉ báo trạng thái nhỏ gọn (ví dụ `EN · đang soi` khi Peek).
  - Semantic Scroll Anchoring (`captureAnchor` + `restoreAnchor`).
  - Lắng nghe `postMessage` từ `iframe#pv-frame` (tab Luyện đề trong `learn.html`) để `Space` hoạt động xuyên iframe.
- Nhúng `quick-lang.js` vào `learn.html`, `public/wa/index.html`, `index.html` và gắn `data-anchor` ổn định cho các khối nội dung động (step lý thuyết, hands-on, câu hỏi, section WA, thẻ danh mục).

---
*Made by Anh Tu - Share to be share*

