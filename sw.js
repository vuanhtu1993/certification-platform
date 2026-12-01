// Service worker cho site trên Cloudflare (/learning/). Mẫu: web/build-site.mjs điền tên bộ nhớ đệm và danh sách file.
// Worker (cloud/src/assets.js) bỏ các file /learning/aws/ khỏi danh sách với người chưa có quyền mục AWS.
// Quy tắc:
//  - Tải sẵn từng file riêng; file nào trả lỗi, chuyển hướng (chưa đăng nhập) thì bỏ qua, không lưu trang lỗi (P0 14).
//  - Không có index.html (chưa đăng nhập) thì cài đặt thất bại, giữ bản cũ.
//  - Mở trang: hỏi mạng trước (để biết còn phiên đăng nhập), mất mạng hoặc quá 4 giây thì dùng bản đã lưu (P0 3, P0 5).
//  - File dữ liệu JSON (/data/*.json): hỏi mạng trước (4 giây), mất mạng hoặc lỗi máy chủ thì dùng bản đã lưu.
//  - File tĩnh khác: dùng bản đã lưu trước, thiếu mới hỏi mạng.
//  - Đăng nhập, API, quản trị, mục ẩn psn: luôn hỏi mạng, không lưu (F-11).
//  - Mở trang bị chuyển hướng mà phiên đã hết: xóa bản tải sẵn và gỡ service worker (F-11); đăng nhập lại thì tải sẵn lại.
const SCOPE = new URL(self.registration.scope);
const CACHE_TAG = 'luyende-cf-local-v8';
const CACHE_PREFIX = 'luyende:' + encodeURIComponent(SCOPE.pathname) + ':';
const CACHE = CACHE_PREFIX + CACHE_TAG;
const ASSETS = ["index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png","learn.html","data/manifest.json","assets/css/fonts.css","assets/css/app.css","assets/js/review.js","assets/js/pron.js","assets/js/prep.js","assets/js/archlab.js","assets/js/hljs-bundle.min.js","assets/js/app.js","aws/index.html","pmp/index.html","public/wa/index.html","ccao.html","ccdv.html","ccarf.html","ccarp.html","tfa.html","aws/aib-c01.html","aws/aif-c01.html","aws/aip-c01.html","aws/ans-c01.html","aws/clf-c02.html","aws/dea-c01.html","aws/dea-v2.html","aws/dea.html","aws/dop-c02.html","aws/dva-c03.html","aws/mla-c02.html","aws/saa-c03.html","aws/sap-c02.html","aws/sap-c03.html","aws/scs-c03.html","aws/soa-c03.html","pmp/assets/Dashboard-i-vihqS9.js","pmp/assets/Flashcards-DDf5ZTjb.js","pmp/assets/Formats-B_hH3FYE.js","pmp/assets/MockPlan-L9_QKZY2.js","pmp/assets/Practice-DMCnpFs-.js","pmp/assets/Review-CEQkOxiS.js","pmp/assets/Task-DA5cXovW.js","pmp/assets/eco2026-SLoB0GzR.js","pmp/assets/glossary-BwjtjzL7.js","pmp/assets/index-BZoWjfgd.css","pmp/assets/index-CBCYBNkA.js","pmp/assets/original-bank-Dnv82Q9P.js","pmp/assets/react-vendor-n-PaGmnT.js","pmp/assets/reference-bank-001-100-vCwAgNzp.js","pmp/assets/reference-bank-101-200-BOtC1wif.js","pmp/assets/rolldown-runtime-WkwZ5CU-.js","pmp/assets/scoring-D0Pl3sw_.js","pmp/assets/sentence-analysis-DP8EvG5k.js","pmp/assets/store-CcEyLakU.js","account.js","track.js","quick-lang.js"];
const NO_CACHE = /^(api|auth|login|privacy|admin|psn)(\/|$)/;
const NETWORK_FIRST_DATA = /\/data\/.*\.json$/;

const okToStore = res => res && res.ok && res.type === 'basic' && !res.redirected;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    const results = await Promise.all(ASSETS.map(a =>
      fetch(new Request(a, { cache: 'reload', credentials: 'same-origin' }))
        .then(res => okToStore(res) ? c.put(a, res).then(() => a) : null)
        .catch(() => null)));
    if (!results.includes('index.html')) throw new Error('not signed in');
  }).then(() => self.skipWaiting()));
});

const clearScopeCaches = keep => caches.keys().then(keys => Promise.all(keys
  .filter(key => key.startsWith(CACHE_PREFIX) && key !== keep)
  .map(key => caches.delete(key))));

self.addEventListener('activate', e => {
  e.waitUntil(clearScopeCaches(CACHE).then(() => self.clients.claim()));
});

const fromCache = r => caches.match(r, { cacheName: CACHE, ignoreSearch: true });

// Chỉ xóa khi máy chủ nói rõ là chưa đăng nhập (401). Mất mạng, lỗi khác, hoặc còn phiên (chuyển hướng vì chưa có quyền
// một mục): giữ nguyên, để vẫn học offline được.
// Đã quên thì không lưu thêm gì nữa (trang đăng nhập vẫn tải qua service worker này cho tới khi gỡ xong).
let forgotten = false;
const forgetIfSignedOut = () => Promise.resolve(null); const _origForget = () => fetch('api/session', { credentials: 'same-origin', cache: 'no-store' })
  .then(res => {
    if (res.status !== 401) return null;
    forgotten = true;
    return clearScopeCaches().then(() => self.registration.unregister());
  })
  .catch(() => null);

const store = (r, res) => {
  if (forgotten || !okToStore(res)) return;
  const cp = res.clone();
  caches.open(CACHE).then(c => c.put(r, cp));
};

const withTimeout = (p, ms) => new Promise((resolve, reject) => {
  const t = setTimeout(() => reject(new Error('timeout')), ms);
  p.then(v => { clearTimeout(t); resolve(v); }, err => { clearTimeout(t); reject(err); });
});

self.addEventListener('fetch', e => {
  const r = e.request;
  const url = new URL(r.url);
  if (r.method !== 'GET' || url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  if (forgotten || NO_CACHE.test(url.pathname.slice(SCOPE.pathname.length))) return;

  if (r.mode === 'navigate') {
    e.respondWith(withTimeout(fetch(r), 4000).then(res => {
      // chuyển hướng sang trang đăng nhập hoặc trang "chưa được cấp quyền": trả nguyên cho trình duyệt, không lưu
      if (res && (res.type === 'opaqueredirect' || res.redirected)) e.waitUntil(forgetIfSignedOut());
      store(r, res);
      return res;
    }).catch(() => fromCache(r).then(hit => hit || fromCache('index.html'))));
    return;
  }

  if (NETWORK_FIRST_DATA.test(url.pathname)) {
    // Bypass HTTP cache so content updates appear on normal Cmd+R, falling back to SW cache when offline/5xx.
    e.respondWith(
      withTimeout(fetch(new Request(r, { cache: 'no-cache', credentials: 'same-origin' })), 4000)
        .then(res => {
          if (res && res.ok) {
            store(r, res);
            return res;
          }
          return fromCache(r).then(hit => hit || res);
        })
        .catch(() => fromCache(r))
    );
    return;
  }

  e.respondWith(fromCache(r).then(hit => hit || fetch(r).then(res => {
    store(r, res);
    return res;
  })));
});
