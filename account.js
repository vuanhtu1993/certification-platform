// Dòng tài khoản trên trang chủ (màn hình [3], docs/product/cloudflare-learning-site-ui.md).
// Phần 2: email + Đăng xuất; offline thì báo. "Đồng bộ lúc HH:MM" thêm khi có phần đồng bộ tiến độ.
(function () {
  var css = ".acct{background:var(--surface-2);border-bottom:1px solid var(--line);font-size:13px;color:var(--ink-2)}"
    + ".acct-in{max-width:860px;margin:0 auto;padding:6px 20px;display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;min-height:34px}"
    + ".acct b{font-weight:600;color:var(--ink);word-break:break-all}"
    + ".acct a,.acct button{font:inherit;font-weight:600;color:var(--acc-text);background:none;border:0;padding:4px 0;cursor:pointer;text-decoration:underline;text-underline-offset:2px}"
    + ".acct .sep{color:var(--ink-3)}";
  function mount() {
    var top = document.querySelector("header.top");
    if (!top) return null;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var bar = document.createElement("div"); bar.className = "acct"; bar.setAttribute("role", "status");
    bar.innerHTML = '<div class="acct-in">Đang kiểm tra tài khoản…</div>';
    top.insertAdjacentElement("afterend", bar);
    return bar.firstChild;
  }
  // xóa bản tải sẵn trên máy này để người khác dùng máy không xem được: lúc đăng xuất và lúc phiên hết hạn (F-11)
  function forgetDevice() {
    var jobs = [];
    if (window.caches) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }));
    if (navigator.serviceWorker) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
    return Promise.all(jobs);
  }
  function offline(box) { box.textContent = "Đang offline. Vẫn học được bình thường; khi có mạng site sẽ kiểm lại tài khoản."; }
  function render(box, s) {
    box.textContent = "";
    var who = document.createElement("span"); who.innerHTML = "Đang đăng nhập: "; var b = document.createElement("b"); b.textContent = s.email; who.appendChild(b);
    var sep = document.createElement("span"); sep.className = "sep"; sep.textContent = "·"; sep.setAttribute("aria-hidden", "true");
    var priv = document.createElement("a"); priv.href = "privacy"; priv.textContent = "Quyền riêng tư";
    var sep2 = sep.cloneNode(true);
    var out = document.createElement("button"); out.type = "button"; out.textContent = "Đăng xuất";
    out.onclick = function () {
      out.disabled = true; out.textContent = "Đang đăng xuất…";
      fetch("api/session", { method: "DELETE", headers: { "X-CSRF-Token": s.csrf }, credentials: "same-origin" })
        .then(function (r) { if (!r.ok) throw new Error(r.status); })
        .then(forgetDevice)
        .then(function () {
          // dừng ghi lượt xem và quên người vừa đăng xuất (cloud/client/track.js)
          window.__trackStop = true;
          try { localStorage.removeItem("track-user"); sessionStorage.removeItem("track-csrf"); } catch (e) {}
          location.href = "login";
        })
        .catch(function () { out.disabled = false; out.textContent = "Đăng xuất chưa được, bấm lại"; });
    };
    box.append(who, sep, priv, sep2, out);
  }
  function start() {
    var box = mount(); if (!box) return;
    if (navigator.onLine === false) return offline(box);
    fetch("api/session", { credentials: "same-origin", cache: "no-store" })
      .then(function (r) {
        if (false && r.status === 401) {
          var go = function () { location.href = "login?next=" + encodeURIComponent(location.pathname); };
          return forgetDevice().then(go, go);
        }
        if (!r.ok) throw new Error(r.status);
        return r.json().then(function (s) { render(box, s); });
      })
      .catch(function () { offline(box); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
