// Theo dõi trang (Phần 3, docs/product/cloudflare-learning-site.md mục 5): mỗi lần mở một trang hoặc một màn hình #/...
// là một lượt; chỉ tính lúc trang hiện trên màn hình và người học còn thao tác trong 5 phút gần nhất.
// Lượt chờ gửi nằm trong localStorage (mất mạng vẫn giữ), gửi theo gói khi trang ẩn đi, khi đổi màn hình và mỗi 2 phút.
// Cùng mã lượt gửi lại nhiều lần thì máy chủ chỉ cập nhật thời gian. Không ghi nội dung gõ hay chỗ bấm.
// web/build-site.mjs chèn file này vào mọi trang cần đăng nhập (không chèn vào /learning/public/).
(function () {
  if (window.__track) return; window.__track = true;
  var API = "/learning/api/page-views", SESSION = "/learning/api/session";
  // Hàng chờ tách theo người: máy dùng chung hay đổi tài khoản thì lượt của người này không bị gửi dưới tên người kia.
  var OWNER = "track-user", CSRF = "track-csrf";
  var MIN_MS = 1000, MAX_MS = 30 * 60 * 1000, IDLE_MS = 5 * 60 * 1000, FLUSH_EVERY = 2 * 60 * 1000, MAX_QUEUE = 300, BATCH = 20;   // BATCH khớp MAX_BATCH của máy chủ (src/views.js)

  function store(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function load(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function rid() {
    var a = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; });
    return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  function pageId() {
    var h = location.hash.split("?")[0];
    return (location.pathname + (h.length > 2 && h.charAt(1) === "/" ? h : "")).slice(0, 200);
  }
  function device() {
    var mm = function (q) { return window.matchMedia && matchMedia(q).matches; };
    var kind = mm("(pointer: coarse)") ? (Math.min(screen.width, screen.height) < 600 ? "phone" : "tablet") : "desktop";
    return kind + (mm("(display-mode: standalone)") || navigator.standalone ? "-app" : "");
  }
  var DEVICE = device();
  var owner = load(OWNER);
  function key() { return "track-queue:" + (owner || "?"); }

  var cur = null, lastInput = Date.now();
  var visible = function () { return document.visibilityState === "visible"; };
  function begin() { cur = { id: rid(), page: pageId(), at: Date.now(), ms: 0, since: visible() ? Date.now() : 0 }; }
  function pause(until) {
    if (cur && cur.since) { cur.ms += Math.max(0, (until || Date.now()) - cur.since); cur.since = 0; }
  }
  function resume() { if (cur && !cur.since && visible()) cur.since = Date.now(); }
  // ghi lượt hiện tại vào hàng chờ (thay bản cũ cùng mã)
  function snapshot() {
    if (!cur || window.__trackStop) return;
    var ms = cur.ms + (cur.since ? Date.now() - cur.since : 0);
    if (ms < MIN_MS) return;
    var q = load(key()) || [], v = { id: cur.id, page: cur.page, at: cur.at, ms: Math.min(Math.round(ms), MAX_MS), device: DEVICE };
    q = q.filter(function (x) { return x.id !== v.id; }); q.push(v);
    store(key(), q.slice(-MAX_QUEUE));
  }

  var sending = false;
  function csrf() {
    var t = null; try { t = sessionStorage.getItem(CSRF); } catch (e) {}
    if (t) return Promise.resolve(t);
    return fetch(SESSION, { credentials: "same-origin", cache: "no-store" }).then(function (r) {
      if (r.status === 401) throw new Error("signed_out");   // chưa đăng nhập: giữ hàng chờ cho lần sau
      if (!r.ok) throw new Error(r.status);
      return r.json().then(function (s) {
        if (s.email && s.email !== owner) {   // người khác đang đăng nhập: lượt từ giờ vào hàng chờ của người đó
          var old = key(); owner = s.email; store(OWNER, owner);
          if (old === "track-queue:?") { store(key(), load(old)); store(old, null); }
          throw new Error("owner_changed");
        }
        try { sessionStorage.setItem(CSRF, s.csrf); } catch (e) {}
        return s.csrf;
      });
    });
  }
  function flush(retry) {
    var k = key(), q = load(k) || [];
    if (!q.length || sending || navigator.onLine === false || window.__trackStop) return;
    sending = true;
    var batch = q.slice(0, BATCH);
    csrf().then(function (token) {
      return fetch(API, { method: "POST", keepalive: true, credentials: "same-origin",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": token }, body: JSON.stringify({ views: batch }) });
    }).then(function (r) {
      sending = false;
      if (r.status === 403 && !retry) { try { sessionStorage.removeItem(CSRF); } catch (e) {} return flush(true); }
      if (r.status === 401) return;
      if (r.ok || r.status === 400) {   // 400: gói hỏng, bỏ để không gửi mãi
        var sent = {}; batch.forEach(function (v) { sent[v.id + ":" + v.ms] = 1; });
        store(k, (load(k) || []).filter(function (v) { return !sent[v.id + ":" + v.ms]; }));
        if (q.length > BATCH) flush();
      }
    }).catch(function (e) { sending = false; if (e && e.message === "owner_changed" && !retry) flush(true); });
  }

  function change() {   // đổi màn hình #/... hoặc trang
    if (cur && cur.page === pageId()) return;
    snapshot(); begin(); flush();
  }
  document.addEventListener("visibilitychange", function () {
    if (visible()) { lastInput = Date.now(); resume(); flush(); } else { pause(); snapshot(); flush(); }
  });
  window.addEventListener("pagehide", function () { pause(); snapshot(); flush(); });
  window.addEventListener("hashchange", change);
  window.addEventListener("popstate", change);
  window.addEventListener("online", function () { flush(); });
  ["pointerdown", "keydown", "scroll", "touchstart", "wheel"].forEach(function (ev) {
    window.addEventListener(ev, function () { lastInput = Date.now(); resume(); }, { passive: true, capture: true });
  });
  setInterval(function () {
    // quá 5 phút không thao tác: dừng tính từ lúc thao tác cuối + 5 phút
    if (cur && cur.since && Date.now() - lastInput > IDLE_MS) pause(Math.max(cur.since, lastInput + IDLE_MS));
    if (cur && cur.page !== pageId()) change();
  }, 15000);
  setInterval(function () { if (visible()) { snapshot(); flush(); } }, FLUSH_EVERY);

  // Vừa nhận tiến độ từ site cũ ở tab khác (/learning/move-in.html): tải lại để tab này không ghi đè phần vừa gộp bằng bản cũ trong bộ nhớ.
  window.addEventListener("storage", function (e) {
    if (e.key === "move-in-done" && e.newValue && !/\/move-in\.html$/.test(location.pathname)) { snapshot(); location.reload(); }
  });

  begin();
  // hỏi ngay ai đang đăng nhập, rồi gửi phần còn lại từ lần trước (ví dụ học lúc mất mạng)
  if (navigator.onLine !== false) { try { sessionStorage.removeItem(CSRF); } catch (e) {} csrf().then(function () { flush(); }, function (e) { if (e && e.message === "owner_changed") flush(); }); }
})();
