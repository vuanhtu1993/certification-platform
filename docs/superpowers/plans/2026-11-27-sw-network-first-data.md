# Service Worker Network-First for `data/*.json` Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đổi chiến lược cache trong `sw.js` cho mọi file `data/*.json` sang **Network-First** (fallback Cache khi offline/timeout) và nâng `CACHE` lên `luyende-cf-local-v5` để refresh thường (`Cmd + R`) luôn thấy nội dung bài học mới mà vẫn giữ học offline.

**Architecture:** Thêm hằng `NETWORK_FIRST_DATA = /\/data\/.*\.json$/` trong `sw.js`. Trong listener `fetch`, nhánh request khớp `NETWORK_FIRST_DATA` gọi `withTimeout(fetch(new Request(r, { cache: 'no-cache', credentials: 'same-origin' })), 4000)`: nếu `okToStore(res)` thì lưu đè vào cache và trả bản mới; nếu lỗi mạng / timeout / `!res.ok` thì fallback `fromCache(r)`. Tài nguyên tĩnh (`assets/*`, fonts, icons) giữ nguyên Cache-First. Nâng `CACHE` từ `luyende-cf-local-v4` → `luyende-cf-local-v5` để trình duyệt tự xóa cache `v4` cũ khi `activate`.

**Tech Stack:** Vanilla JS (Service Worker API), Python 3 `unittest` (`/opt/homebrew/bin/python3`), Node.js `v22` (`vm` module) để test hành vi `sw.js` thật.

**Spec:** Không có spec riêng; dựa trên chẩn đoán trực tiếp tại `sw.js:10, 62-75` và yêu cầu phương án 1 của Anh Tú.

## Global Constraints

- Mọi đường dẫn tính từ `certification-review-platform/`.
- Phải hoạt động đúng ở cả root (`/data/...json`) lẫn subpath (`/certification/data/...json`, `/learning/data/...json`) — không hardcode prefix `/learning/`.
- Giữ nguyên hành vi offline: mất mạng hoặc quá 4 giây phải trả bản trong cache nếu có.
- Giữ nguyên `NO_CACHE` (`api|auth|login|privacy|admin|psn`) và nhánh `r.mode === 'navigate'`.
- Không sửa `learn.html` hay `assets/js/app.js`.
- Giữ toàn bộ bộ test hiện có (`tests/`) xanh 100%.

## Review Focus

1. **HTTP cache của trình duyệt chen ngang:** nếu `sw.js` chỉ gọi `fetch(r)` không kèm `{ cache: 'no-cache' }`, bản thân HTTP cache của trình duyệt có thể trả JSON cũ cho SW dù đã đi nhánh Network-First → bắt buộc test kiểm tra `cache: 'no-cache'`.
2. **Server trả lỗi HTTP (500/503/404) thay vì throw:** `fetch()` không reject với 5xx; nếu không kiểm `if (!res.ok) throw ...` thì người dùng sẽ thấy trang lỗi thay vì fallback bản cache đang học → test phải phủ cả trường hợp 503.
3. **Subpath deployment (`/certification/data/...`):** regex phải khớp cả `/data/manifest.json` lẫn `/certification/data/ccarf/labs/workflow-enforcement-handoff.json`, và không khớp nhầm `/api/data/x.json` (đã bị `NO_CACHE` chặn trước) hay file non-JSON như `/data/readme.txt`.
4. **Query string (`?v=...`):** `url.pathname` không chứa query string, còn `fromCache(r)` đã có `{ ignoreSearch: true }` → khớp ổn định.
5. **Hardcoded version trong test cũ:** `tests/test_subpath_readiness.py:38` đang assert `"luyende-cf-local-v4"` → phải cập nhật lên `"luyende-cf-local-v5"` cùng lúc để không làm gãy CI.

---

## File Structure

| File | Trách nhiệm |
| :--- | :--- |
| Modify `sw.js` | Nâng `CACHE` → `luyende-cf-local-v5`; thêm `NETWORK_FIRST_DATA` + nhánh Network-First với fallback cache cho `data/*.json` |
| Modify `tests/test_subpath_readiness.py:36-40` | Cập nhật assertion `luyende-cf-local-v5` và kiểm `NETWORK_FIRST_DATA` |
| Create `tests/test_sw_cache.py` | Test hành vi thật của `sw.js` qua Node `vm`: Network-First cho `data/*.json` (root + subpath), `cache: 'no-cache'`, fallback khi offline/503, và Cache-First cho static asset |

---

### Task 1: Test hành vi Service Worker + cập nhật `sw.js` theo TDD

