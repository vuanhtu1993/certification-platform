# Hướng Dẫn Tích Hợp `certification-review-platform` vào `vuanhtu1993.github.io/certification/`

Tài liệu này hướng dẫn xuất bản `certification-review-platform` thành một trang tĩnh độc lập (Static Sub-app) tại `https://vuanhtu1993.github.io/certification/` trong **Anhhtus Stories** (song song với `docs` và `blog`).

---

## 1. Vị trí đặt thư mục trong repo `vuanhtu1993.github.io`

Tùy theo Static Site Generator (SSG) mà **Anhhtus Stories** đang sử dụng, chọn đúng thư mục gốc để file tĩnh được phục vụ tại `/certification/`:

| Framework của Anhhtus Stories | Thư mục đích khi xuất bản | URL sau khi deploy |
| :--- | :--- | :--- |
| **Docusaurus / Hugo** | `<repo-vuanhtu1993>/static/certification` | `https://vuanhtu1993.github.io/certification/` |
| **Astro / VitePress / Next.js** | `<repo-vuanhtu1993>/public/certification` | `https://vuanhtu1993.github.io/certification/` |
| **Jekyll / Plain HTML** | `<repo-vuanhtu1993>/certification` | `https://vuanhtu1993.github.io/certification/` |

---

## 2. Xuất bản bằng một lệnh (One-Command Export)

Chạy script `export_to_site.py` để đồng bộ dữ liệu & giao diện (tự động loại bỏ `docs/`, `_orig/`, `scripts/`, `tests/`, `README.md`):

```bash
/opt/homebrew/bin/python3 certification-review-platform/scripts/export_to_site.py \
  --target /path/to/vuanhtu1993.github.io/static/certification \
  --nojekyll
```

- `--nojekyll` tạo file `.nojekyll` để GitHub Pages không bỏ qua file hoặc thư mục con.
- Nếu cần xuất ra thư mục test không mang tên `certification`, thêm cờ `--force`.

---

## 3. Gắn link lên Navbar của Anhhtus Stories

Thêm mục **Certification** lên thanh điều hướng của Anhhtus Stories trỏ tới `/certification/`.

> [!IMPORTANT]
> Nếu Anhhtus Stories dùng SPA router (Docusaurus, Next.js, Astro ViewTransitions), cần ép tải trang đầy đủ (full page navigation) thay vì client-side routing để trình duyệt nạp đúng `certification/index.html`:
> - **HTML / Astro / VitePress:** `<a href="/certification/" target="_self">Certification</a>`
> - **Docusaurus (`docusaurus.config.js`):** `{ to: 'pathname:///certification/', label: 'Certification', position: 'left' }`

Ở chiều ngược lại, `certification/index.html` đã có sẵn nút `← Anhhtus Stories` (`href="/"`) ở góc trên bên phải để người dùng quay lại `docs` hoặc `blog`.

---

## 4. Kiểm thử cục bộ đúng đường dẫn `/certification/`

```bash
/opt/homebrew/bin/python3 certification-review-platform/scripts/export_to_site.py \
  --target /tmp/site-preview/certification --nojekyll
python3 -m http.server 8080 --directory /tmp/site-preview
```

Mở trình duyệt tại `http://localhost:8080/certification/` và kiểm tra:
1. Trang chủ hiển thị đủ 21 chứng chỉ và nút `← Anhhtus Stories`.
2. Mở bài `CCAR-F` → `Agentic loop lifecycle` trong `learn.html` tải dữ liệu mượt.
3. Mở phân hệ `aws/` và `pmp/` không có lỗi 404.

---

## 5. Mẫu GitHub Actions tự động đồng bộ (Tùy chọn)

```yaml
name: Sync Certification Page
on:
  push:
    branches: [main]
    paths: ["certification-review-platform/**"]

jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/checkout@v4
        with:
          repository: vuanhtu1993/vuanhtu1993.github.io
          token: ${{ secrets.PAGES_DEPLOY_TOKEN }}
          path: target-site
      - run: |
          python3 certification-review-platform/scripts/export_to_site.py \
            --target target-site/static/certification --nojekyll
      - working-directory: target-site
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add -A
          git diff --cached --quiet || (git commit -m "chore: sync /certification/" && git push)
```

---
*Made by Anh Tu - Share to be share*

