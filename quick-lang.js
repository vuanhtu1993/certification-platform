/* QuickLang: Chuyển nhanh ngôn ngữ VI <-> EN (Space / Floating Pill) + Semantic Scroll Anchoring.
 * - Nhấn nhanh Space (PC) hoặc chạm nút nổi (Mobile): Toggle ngôn ngữ và lưu.
 * - Nhấn giữ >= 220ms: Peek (soi nhanh ngôn ngữ kia), thả ra tự quay lại ngôn ngữ cũ.
 * - Semantic Scroll Anchoring: Neo đúng khối nội dung đang đọc trước/sau khi render để chống layout shift.
 */
(function (root) {
  "use strict";

  var HOLD_MS = 220;
  var ANCHOR_SEL = "[data-anchor], .qcard[id], .row[data-app], section[id], article[id]";

  function isEditable(el) {
    if (!el || el === document.body || el === document.documentElement) return false;
    var tag = el.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    if (el.isContentEditable) return true;
    return !!(el.closest && el.closest("[contenteditable='true']"));
  }

  function injectStyles() {
    if (document.getElementById("ql-style")) return;
    var css = [
      ".ql-pill{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:950;",
      "display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;",
      "background:var(--surface,#fff);color:var(--ink,#1e1916);border:1px solid var(--line-2,#cdc3b9);",
      "box-shadow:0 6px 20px rgba(0,0,0,.14);font:600 12.5px/1 var(--body,system-ui,sans-serif);",
      "cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;",
      "transition:transform .14s ease,background-color .14s ease,border-color .14s ease,opacity .18s ease;}",
      ".ql-pill:active{transform:scale(.96);}",
      ".ql-pill.peeking{background:var(--ink,#1e1916);color:var(--ground,#f8f6f3);border-color:var(--ink,#1e1916);}",
      ".ql-pill .ql-badge{display:inline-flex;align-items:center;justify-content:center;padding:2px 6px;border-radius:999px;",
      "background:var(--acc-soft,#f7e7df);color:var(--acc-text,#8a3a1d);font-size:11px;font-weight:700;letter-spacing:.03em;}",
      ".ql-pill.peeking .ql-badge{background:rgba(255,255,255,.18);color:inherit;}",
      ".ql-pill .ql-sep{opacity:.45;font-weight:400;}",
      ".ql-pill .ql-hint{font-size:11px;font-weight:500;opacity:.75;}",
      "@media (min-width:901px){.ql-pill .ql-hint{display:inline;}}",
      "@media (max-width:900px){.ql-pill .ql-hint{display:none;}}",
      ".ql-toast{position:fixed;left:50%;bottom:calc(68px + env(safe-area-inset-bottom,0px));transform:translateX(-50%) translateY(8px);",
      "z-index:960;padding:6px 12px;border-radius:999px;background:var(--ink,#1e1916);color:var(--ground,#f8f6f3);",
      "font:600 12px/1.2 var(--body,system-ui,sans-serif);opacity:0;pointer-events:none;",
      "box-shadow:0 4px 14px rgba(0,0,0,.18);transition:opacity .15s ease,transform .15s ease;white-space:nowrap;}",
      ".ql-toast.on{opacity:1;transform:translateX(-50%) translateY(0);}"
    ].join("");
    var st = document.createElement("style");
    st.id = "ql-style";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function selectorFor(el) {
    if (!el) return null;
    if (el.getAttribute("data-anchor")) return '[data-anchor="' + el.getAttribute("data-anchor").replace(/"/g, '\\"') + '"]';
    if (el.getAttribute("data-app")) return '.row[data-app="' + el.getAttribute("data-app").replace(/"/g, '\\"') + '"]';
    if (el.id) return "#" + el.id.replace(/[^a-zA-Z0-9_-]/g, "\\$&");
    return null;
  }

  // Chọn khối chi tiết nhất nằm trong vùng đọc (~35% đầu viewport) để neo vị trí cuộn.
  function captureAnchor(rootEl) {
    var scope = rootEl || document.body;
    if (!scope) return null;
    var nodes = scope.querySelectorAll(ANCHOR_SEL);
    if (!nodes.length) return null;
    var targetY = Math.min(window.innerHeight * 0.32, 240);
    var best = null;
    var bestScore = Infinity;

    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.offsetParent && el.tagName !== "SECTION") continue;
      var rect = el.getBoundingClientRect();
      if (rect.height < 8 || rect.bottom < 40 || rect.top > window.innerHeight * 0.85) continue;
      var sel = selectorFor(el);
      if (!sel) continue;
      // Ưu tiên khối con cụ thể ([data-anchor], .qcard) hơn <section> cha để neo chính xác từng đoạn.
      var specificity = el.hasAttribute("data-anchor") || el.classList.contains("qcard") ? 0 : 120;
      var dist = rect.top <= targetY && rect.bottom >= targetY ? 0 : Math.abs(rect.top - targetY);
      var score = dist + specificity;
      if (score < bestScore) {
        bestScore = score;
        best = { sel: sel, top: rect.top };
      }
    }
    return best;
  }

  function restoreAnchor(snap) {
    if (!snap || !snap.sel) return;
    var el = document.querySelector(snap.sel);
    if (!el) return;
    var newTop = el.getBoundingClientRect().top;
    var delta = newTop - snap.top;
    if (Math.abs(delta) > 1) {
      window.scrollTo({ top: Math.max(0, window.scrollY + delta), behavior: "instant" });
    }
  }

  function init(opts) {
    if (!opts || typeof opts.getLang !== "function" || typeof opts.setLang !== "function") return;
    injectStyles();

    var pill = document.createElement("button");
    pill.type = "button";
    pill.className = "ql-pill";
    pill.id = "ql-pill";
    pill.setAttribute("aria-label", "Quick switch VI / EN (Tap or Space; Hold to peek)");
    document.body.appendChild(pill);

    var toast = document.createElement("div");
    toast.className = "ql-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);

    var toastTimer = null;
    function showToast(msg, sticky) {
      clearTimeout(toastTimer);
      toast.textContent = msg;
      toast.classList.add("on");
      if (!sticky) {
        toastTimer = setTimeout(function () { toast.classList.remove("on"); }, 1100);
      }
    }
    function hideToast() {
      clearTimeout(toastTimer);
      toast.classList.remove("on");
    }

    function getRoot() {
      if (typeof opts.anchorRoot === "string") return document.querySelector(opts.anchorRoot) || document.body;
      return opts.anchorRoot || document.body;
    }

    function applyLang(nextLang, persist) {
      var snap = captureAnchor(getRoot());
      opts.setLang(nextLang, persist);
      restoreAnchor(snap);
      syncPill();
    }

    function otherLang(l) {
      return l === "en" ? "vi" : "en";
    }

    var activePress = null;

    function syncPill() {
      var cur = opts.getLang();
      var isPeek = !!(activePress && activePress.peeking);
      pill.classList.toggle("peeking", isPeek);
      var labelCur = cur === "en" ? "EN" : "VI";
      var labelNext = cur === "en" ? "VI" : "EN";
      pill.innerHTML =
        '<span class="ql-badge">' + labelCur + "</span>" +
        '<span class="ql-sep">⇄</span>' +
        "<span>" + labelNext + "</span>" +
        '<span class="ql-hint">· Space</span>';
    }

    function startPress(source) {
      if (activePress) return;
      var origin = opts.getLang();
      var state = { source: source, peeking: false, originLang: origin, timer: null };
      state.timer = setTimeout(function () {
        state.peeking = true;
        var target = otherLang(origin);
        applyLang(target, false);
        showToast(target.toUpperCase() + (target === "en" ? " · holding to peek" : " · đang giữ để soi"), true);
      }, HOLD_MS);
      activePress = state;
    }

    function endPress(source, cancelled) {
      if (!activePress || (source && activePress.source !== source)) return;
      var st = activePress;
      activePress = null;
      clearTimeout(st.timer);
      if (st.peeking) {
        applyLang(st.originLang, false);
        hideToast();
      } else if (!cancelled) {
        var next = otherLang(opts.getLang());
        applyLang(next, true);
        showToast(next === "en" ? "English (EN)" : "Tiếng Việt (VI)", false);
      }
      syncPill();
    }

    // Keyboard: Space (nhấn nhanh = Toggle, nhấn giữ = Peek)
    document.addEventListener("keydown", function (e) {
      if (e.code !== "Space" && e.key !== " ") return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (opts.isEnabled && !opts.isEnabled()) return;
      if (isEditable(document.activeElement)) return;
      e.preventDefault();
      if (e.repeat) return;
      startPress("space");
    }, true);

    document.addEventListener("keyup", function (e) {
      if (e.code !== "Space" && e.key !== " ") return;
      if (!activePress || activePress.source !== "space") return;
      e.preventDefault();
      endPress("space", false);
    }, true);

    function bindPointerControl(control, useNativeClick) {
      var suppressClick = false;
      control.addEventListener("pointerdown", function (e) {
        if (!e.isPrimary || e.button !== 0 || activePress) return;
        if (opts.isEnabled && !opts.isEnabled()) return;
        suppressClick = false;
        if (!useNativeClick) e.preventDefault();
        if (control.setPointerCapture) {
          try { control.setPointerCapture(e.pointerId); } catch (err) {}
        }
        startPress(control);
      });
      control.addEventListener("pointerup", function (e) {
        if (!e.isPrimary || !activePress || activePress.source !== control) return;
        suppressClick = activePress.peeking;
        endPress(control, useNativeClick);
      });
      control.addEventListener("pointercancel", function () { endPress(control, true); });
      control.addEventListener("lostpointercapture", function () { endPress(control, true); });
      control.addEventListener("contextmenu", function (e) { e.preventDefault(); });
      if (useNativeClick) {
        control.addEventListener("click", function (e) {
          if (suppressClick && e.detail > 0) {
            e.preventDefault();
            e.stopImmediatePropagation();
          }
        }, true);
      }
    }
    bindPointerControl(pill, false);
    if (opts.peekControls) {
      document.querySelectorAll(opts.peekControls).forEach(function (button) {
        bindPointerControl(button, true);
      });
    }

    // Nếu mất focus cửa sổ khi đang giữ phím, tự hoàn trả ngôn ngữ gốc
    window.addEventListener("blur", function () {
      if (activePress && activePress.peeking) endPress(activePress.source, true);
      else if (activePress) { clearTimeout(activePress.timer); activePress = null; }
    });

    // Hỗ trợ postMessage từ iframe (tab Luyện đề trong learn.html)
    window.addEventListener("message", function (e) {
      var d = e.data;
      if (!d || typeof d !== "object") return;
      if (d.type === "ql-space-down") startPress("iframe");
      else if (d.type === "ql-space-up") endPress("iframe", false);
    });

    syncPill();

    return {
      switchTo: function (lang, persist) {
        if (opts.getLang() === lang) return;
        applyLang(lang, persist !== false);
      },
      sync: syncPill
    };
  }

  root.QuickLang = {
    init: init,
    captureAnchor: captureAnchor,
    restoreAnchor: restoreAnchor
  };
})(window);