**Files:**
- Create: `tests/test_sw_cache.py`
- Modify: `sw.js:1-15, 62-76`
- Modify: `tests/test_subpath_readiness.py:36-40`

**Interfaces:**
- `sw.js` constants:
  - `CACHE = 'luyende-cf-local-v5'`
  - `NETWORK_FIRST_DATA = /\/data\/.*\.json$/`
- Fetch behavior for `GET` same-origin requests not matching `NO_CACHE` and not `mode === 'navigate'`:
  - If `NETWORK_FIRST_DATA.test(url.pathname)`:
    - Call `withTimeout(fetch(new Request(r, { cache: 'no-cache', credentials: 'same-origin' })), 4000)`.
    - If `res && res.ok`: `store(r, res)` and return `res`.
    - Otherwise (non-ok response, network rejection, or timeout): return `fromCache(r).then(hit => hit || res)` (or rethrow/propagate if no `res` and no `hit`).
  - Else: keep existing Cache-First (`fromCache(r).then(hit => hit || fetch(r).then(res => { store(r, res); return res; }))`).

- [ ] **Step 1: Viết unit test thất bại trong `tests/test_sw_cache.py` và cập nhật `tests/test_subpath_readiness.py:38`**
  - Trong `tests/test_sw_cache.py`: dùng `subprocess.run(["node", "-e", ...])` chạy `sw.js` trong `vm.createContext` với mock `self`, `location` (`https://example.com/certification/sw.js`), `caches`, `Request`, `URL`, `fetch`:
    - `test_data_json_uses_network_first_and_updates_cache`: seed cache với `{"v": "old"}` cho cả `/data/ccarf/labs/workflow-enforcement-handoff.json` và `/certification/data/manifest.json`; mock `fetch` trả `{"v": "new"}` (`ok: true, type: 'basic'`) và assert request có `cache === 'no-cache'`, response trả về là `"new"`, và cache đã được cập nhật thành `"new"`.
    - `test_data_json_falls_back_to_cache_on_offline_and_503`: seed cache `"cached"`, mock `fetch` reject (offline) và mock `fetch` trả `status: 503, ok: false` → cả hai đều trả `"cached"`.
    - `test_static_asset_stays_cache_first`: seed cache cho `/certification/assets/js/app.js`, mock `fetch` đếm số lần gọi → trả bản cache với `fetchCount === 0`.
  - Trong `tests/test_subpath_readiness.py:38`: đổi `"luyende-cf-local-v4"` → `"luyende-cf-local-v5"` (và đóng file bằng `with open(...)` nếu tiện, hoặc giữ tối giản).

- [ ] **Step 2: Chạy test → xác nhận FAIL (RED)**
  Run: `/opt/homebrew/bin/python3 -m unittest tests.test_sw_cache tests.test_subpath_readiness -v`
  Expected: FAIL (`luyende-cf-local-v4` ≠ `v5`, và `test_data_json_uses_network_first_and_updates_cache` nhận `"old"` từ Cache-First cũ).

- [ ] **Step 3: Cập nhật `sw.js`**
  - Dòng 10: đổi `const CACHE = 'luyende-cf-local-v4';` → `const CACHE = 'luyende-cf-local-v5';`.
  - Thêm `const NETWORK_FIRST_DATA = /\/data\/.*\.json$/;` ngay sau `NO_CACHE` và cập nhật comment đầu file (dòng 7) ghi rõ: `File dữ liệu JSON (/data/*.json): hỏi mạng trước (4 giây), mất mạng hoặc lỗi máy chủ thì dùng bản đã lưu.`
  - Trong `self.addEventListener('fetch', ...)` (sau nhánh `r.mode === 'navigate'`): thêm nhánh `if (NETWORK_FIRST_DATA.test(url.pathname))` thực thi Network-First + `cache: 'no-cache'` + fallback `fromCache(r)`.

- [ ] **Step 4: Chạy toàn bộ test suite → xác nhận PASS (GREEN)**
  Run: `/opt/homebrew/bin/python3 -m unittest discover -s tests -v`
  Expected: toàn bộ test PASS (26 cũ + 3 mới = 29 tests OK).

- [ ] **Step 5: Kiểm tra thủ công trên trình duyệt**
  - Mở `learn.html`, bấm `Cmd + R` (1 lần để trình duyệt cài `sw.js` `v5` và xóa `v4`, rồi `Cmd + R` lần nữa):
    - Kiểm tra DevTools → Application → Cache Storage chỉ còn `luyende-cf-local-v5`.
    - Mở bài 1.4 (`workflow-enforcement-handoff`), bấm `Cmd + R` thường → hiện ngay bản mới (có mục **Official references** và 4 block code).

---
*Made by Anh Tu - Share to be share*

