window.ARCHLAB_ENGINE={vi:function(host){
// Phần đầu của khung lab khi chạy trong trang học: cung cấp đúng những tên mà aws-pro/lab/lab.js cần.
const { S, save, toast, DOMAINS, LABS } = host;
const ROUTES = {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const todayISO = () => new Date().toISOString().slice(0, 10);
// Cùng cú pháp với md() của aws-pro/app.html, bỏ phần bảng vì lab không dùng.
function md(src) {
  if (!src) return "";
  const fences = [];
  src = String(src).replace(/```[^\n]*\n([\s\S]*?)```/g, (m, body) => {
    fences.push(body.replace(/\n+$/, ""));
    return `\n\n FENCE${fences.length - 1} \n\n`;
  });
  const inline = t => esc(t)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  return src.trim().split(/\n{2,}/).map(block => {
    const f = block.trim().match(/^FENCE(\d+)$/);
    if (f) return `<pre><code>${esc(fences[+f[1]])}</code></pre>`;
    if (/^!(tip|trap|note)\s/.test(block)) {
      const k = block.match(/^!(\w+)/)[1];
      const lbl = { tip: "Mẹo", trap: "Bẫy hay gặp", note: "Lưu ý" }[k];
      return `<div class="note ${k === "note" ? "" : k}"><span class="note-label">${lbl}</span>${inline(block.replace(/^!\w+\s/, ""))}</div>`;
    }
    const lines = block.split("\n"), runs = [];
    const isLi = l => /^\s*[-•]\s+/.test(l);
    for (const l of lines) {
      const last = runs[runs.length - 1];
      if (isLi(l)) {
        if (last && last.li) last.items.push(l.replace(/^\s*[-•]\s+/, ""));
        else runs.push({ li: true, items: [l.replace(/^\s*[-•]\s+/, "")] });
      } else if (last && !last.li) last.text.push(l);
      else runs.push({ li: false, text: [l] });
    }
    return runs.map(r => r.li
      ? "<ul>" + r.items.map(t => `<li>${inline(t)}</li>`).join("") + "</ul>"
      : `<p>${inline(r.text.join("\n")).replace(/\n/g, "<br>")}</p>`).join("");
  }).join("");
}

// Danh mục khối của Lab kiến trúc Terraform. Cùng dạng với aws-pro/lab/services.js, thêm `en` khi tên tiếng Việt khác tiếng Anh.
// Tên hiện trong khối 150 × 56 nên giữ khoảng 13 ký tự, dài hơn sẽ bị cắt.
const LAB_SERVICES = {
  engineer:   { name: "Kỹ sư",         en: "Engineer",   glyph: "DEV",  cat: "actor" },
  rootcfg:    { name: "Root module",                     glyph: "ROOT", cat: "code" },
  gitignore:  { name: ".gitignore",                      glyph: "IGN",  cat: "code" },
  lockhcl:    { name: "Lock file",                       glyph: "LCK",  cat: "code" },
  s3backend:  { name: "S3 backend",                      glyph: "BKD",  cat: "state" },
  localback:  { name: "Local backend",                   glyph: "LOC",  cat: "state" },
  s3bucket:   { name: "S3 bucket",                       glyph: "S3",   cat: "state" },
  statefile:  { name: "State file",                      glyph: "TFS",  cat: "state" },
  dynamodb:   { name: "DynamoDB",                        glyph: "DDB",  cat: "state" },
  kms:        { name: "KMS key",                         glyph: "KMS",  cat: "state" },

  /* ── provider và nền tảng ngoài ── */
  awsprov:    { name: "AWS provider",                    glyph: "AWS",  cat: "provider" },
  dnsprov:    { name: "DNS provider",                    glyph: "DNS",  cat: "provider" },
  randprov:   { name: "random provider",                 glyph: "RND",  cat: "provider" },
  provblock:  { name: "provider block",                  glyph: "PRV",  cat: "provider" },
  vaultprov:  { name: "Vault provider",                  glyph: "VLT",  cat: "provider" },
  awsapi:     { name: "API của AWS",   en: "AWS API",    glyph: "API",  cat: "actor" },
  dnsapi:     { name: "API dịch vụ DNS", en: "DNS service API", glyph: "API", cat: "actor" },
  vault:      { name: "Vault",                           glyph: "VLT",  cat: "actor" },
  vpcnet:     { name: "VPC có sẵn",    en: "Existing VPC", glyph: "VPC", cat: "actor" },
  cloudacct:  { name: "Tài khoản cloud", en: "Cloud account", glyph: "CLD", cat: "actor" },

  /* ── code ── */
  reqprov:    { name: "terraform {}",                    glyph: "TF",   cat: "code" },
  script:     { name: "Script",                          glyph: "SH",   cat: "code" },
  vaultdata:  { name: "Vault data",                      glyph: "DAT",  cat: "code" },
  vaulteph:   { name: "Vault ephemeral",                 glyph: "EPH",  cat: "code" },
  datasrc:    { name: "Data source",                     glyph: "DAT",  cat: "code" },
  resblock:   { name: "Resource",                        glyph: "RES",  cat: "code" },
  dbinst:     { name: "DB instance",                     glyph: "DB",   cat: "code" },
  inputvar:   { name: "Biến input",    en: "Input variable", glyph: "VAR", cat: "code" },
  expr:       { name: "Biểu thức",     en: "Expression", glyph: "EXP",  cat: "code" },
  importblk:  { name: "import block",                    glyph: "IMP",  cat: "code" },
  genfile:    { name: "generated.tf",                    glyph: "GEN",  cat: "code" },
  repo:       { name: "Repo Git",                        glyph: "GIT",  cat: "code" },

  /* ── module ── */
  modlocal:   { name: "Module cục bộ", en: "Local module", glyph: "MOD", cat: "module" },
  modreg:     { name: "Module registry",                 glyph: "REG",  cat: "module" },

  /* ── lệnh ── */
  tfcore:     { name: "Terraform",                       glyph: "TF",   cat: "run" },
  tffmt:      { name: "fmt",                             glyph: "FMT",  cat: "run" },
  tfinit:     { name: "init",                            glyph: "INI",  cat: "run" },
  tfvalidate: { name: "validate",                        glyph: "VAL",  cat: "run" },
  tfplan:     { name: "plan",                            glyph: "PLN",  cat: "run" },
  tfapply:    { name: "apply",                           glyph: "APY",  cat: "run" },
  statecmd:   { name: "state list/show",                 glyph: "STA",  cat: "run" },
  staterm:    { name: "state rm",                        glyph: "RM",   cat: "run" },
  cliimport:  { name: "import (CLI)",                    glyph: "CLI",  cat: "run" },
  infra:      { name: "Hạ tầng thật",  en: "Real infrastructure", glyph: "INF", cat: "actor" },

  /* ── HCP Terraform ── */
  hcpproject: { name: "Project",                         glyph: "PRJ",  cat: "hcp" },
  hcpws:      { name: "Workspace",                       glyph: "WS",   cat: "hcp" },
  teamaccess: { name: "Quyền team",    en: "Team access", glyph: "ACC", cat: "hcp" },
  policyset:  { name: "Policy set",                      glyph: "POL",  cat: "hcp" },
  varset:     { name: "Variable set",                    glyph: "VS",   cat: "hcp" },
  privreg:    { name: "Private registry",                glyph: "REG",  cat: "hcp" },
  hcptag:     { name: "Tag",                             glyph: "TAG",  cat: "hcp" },
  runtrigger: { name: "Run trigger",                     glyph: "TRG",  cat: "hcp" },

  /* ── người và công cụ ── */
  team:       { name: "Team",                            glyph: "TEAM", cat: "actor" },
  reviewer:   { name: "Người review",  en: "Reviewer",   glyph: "REV",  cat: "actor" },
  console:    { name: "Console web",   en: "Web console", glyph: "WEB", cat: "actor" },
  editor:     { name: "Text editor",                     glyph: "EDT",  cat: "actor" },
};
const LAB_CAT_ORDER = ["code", "provider", "module", "state", "run", "hcp", "actor"];
const LAB_CAT_LABEL = { code: "Code", provider: "Provider", module: "Module", state: "State", run: "Lệnh", hcp: "HCP Terraform", actor: "Người" };
const LAB_CAT_EN = { run: "Commands", actor: "People" };

// Grader thuần cho Lab kiến trúc v2 (không đụng DOM) — dùng chung cho build.mjs và lab.js.
// labGrade(lab, drawing) trả { results, must, trap, mustPassed, mustTotal, trapTriggered, passed }.
// drawing = { nodes: [{id,x,y,cfg}], edges: [[from,to]] } (đã gộp fixed + learner qua labCombine).
"use strict";

const LAB_NODE_W = 150;
const LAB_NODE_H = 56;

// Gộp node cố định (lab.fixed) với node learner thành một bản vẽ đầy đủ để chấm.
function labCombine(lab, learner) {
  const fixed = (lab.fixed || []).map(f => ({ id: f.id, x: f.x, y: f.y, cfg: {} }));
  return { nodes: [...fixed, ...(learner.nodes || [])], edges: learner.edges || [] };
}

function labNodeAt(d, id) { return d.nodes.find(n => n.id === id); }

function labReachable(d, a, b) {
  if (a === b) return true;
  const seen = new Set([a]);
  const stack = [a];
  while (stack.length) {
    const cur = stack.pop();
    for (const e of d.edges) {
      if (e[0] === cur && !seen.has(e[1])) {
        if (e[1] === b) return true;
        seen.add(e[1]); stack.push(e[1]);
      }
    }
  }
  return false;
}

// Mỗi check có đúng một khoá. Trả true/false theo ngữ pháp ở SPEC mục 4.
function labCheck(lab, d, check) {
  if (!check || typeof check !== "object") return false;
  const key = Object.keys(check)[0];
  const on = id => d.nodes.some(n => n.id === id);
  const hasEdge = (a, b) => d.edges.some(e => e[0] === a && e[1] === b);
  switch (key) {
    case "node": return on(check.node);
    case "absent": return !on(check.absent);
    case "edge": return hasEdge(check.edge[0], check.edge[1]);
    case "noEdge": return !hasEdge(check.noEdge[0], check.noEdge[1]);
    case "path": {
      const [a, b, c] = check.path;
      return labReachable(d, a, b) && labReachable(d, b, c);
    }
    case "cfg": {
      const [id, k, v] = check.cfg;
      const n = labNodeAt(d, id);
      if (!n) return false;
      const p = (lab.palette || []).find(x => x.id === id);
      const o = p && (p.opts || []).find(o => o.key === k);
      const cur = (n.cfg && n.cfg[k] !== undefined) ? n.cfg[k] : (o ? o.def : undefined);
      return cur === v;
    }
    case "inZone": {
      const [id, zid] = check.inZone;
      const n = labNodeAt(d, id);
      if (!n) return false;
      const z = (lab.zones || []).find(x => x.id === zid);
      if (!z) return false;
      const cx = n.x + LAB_NODE_W / 2, cy = n.y + LAB_NODE_H / 2;
      return cx >= z.x && cx <= z.x + z.w && cy >= z.y && cy <= z.y + z.h;
    }
    case "any": return (check.any || []).some(c => labCheck(lab, d, c));
    case "all": return (check.all || []).every(c => labCheck(lab, d, c));
    default: return false;
  }
}

function labGrade(lab, drawing) {
  const d = drawing || { nodes: [], edges: [] };
  const results = (lab.rubric || []).map(r => ({
    id: r.id, kind: r.kind, text: r.text, why: r.why,
    pass: labCheck(lab, d, r.check),
  }));
  const must = results.filter(r => r.kind === "must");
  const trap = results.filter(r => r.kind === "trap");
  const trapTriggered = trap.filter(r => !r.pass);
  return {
    results, must, trap,
    mustPassed: must.filter(r => r.pass).length,
    mustTotal: must.length,
    trapTriggered,
    passed: must.every(r => r.pass) && trapTriggered.length === 0,
  };
}


// Lab kiến trúc v2 — toàn bộ logic (browser, không module). Dùng globals của engine:
// ROUTES, S, save, $, $$, esc, md, toast, router, LESSONS, BANK, DOMAINS, EXAM, todayISO, byTask.
// Grader thuần nằm ở grade.js (labGrade, labCombine, LAB_NODE_W, LAB_NODE_H).

/* ── helpers chung ── */
const labClamp = (v, a, b) => Math.min(Math.max(v, a), b);
const labCssEsc = s => (window.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/[^a-zA-Z0-9_-]/g, c => "\\" + c);
const labLevel = l => ({ 1: "Cơ bản", 2: "Vừa", 3: "Khó" }[l] || "Cơ bản");
// câu đầu = tới dấu câu theo sau là khoảng trắng (không cắt ở "shop.example.com")
const labFirstSentence = s => { const m = (s || "").match(/^.*?[.!?](?=\s|$)/); return (m ? m[0] : s || "").trim(); };

// màn hẹp (điện thoại dọc, hoặc điện thoại xoay ngang): khung vẽ kéo/chụm được, có chế độ toàn màn hình. Khớp @media trong lab.css.
const LAB_NARROW_MQ = "(max-width: 860px), (max-height: 520px) and (pointer: coarse)";
const labIsNarrow = () => window.matchMedia(LAB_NARROW_MQ).matches;
const LAB_ZOOM_MAX = 2.5;

/* ── state (S.lab2) ── */
let lab2Timer = null;
function lab2state() { return S.lab2 || (S.lab2 = {}); }
function lab2get(id) {
  const st = lab2state();
  if (!st[id]) st[id] = { nodes: [], edges: [], checked: false, passed: false, hints: 0, solved: false, updated: todayISO() };
  return st[id];
}
function lab2peek(id) { return lab2state()[id]; }
function lab2save() {
  clearTimeout(lab2Timer);
  lab2Timer = setTimeout(() => { if (ctx && ctx.st) ctx.st.updated = todayISO(); save(); }, 300);
}

/* ── ngữ cảnh workbench (mỗi lúc một lab) ── */
let ctx = null;
let palSuppress = false;

function labOrder() { return LABS.slice().sort((a, b) => a.domain - b.domain || byTask(a.task, b.task)); }
function nextLab(id) { const o = labOrder(); const i = o.findIndex(l => l.id === id); return i >= 0 ? o[i + 1] : null; }

function labStatusChip(l) {
  const st = lab2peek(l.id);
  if (st && st.passed) return st.solved ? `<span class="chip ok">Đạt · đã xem lời giải</span>` : `<span class="chip ok">Đạt</span>`;
  if (st && (st.nodes.length || st.edges.length || st.checked)) return `<span class="chip acc">Đang dựng</span>`;
  return `<span class="chip idle">Chưa làm</span>`;
}

/* ═══════════════════════════════════════ ROUTE: #/labs (danh sách) */
ROUTES["labs"] = function (w, rest) {
  if (rest && rest[0]) return labWorkbench(w, rest[0]);
  labList(w);
};

/* chuyển route cũ #/lab/<id> sang #/labs/<id> */
ROUTES["lab"] = function (w, [id]) { location.hash = "#/labs/" + (id || ""); };

function labList(w) {
  const passed = LABS.filter(l => { const st = lab2peek(l.id); return st && st.passed; }).length;
  const chip = passed === LABS.length
    ? `<span class="chip ok">Đạt ${passed}/${LABS.length}</span>`
    : `<span class="chip acc">Đạt ${passed}/${LABS.length}</span>`;
  const next = LABS.find(l => !(lab2peek(l.id) && lab2peek(l.id).passed));
  const nextup = next
    ? `<div class="card nextup"><div class="what"><span class="label">Lab tiếp theo</span><b>${esc(next.title)}</b>
        <span class="small muted">${esc(labFirstSentence(next.story))}</span></div>
        <a class="btn primary" href="#/labs/${esc(next.id)}">Mở lab</a></div>`
    : `<div class="card nextup"><div class="what"><b>Đã đạt hết ${LABS.length} lab</b>
        <span class="small muted">Bước tiếp theo: luyện đề để củng cố kiến thức.</span></div>
        <a class="btn primary" href="#/sets">Vào Luyện đề</a></div>`;
  const groups = Object.entries(DOMAINS).map(([d, m]) => {
    const labs = LABS.filter(l => l.domain === +d);
    if (!labs.length) return "";
    return `<section class="ldom">
      <div class="ldom-h"><span class="tag" style="color:var(--d${d})">D${d}</span><h2>${esc(m.name)}</h2></div>
      <div class="card" style="padding:0">${labs.map(labRow).join("")}</div></section>`;
  }).join("");
  w.innerHTML = `
    <div class="page-head">
      <div><h1>Lab kiến trúc</h1>
        <div class="sub">Tự ghép các thành phần Terraform cho từng tình huống, bấm Kiểm tra để biết đúng sai và vì sao. Không chạy Terraform thật, không cần tài khoản.</div></div>
      ${LABS.length ? chip : ""}
    </div>
    ${LABS.length ? nextup + groups : `<div class="card empty"><div class="big">Chưa có lab cho đề này</div>
      <p class="small">Lab kiến trúc sẽ có trong bản cập nhật tới.</p></div>`}`;
}

function labRow(l) {
  return `<a class="lrow" href="#/labs/${esc(l.id)}">
    <span class="tk">${esc(l.task)}</span>
    <div><div class="tt">${esc(l.title)}</div><div class="gd">${esc(labFirstSentence(l.story))}</div></div>
    <span class="lb-lchips"><span class="chip idle">${labLevel(l.level)}</span><span class="chip idle">~${l.minutes} phút</span>${labStatusChip(l)}</span>
  </a>`;
}

/* ═══════════════════════════════════════ thẻ lab trong bài học */
function labLessonCard(task) {
  const labs = LABS.filter(l => l.task === task);
  if (!labs.length) return "";
  return `<section class="card lpractice lpart" id="labcard">
    <h3>Lab của bài này</h3>
    ${labs.map(l => `<div class="lb-lesson-row">
      <div class="tt">${esc(l.title)}</div>
      <span class="chip idle">${labLevel(l.level)}</span>
      ${labStatusChip(l)}
      <a class="btn sm" href="#/labs/${esc(l.id)}">Mở lab</a>
    </div>`).join("")}
  </section>`;
}

/* ═══════════════════════════════════════ ROUTE: #/labs/<id> (workbench) */
function labWorkbench(w, id) {
  const lab = LABS.find(l => l.id === id);
  if (!lab) {
    w.innerHTML = `<div class="card empty"><div class="big">Không tìm thấy lab</div>
      <a class="btn" href="#/labs" style="margin-top:12px">Về danh sách lab</a></div>`;
    return;
  }
  w.classList.add("lab2");
  document.documentElement.classList.remove("lb-noscroll");
  ctx = {
    lab, w, st: lab2get(id),
    sel: null, wiring: null, wire: null,
    showSolution: false, result: null,
    solutionArm: 0, resetArm: 0, _drag: null,
    view: null, focus: false, sheet: false, _pts: new Map(), _pinch: null,
  };
  bindDelegation(w);
  render();
}

function paletteItem(id) { return (ctx.lab.palette || []).find(p => p.id === id); }
function nodeIsFixed(id) { return (ctx.lab.fixed || []).some(f => f.id === id); }
function nodeName(id) {
  const f = (ctx.lab.fixed || []).find(x => x.id === id);
  if (f) return f.label;
  const p = paletteItem(id);
  if (p) return (LAB_SERVICES[p.svc] || {}).name || id;
  return id;
}
function allNodes() {
  const fixed = (ctx.lab.fixed || []).map(f => ({ id: f.id, svc: f.svc, label: f.label, x: f.x, y: f.y, fixed: true, cfg: {} }));
  const learner = ctx.st.nodes.map(n => {
    const p = paletteItem(n.id) || {};
    return { id: n.id, svc: p.svc, x: n.x, y: n.y, fixed: false, cfg: n.cfg || {} };
  });
  return [...fixed, ...learner];
}
function nodeMap() { const m = {}; allNodes().forEach(n => m[n.id] = n); return m; }
function fullDrawing() { return labCombine(ctx.lab, { nodes: ctx.st.nodes, edges: ctx.st.edges }); }

/* ── render ── */
function render() {
  buildSkeleton();
  const svg = $("#lbSvg", ctx.w);
  svg.addEventListener("pointerdown", onSvgDown);
  svg.addEventListener("pointermove", onSvgMove);
  svg.addEventListener("pointerup", onSvgUp);
  svg.addEventListener("pointercancel", onSvgUp);
  refresh();
  const stage = $("#lbStage", ctx.w);
  if (window.ResizeObserver) {
    new ResizeObserver(() => {
      if (ctx.focus && !labIsNarrow()) setFocus(false);
      const r = stageBox();
      const land = !!r && r.width / r.height > 1.3;
      if (ctx._land !== land) { ctx._land = land; ctx.view = null; } // xoay máy → góc nhìn mặc định mới
      applyView();
    }).observe(stage);
  }
  applyView();
}

function buildSkeleton() {
  const { lab } = ctx;
  const narrow = labIsNarrow();
  const storyHTML = narrow
    ? `<details class="lb-details lb-story" open><summary>Tình huống</summary><p class="small muted">${esc(lab.story)}</p></details>`
    : `<div class="card lb-story"><h3>Tình huống</h3><p class="small muted">${esc(lab.story)}</p></div>`;
  const reqWrap = narrow
    ? `<details class="lb-details lb-req" open><summary>Yêu cầu</summary><ul class="lb-req" id="lbReqList"></ul></details>`
    : `<div class="card lb-req"><h3>Yêu cầu</h3><ul class="lb-req" id="lbReqList"></ul></div>`;
  const toolbar = `
    <button class="btn lb-btn-hint" data-lbact="hint">Gợi ý 0/3</button>
    <button class="btn lb-btn-solution" data-lbact="solution">Xem lời giải</button>
    <button class="btn ghost lb-btn-reset" data-lbact="reset">Làm lại</button>
    <button class="btn primary lb-btn-check" data-lbact="check">Kiểm tra</button>`;
  // màn hẹp: thanh đáy khi cuộn trang, hàng nút trong chế độ toàn màn hình (cùng class nên renderToolbars cập nhật cả hai)
  const actions = `
      <button class="btn sm lb-btn-hint" data-lbact="hint">Gợi ý 0/3</button>
      <button class="btn sm lb-btn-solution" data-lbact="solution">Xem lời giải</button>
      <button class="btn sm ghost lb-btn-reset" data-lbact="reset">Làm lại</button>
      <span class="spacer"></span>
      <button class="btn primary sm lb-btn-check" data-lbact="check">Kiểm tra</button>`;
  const bottom = `<div class="lb-bottombar">${actions}</div>`;
  ctx.w.innerHTML = `
    <div class="lb-head">
      <div class="al-crumb"><a href="#/labs">Lab kiến trúc</a> / D${lab.domain} · ${esc(DOMAINS[lab.domain].name)}</div>
      <div class="lb-headrow">
        <h1>${esc(lab.title)}</h1>
        <div class="lb-tools">${toolbar}</div>
      </div>
      <div class="lb-chips">
        <span class="label">Mục tiêu ${esc(lab.task)}</span>
        <span class="chip idle">${labLevel(lab.level)}</span>
        <span class="chip idle">~${lab.minutes} phút</span>
      </div>
    </div>
    ${bottom}
    <div class="lb-backdrop" data-lbact="sheet"></div>
    <div class="lb-grid">
      <aside class="lb-side">
        <div class="lb-sheethead"><b>Tình huống và yêu cầu</b><button class="btn sm" data-lbact="sheet">Đóng</button></div>
        ${storyHTML}
        ${reqWrap}
        <div class="lb-sideb" id="lbSideDyn"></div>
      </aside>
      <section class="lb-main">
        <div class="lb-fbar">
          <button class="btn sm" data-lbact="focus">Thoát</button>
          <span class="lb-ftitle">${esc(lab.title)}</span>
          <button class="btn sm" data-lbact="sheet">Yêu cầu<span id="lbFScore"></span></button>
        </div>
        <div class="lb-palette" id="lbPalette"></div>
        <div class="lb-sel" id="lbSel"></div>
        <div class="lb-stage" id="lbStage">${svgSkeleton()}
          <button class="btn sm lb-focusbtn" data-lbact="focus">Toàn màn hình</button>
          <div class="lb-zoom">
            <button class="lb-zbtn" data-lbact="zin" aria-label="Phóng to">+</button>
            <button class="lb-zbtn" data-lbact="zout" aria-label="Thu nhỏ">−</button>
            <button class="lb-zbtn lb-zfit" data-lbact="zfit">Toàn cảnh</button>
          </div>
        </div>
        <div class="lb-factions">${actions}</div>
        <div id="lbBelow"></div>
      </section>
    </div>`;
}

function refresh() {
  ctx.result = labGrade(ctx.lab, fullDrawing());
  if (ctx.st.checked) ctx.st.passed = ctx.result.passed;
  renderToolbars();
  renderPalette();
  renderReq();
  renderSel();
  renderSideDyn();
  renderNodes();
  renderEdges();
  renderOverlay();
}

function renderToolbars() {
  const hintLabel = `Gợi ý ${ctx.st.hints}/3`;
  const solLabel = ctx.solutionArm ? "Bấm lần nữa để xem lời giải" : (ctx.showSolution ? "Ẩn lời giải" : "Xem lời giải");
  const resetLabel = ctx.resetArm ? "Bấm lần nữa để xóa bài dựng" : "Làm lại";
  const set = (sel, txt, disabled) => $$(sel, ctx.w).forEach(b => { b.textContent = txt; b.disabled = !!disabled; });
  set(".lb-btn-hint", hintLabel, ctx.st.hints >= 3);
  set(".lb-btn-solution", solLabel, false);
  set(".lb-btn-reset", resetLabel, false);
  const fs = $("#lbFScore", ctx.w);
  if (fs) fs.textContent = ctx.st.checked && ctx.result ? ` · ${ctx.result.mustPassed}/${ctx.result.mustTotal}` : "";
}

/* ── palette ── */
function groupPalette(lab) {
  const groups = LAB_CAT_ORDER.map(cat => ({ cat, label: LAB_CAT_LABEL[cat], items: [] }));
  const byCat = {};
  groups.forEach(g => byCat[g.cat] = g);
  (lab.palette || []).forEach(p => {
    const svc = LAB_SERVICES[p.svc] || {};
    const cat = svc.cat || "sec";
    const g = byCat[cat] || (byCat[cat] = { cat, label: cat, items: [] });
    g.items.push(p);
  });
  return groups.filter(g => g.items.length);
}

function renderPalette() {
  const el = $("#lbPalette", ctx.w);
  if (!el) return;
  const placed = new Set(ctx.st.nodes.map(n => n.id));
  el.innerHTML = groupPalette(ctx.lab).map(g => `
    <div class="lb-pgroup">
      <span class="lb-ptitle">${esc(g.label)}</span>
      <div class="lb-prow">
        ${g.items.map(p => {
          const svc = LAB_SERVICES[p.svc] || {};
          const isPlaced = placed.has(p.id);
          return `<button class="lb-pbtn lb-cat-${esc(svc.cat || "sec")}${isPlaced ? " placed" : ""}" data-lbact="pal" data-lbid="${esc(p.id)}" aria-pressed="${isPlaced}">
            <span class="lb-pg">${esc(svc.glyph || "?")}</span>
            <span class="lb-pn">${esc(svc.name || p.id)}</span>
            ${p.sub && ctx.lab.palette.filter(x => x.svc === p.svc).length > 1 ? `<span class="lb-ps">${esc(p.sub)}</span>` : ""}
            ${isPlaced ? `<span class="lb-pd">Đã đặt</span>` : ""}
          </button>`;
        }).join("")}
      </div>
    </div>`).join("");
}

/* ── yêu cầu / kết quả / gợi ý ── */
function reqHTML() {
  const g = ctx.result;
  return ctx.lab.rubric.filter(r => r.kind === "must").map(r => {
    if (!ctx.st.checked) return `<li class="lb-req-pend"><span class="lb-req-mark">○</span><span>${esc(r.text)}</span></li>`;
    const pass = g ? (g.results.find(x => x.id === r.id) || {}).pass : false;
    return `<li class="${pass ? "lb-req-ok" : "lb-req-bad"}"><span class="lb-req-mark">${pass ? "✓" : "✗"}</span><span>${esc(r.text)}</span></li>`;
  }).join("");
}
function renderReq() { const el = $("#lbReqList", ctx.w); if (el) el.innerHTML = reqHTML(); }

function refsHTML(lab) {
  if (!lab.refs || !lab.refs.length) return "";
  return `<div class="lb-refs">${lab.refs.map(r => `<a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.t)}</a>`).join("")}</div>`;
}

function resultsCard() {
  const { lab } = ctx;
  const g = ctx.result || { mustPassed: 0, mustTotal: 0, passed: false, trapTriggered: [], must: [] };
  let html = `<div class="card lb-result" id="lbResult">
    <h3>Kết quả</h3><div class="lb-score">${g.mustPassed}/${g.mustTotal} yêu cầu</div>
    <div class="row">${g.passed ? `<span class="chip ok">Đạt</span>` : `<span class="chip bad">Chưa đạt</span>`}</div>`;
  if (!g.passed) {
    const fails = g.must.filter(r => !r.pass).map(r =>
      `<div class="lb-fail"><b>${esc(r.text)}</b><div class="lb-why">${md(r.why)}</div><a href="#/learn/${esc(lab.task)}">Đọc bài ${esc(lab.task)}</a></div>`).join("");
    const traps = g.trapTriggered.map(t =>
      `<div class="note trap"><span class="note-label">Bẫy hay gặp</span><b>Bẫy: ${esc(t.text)}</b><div class="lb-why">${md(t.why)}</div></div>`).join("");
    html += `<div class="lb-fails">${fails}${traps}</div>`;
  } else {
    html += `<div class="note tip">Đạt. ${ctx.focus ? "Bấm Thoát để đọc" : "Đọc"} phần giải thích dưới khung vẽ để chắc lý do.</div>`;
  }
  html += `</div>`;
  return html;
}

function hintHTML() {
  if (!ctx.st.hints) return "";
  const shown = ctx.lab.hints.slice(0, ctx.st.hints).map((h, i) => `<div class="lb-hint"><span class="lb-hintn">${i + 1}</span><span>${esc(h)}</span></div>`).join("");
  return `<div class="card lb-hints"><h3>Gợi ý</h3>${shown}</div>`;
}

function renderSideDyn() {
  const el = $("#lbSideDyn", ctx.w);
  if (!el) return;
  let html = "";
  if (ctx.st.checked) html += resultsCard();
  html += hintHTML();
  el.innerHTML = html;
  // giải thích dài đặt dưới khung vẽ (cột rộng), cạnh lớp so sánh lời giải
  const below = $("#lbBelow", ctx.w);
  if (!below) return;
  const passed = ctx.st.checked && ctx.result && ctx.result.passed;
  if (!ctx.showSolution && !passed) { below.innerHTML = ""; return; }
  const legend = ctx.showSolution
    ? `<p class="small muted lb-legend"><span class="lb-lg ok"></span>khối, mũi tên còn thiếu <span class="lb-lg bad"></span>khối, mũi tên thừa so với lời giải</p>` : "";
  below.innerHTML = `<div class="card lb-below"><h3>${ctx.showSolution ? "Lời giải" : "Giải thích"}</h3>${legend}
    <div class="lb-explain">${md(ctx.lab.explain)}</div>${refsHTML(ctx.lab)}
    ${ctx.showSolution ? `<button class="btn lb-apply" data-lbact="apply">Dựng lại theo lời giải</button>` : ""}</div>`;
}

/* ── thanh chọn + hướng dẫn ── */
function guidanceHTML() {
  const { lab, st } = ctx;
  if (!st.nodes.length) return "Bắt đầu: bấm một thành phần ở thanh trên để đặt vào khung, rồi kéo tới đúng vùng.";
  if (!st.edges.length) return "Nối mũi tên: chọn một khối rồi bấm Nối mũi tên, hoặc kéo từ chấm tròn bên phải khối đang chọn sang khối khác.";
  if (!st.checked) return "Xong thì bấm Kiểm tra. Chọn một khối để chỉnh cấu hình.";
  const g = ctx.result || { mustPassed: 0, mustTotal: 0, passed: false };
  if (g.passed) {
    const nx = nextLab(lab.id);
    return `<span>Đạt. Có thể thử lab tiếp theo.</span>${nx ? ` <a href="#/labs/${esc(nx.id)}">Mở ${esc(nx.title)}</a>` : ""}`;
  }
  if (g.mustPassed === g.mustTotal) return `Đủ yêu cầu nhưng còn ${g.trapTriggered.length} lỗi bẫy — xem phần Kết quả, sửa rồi bấm Kiểm tra lại.`;
  return `Còn ${g.mustTotal - g.mustPassed} yêu cầu chưa đạt — xem phần Kết quả.`;
}

function nodeLabelOf(n) { return n.label || (LAB_SERVICES[n.svc] ? LAB_SERVICES[n.svc].name : n.id); }

function optControl(id, o, cfg) {
  const cur = cfg[o.key] !== undefined ? cfg[o.key] : o.def;
  if (o.type === "toggle") {
    return `<label class="lb-opt"><input type="checkbox" data-opt="${esc(id)}" data-key="${esc(o.key)}" ${cur ? "checked" : ""}><span>${esc(o.label)}</span></label>`;
  }
  return `<label class="lb-opt"><span>${esc(o.label)}</span><select data-opt="${esc(id)}" data-key="${esc(o.key)}">${o.choices.map(c => `<option value="${esc(c.v)}" ${String(c.v) === String(cur) ? "selected" : ""}>${esc(c.t)}</option>`).join("")}</select></label>`;
}

function selHTML() {
  if (ctx.wiring) {
    return `<span class="lb-guide">Bấm khối đích để nối mũi tên từ <b>${esc(nodeName(ctx.wiring.from))}</b></span>
      <span class="spacer"></span>
      <button class="btn sm" data-lbact="cancelwire">Hủy <kbd>Esc</kbd></button>`;
  }
  if (ctx.sel && ctx.sel.type === "node") {
    const n = allNodes().find(x => x.id === ctx.sel.id);
    if (!n) { ctx.sel = null; return `<span class="lb-guide">${guidanceHTML()}</span>`; }
    const pitem = paletteItem(n.id);
    const opts = pitem && pitem.opts || [];
    const cfg = n.cfg || {};
    return `
      <span class="lb-sel-name">${esc(nodeLabelOf(n))}</span>
      ${opts.map(o => optControl(n.id, o, cfg)).join("")}
      <span class="spacer"></span>
      <button class="btn sm" data-lbact="connect" data-lbid="${esc(n.id)}">Nối mũi tên <kbd>N</kbd></button>
      ${!n.fixed ? `<button class="btn sm danger" data-lbact="del" data-lbid="${esc(n.id)}">Xóa</button>` : ""}`;
  }
  if (ctx.sel && ctx.sel.type === "edge") {
    const e = ctx.sel;
    return `<span class="lb-sel-name">${esc(nodeName(e.a))} → ${esc(nodeName(e.b))}</span>
      <span class="spacer"></span>
      <button class="btn sm" data-lbact="reverse" data-lbid="${esc(e.a)}→${esc(e.b)}">Đảo chiều</button>
      <button class="btn sm danger" data-lbact="deledge" data-lbid="${esc(e.a)}→${esc(e.b)}">Xóa</button>`;
  }
  return `<span class="lb-guide">${guidanceHTML()}</span>`;
}
function renderSel() { const el = $("#lbSel", ctx.w); if (el) el.innerHTML = selHTML(); }

/* ── SVG ── */
function markers() {
  return `<marker id="lbArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="lb-m-n" d="M0 0 10 5 0 10z"/></marker>
    <marker id="lbArrAcc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="lb-m-acc" d="M0 0 10 5 0 10z"/></marker>
    <marker id="lbArrOk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="lb-m-ok" d="M0 0 10 5 0 10z"/></marker>
    <marker id="lbArrBad" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="lb-m-bad" d="M0 0 10 5 0 10z"/></marker>`;
}
function zoneHTML(z) {
  return `<g class="lb-zone ${esc(z.kind)}" data-zone="${esc(z.id)}">
    <rect class="lb-zr" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="10"/>
    <text class="lb-zl" x="${z.x + 12}" y="${z.y + 20}">${esc(z.label)}</text>
  </g>`;
}
function svgSkeleton() {
  return `<svg class="lb-svg" id="lbSvg" viewBox="0 0 1000 600" role="img" aria-label="Khung dựng lab">
    <defs>
      <pattern id="lbDots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" class="lb-dot"/></pattern>
      <clipPath id="lbClip"><rect x="0" y="0" width="150" height="56" rx="8"/></clipPath>
      ${markers()}
    </defs>
    <rect class="lb-paperbg" x="0" y="0" width="1000" height="600"/>
    <rect class="lb-paperdots" x="0" y="0" width="1000" height="600" fill="url(#lbDots)"/>
    <g class="lb-zones">${ctx.lab.zones.map(zoneHTML).join("")}</g>
    <g class="lb-edges" id="lbEdges"></g>
    <g class="lb-nodes" id="lbNodes"></g>
    <g class="lb-overlay" id="lbOverlay"></g>
  <\/svg>`;
}

function nodeHTML(n) {
  const svc = LAB_SERVICES[n.svc] || {};
  const cat = svc.cat || "sec";
  const pitem = paletteItem(n.id);
  const name = n.label || svc.name || n.id;
  const sub = pitem ? pitem.sub : "";
  const hasOptDiff = pitem && (pitem.opts || []).some(o => (n.cfg[o.key] !== undefined ? n.cfg[o.key] : o.def) !== o.def);
  const sel = ctx.sel && ctx.sel.type === "node" && ctx.sel.id === n.id;
  const wiring = ctx.wiring && ctx.wiring.from === n.id;
  const cls = ["lb-node", "lb-cat-" + cat, n.fixed ? "fixed" : "", sel ? "sel" : "", wiring ? "wiring" : ""].filter(Boolean).join(" ");
  return `<g class="${cls}" data-nid="${esc(n.id)}" transform="translate(${n.x},${n.y})">
    <rect class="lb-nsh" x="0" y="2" width="150" height="56" rx="8"/>
    <rect class="lb-nbox" x="0" y="0" width="150" height="56" rx="8"/>
    <rect class="lb-nbar" x="0" y="0" width="5" height="56" clip-path="url(#lbClip)"/>
    <rect class="lb-ntile" x="12" y="14" width="28" height="28" rx="6"/>
    <text class="lb-nglyph" x="26" y="31.5" text-anchor="middle">${esc(svc.glyph || "?")}</text>
    <text class="lb-nlabel" x="48" y="${sub ? 25 : 32}">${esc(name)}</text>
    ${sub ? `<text class="lb-nsub" x="48" y="41">${esc(sub)}</text>` : ""}
    ${hasOptDiff ? `<circle class="lb-nbadge" cx="143" cy="7" r="3.5"/>` : ""}
    <rect class="lb-nsel" x="-4" y="-4" width="158" height="64" rx="11"/>
    <rect class="lb-nwire" x="-4" y="-4" width="158" height="64" rx="11"/>
    <circle class="lb-nport" cx="150" cy="28" r="6"/>
    <circle class="lb-nporthit" cx="150" cy="28" r="15"/>
  </g>`;
}
function renderNodes() {
  const g = $("#lbNodes", ctx.w);
  if (!g) return;
  g.innerHTML = allNodes().map(nodeHTML).join("");
  $$(".lb-nlabel", g).forEach(t => fitText(t, 95, [12, 11]));
  $$(".lb-nsub", g).forEach(t => fitText(t, 95, [10.5]));
}
// thu nhỏ chữ theo từng bậc trước, hết bậc mà vẫn tràn mới cắt "…"
function fitText(el, maxW, sizes = []) {
  const full = el.textContent;
  for (const fs of sizes) {
    if (el.getComputedTextLength() <= maxW) return;
    el.style.fontSize = fs + "px";
  }
  if (el.getComputedTextLength() <= maxW) return;
  let lo = 0, hi = full.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    el.textContent = full.slice(0, mid) + "…";
    if (el.getComputedTextLength() <= maxW) lo = mid; else hi = mid - 1;
  }
  el.textContent = full.slice(0, lo) + "…";
}

function clipToRect(from, to, r) {
  const dx = to.x - from.x, dy = to.y - from.y;
  if (dx === 0 && dy === 0) return { x: r.x + LAB_NODE_W / 2, y: r.y + LAB_NODE_H / 2 };
  let t = Infinity;
  if (dx !== 0) { const tx = (dx > 0 ? r.x + LAB_NODE_W - from.x : r.x - from.x) / dx; if (tx > 0) t = Math.min(t, tx); }
  if (dy !== 0) { const ty = (dy > 0 ? r.y + LAB_NODE_H - from.y : r.y - from.y) / dy; if (ty > 0) t = Math.min(t, ty); }
  return { x: from.x + dx * t, y: from.y + dy * t };
}
function edgePoints(a, b) {
  const ac = { x: a.x + LAB_NODE_W / 2, y: a.y + LAB_NODE_H / 2 };
  const bc = { x: b.x + LAB_NODE_W / 2, y: b.y + LAB_NODE_H / 2 };
  const s = clipToRect(ac, bc, a), e2 = clipToRect(bc, ac, b);
  return { x1: s.x, y1: s.y, x2: e2.x, y2: e2.y };
}

function renderEdges() {
  const g = $("#lbEdges", ctx.w);
  if (!g) return;
  const map = nodeMap();
  g.innerHTML = ctx.st.edges.map(([a, b]) => {
    const na = map[a], nb = map[b];
    if (!na || !nb) return "";
    const p = edgePoints(na, nb);
    const sel = ctx.sel && ctx.sel.type === "edge" && ctx.sel.a === a && ctx.sel.b === b;
    return `<line class="lb-edge ${sel ? "sel" : ""}" x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" marker-end="url(#${sel ? "lbArrAcc" : "lbArr"})"/>
      <line class="lb-edge-hit" data-edge="${esc(a)}→${esc(b)}" x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}"/>`;
  }).join("");
}

function ghostNode(id, x, y) {
  return `<g class="lb-ghost" transform="translate(${x},${y})">
    <rect class="lb-ghost-box" x="0" y="0" width="150" height="56" rx="8"/>
    <text class="lb-ghost-label" x="75" y="28" text-anchor="middle">${esc(nodeName(id))}</text>
  </g>`;
}

function renderOverlay() {
  const g = $("#lbOverlay", ctx.w);
  if (!g) return;
  let out = "";
  const map = nodeMap();
  if (ctx.showSolution) {
    const sol = ctx.lab.solution;
    const solNodes = sol.nodes || [];
    const solEdges = sol.edges || [];
    const allPos = { ...map };
    solNodes.forEach(n => { if (!allPos[n.id]) { allPos[n.id] = n; out += ghostNode(n.id, n.x, n.y); } });
    const solIds = new Set(solNodes.map(n => n.id));
    ctx.st.nodes.forEach(n => {
      if (!solIds.has(n.id)) out += `<rect class="lb-extra-box" x="${n.x - 4}" y="${n.y - 4}" width="${LAB_NODE_W + 8}" height="${LAB_NODE_H + 8}" rx="11"/>`;
    });
    const learnerEdgeSet = new Set(ctx.st.edges.map(e => e[0] + "→" + e[1]));
    const solEdgeSet = new Set(solEdges.map(e => e[0] + "→" + e[1]));
    solEdges.forEach(([a, b]) => {
      const na = allPos[a], nb = allPos[b];
      if (!na || !nb) return;
      if (!learnerEdgeSet.has(a + "→" + b)) {
        const p = edgePoints(na, nb);
        out += `<line class="lb-edge miss" x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" marker-end="url(#lbArrOk)"/>`;
      }
    });
    ctx.st.edges.forEach(([a, b]) => {
      if (!solEdgeSet.has(a + "→" + b)) {
        const na = allPos[a], nb = allPos[b];
        if (!na || !nb) return;
        const p = edgePoints(na, nb);
        out += `<line class="lb-edge extra" x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" marker-end="url(#lbArrBad)"/>`;
      }
    });
  }
  if (ctx.wire && ctx.wire.from) {
    const na = map[ctx.wire.from];
    if (na) {
      const to = ctx.wire.to || { x: na.x + LAB_NODE_W / 2, y: na.y + LAB_NODE_H / 2 };
      const from = { x: na.x + LAB_NODE_W / 2, y: na.y + LAB_NODE_H / 2 };
      const p = clipToRect(from, to, na);
      out += `<line class="lb-wire" x1="${p.x}" y1="${p.y}" x2="${to.x}" y2="${to.y}"/>`;
    }
  }
  g.innerHTML = out;
}

/* ── màn hẹp: góc nhìn khung vẽ (kéo, chụm phóng to, toàn màn hình) ──
   ctx.view = { x, y, s }: góc trên trái vùng đang xem (đơn vị sơ đồ) và số px màn hình cho 1 đơn vị.
   Màn rộng giữ nguyên viewBox 0 0 1000 600 (ctx.view = null). */
function stageBox() { const s = ctx && $("#lbStage", ctx.w); return s ? s.getBoundingClientRect() : null; }
function fitScale(r) { return Math.min(r.width / 1000, r.height / 600); }
function defaultView(r) {
  const fit = fitScale(r);
  // khung ngang (xoay máy, toàn màn hình): thấy cả sơ đồ; khung dọc: vừa chiều cao để chữ đủ đọc, kéo ngang xem tiếp
  const s = r.width / r.height > 1.3 ? fit : Math.max(fit, Math.min(1, r.height / 600));
  return { x: 0, y: 0, s };
}
function applyView() {
  const svg = ctx && $("#lbSvg", ctx.w);
  if (!svg) return;
  if (!labIsNarrow()) { ctx.view = null; svg.setAttribute("viewBox", "0 0 1000 600"); return; }
  const r = stageBox();
  if (!r || !r.width || !r.height) return;
  if (!ctx.view) ctx.view = defaultView(r);
  const v = ctx.view;
  v.s = labClamp(v.s, fitScale(r), LAB_ZOOM_MAX);
  const vw = r.width / v.s, vh = r.height / v.s;
  v.x = vw >= 1000 ? (1000 - vw) / 2 : labClamp(v.x, 0, 1000 - vw);
  v.y = vh >= 600 ? (600 - vh) / 2 : labClamp(v.y, 0, 600 - vh);
  svg.setAttribute("viewBox", `${v.x} ${v.y} ${vw} ${vh}`);
}
function zoomBy(factor) {
  const r = stageBox();
  if (!r || !ctx.view) return;
  const v = ctx.view, cx = r.width / 2, cy = r.height / 2;
  const ux = v.x + cx / v.s, uy = v.y + cy / v.s;
  v.s = labClamp(v.s * factor, fitScale(r), LAB_ZOOM_MAX);
  v.x = ux - cx / v.s; v.y = uy - cy / v.s;
  applyView();
}
function zoomFit() {
  const r = stageBox();
  if (!r || !ctx.view) return;
  ctx.view = { x: 0, y: 0, s: fitScale(r) };
  applyView();
}
// khối vừa thêm nằm ngoài vùng đang xem thì kéo khung tới nó
function revealNode(id) {
  const r = stageBox(), n = allNodes().find(x => x.id === id);
  if (!r || !ctx.view || !n) return;
  const v = ctx.view, vw = r.width / v.s, vh = r.height / v.s;
  if (n.x >= v.x && n.x + LAB_NODE_W <= v.x + vw && n.y >= v.y && n.y + LAB_NODE_H <= v.y + vh) return;
  v.x = n.x + LAB_NODE_W / 2 - vw / 2;
  v.y = n.y + LAB_NODE_H / 2 - vh / 2;
  applyView();
}
function setFocus(on) {
  ctx.focus = on;
  ctx.w.classList.toggle("lb-focus", on);
  setSheet(false);
  renderSideDyn();
  document.documentElement.classList.toggle("lb-noscroll", on);
  ctx.view = null;
  requestAnimationFrame(applyView);
}
function setSheet(on) { ctx.sheet = on; ctx.w.classList.toggle("lb-sheet-open", on); }
// màn hẹp: kết quả và gợi ý nằm dưới khung vẽ (hoặc trong bảng trượt khi toàn màn hình) → đưa ra trước mắt
function revealSide(selector) {
  if (!labIsNarrow()) return;
  if (ctx.focus) setSheet(true);
  const el = $(selector, ctx.w);
  if (el) el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

/* ── tương tác ── */
// ngón tay đã nhấc trước khi kịp bắt thì setPointerCapture ném lỗi — bỏ qua, các bước sau vẫn chạy
function labCapture(svg, e) { try { svg.setPointerCapture(e.pointerId); } catch (_) {} }
function svgPoint(svg, ev) {
  const m = svg.getScreenCTM().inverse();
  return { x: ev.clientX * m.a + ev.clientY * m.c + m.e, y: ev.clientX * m.b + ev.clientY * m.d + m.f };
}

function onSvgDown(e) {
  if (e.button !== 0) return;
  const svg = e.currentTarget;
  if (ctx.view) { // màn hẹp: theo dõi từng ngón để chụm phóng to
    ctx._pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ctx._pts.size >= 2) { labCapture(svg, e); if (ctx._pts.size === 2) startPinch(); return; }
  }
  if (ctx.wiring) {
    const nodeEl = e.target.closest(".lb-node");
    if (nodeEl) { completeConnect(nodeEl.dataset.nid); return; }
    if (ctx.view) { beginPan(e, svg); return; } // nhấc tay không kéo thì mới hủy nối
    cancelWiring(); refresh(); return;
  }
  const port = e.target.closest(".lb-nport, .lb-nporthit");
  if (port) {
    const nodeEl = e.target.closest(".lb-node");
    beginWireDrag(nodeEl.dataset.nid, e, svg);
    return;
  }
  const nodeEl = e.target.closest(".lb-node");
  if (nodeEl) { beginNodeDrag(nodeEl.dataset.nid, e, svg); return; }
  const edgeEl = e.target.closest(".lb-edge-hit");
  if (edgeEl) {
    const [a, b] = edgeEl.dataset.edge.split("→");
    ctx.sel = { type: "edge", a, b };
    refresh();
    return;
  }
  if (ctx.view) { beginPan(e, svg); return; }
  if (ctx.sel) { ctx.sel = null; refresh(); }
}

function beginPan(e, svg) {
  labCapture(svg, e);
  ctx._drag = { type: "pan", cx: e.clientX, cy: e.clientY, x0: ctx.view.x, y0: ctx.view.y, moved: 0 };
}
function startPinch() {
  const d = ctx._drag;
  ctx._drag = null;
  if (d && d.type === "node") { // ngón thứ hai chạm khi đang kéo khối: trả khối về chỗ cũ
    const n = ctx.st.nodes.find(x => x.id === d.id);
    if (n) { n.x = d.ox; n.y = d.oy; }
  }
  if (ctx.wire) cancelWiring();
  if (d && d.type !== "pan") refresh();
  const [a, b] = [...ctx._pts.values()];
  ctx._pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, s0: ctx.view.s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, x0: ctx.view.x, y0: ctx.view.y };
}

function beginNodeDrag(id, e, svg) {
  const fixed = nodeIsFixed(id);
  const node = fixed ? (ctx.lab.fixed || []).find(f => f.id === id) : ctx.st.nodes.find(n => n.id === id);
  if (!node) return;
  $$(".lb-node", svg).forEach(g => g.classList.toggle("sel", g.dataset.nid === id));
  if (!(ctx.sel && ctx.sel.type === "node" && ctx.sel.id === id)) {
    ctx.sel = { type: "node", id };
    renderSel();
  }
  if (fixed) return; // node cố định: chỉ chọn, không kéo
  const p0 = svgPoint(svg, e);
  labCapture(svg, e);
  ctx._drag = { type: "node", id, el: $('.lb-node[data-nid="' + labCssEsc(id) + '"]', svg), ox: node.x, oy: node.y, p0, moved: 0 };
}

function beginWireDrag(from, e, svg) {
  ctx.wiring = { from };
  ctx.wire = { from, to: svgPoint(svg, e) };
  labCapture(svg, e);
  ctx._drag = { type: "wire", from, moved: 0 };
  $$(".lb-node", svg).forEach(g => g.classList.toggle("wiring", g.dataset.nid === from));
  renderSel();
}

function onSvgMove(e) {
  if (ctx._pts.has(e.pointerId)) ctx._pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ctx._pinch) {
    if (ctx._pts.size < 2) return;
    const [a, b] = [...ctx._pts.values()];
    const p = ctx._pinch, r = stageBox(), v = ctx.view;
    // giữ điểm sơ đồ nằm dưới tâm hai ngón lúc bắt đầu chụm
    const ux = p.x0 + (p.mx - r.left) / p.s0, uy = p.y0 + (p.my - r.top) / p.s0;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    v.s = labClamp(p.s0 * Math.hypot(a.x - b.x, a.y - b.y) / p.d0, fitScale(r), LAB_ZOOM_MAX);
    v.x = ux - (mx - r.left) / v.s;
    v.y = uy - (my - r.top) / v.s;
    applyView();
    return;
  }
  const d = ctx._drag;
  const svg = e.currentTarget;
  if (d && d.type === "pan") {
    d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.cx, e.clientY - d.cy));
    ctx.view.x = d.x0 - (e.clientX - d.cx) / ctx.view.s;
    ctx.view.y = d.y0 - (e.clientY - d.cy) / ctx.view.s;
    applyView();
    return;
  }
  if (d) {
    const p = svgPoint(svg, e);
    if (d.type === "node") {
      const node = ctx.st.nodes.find(n => n.id === d.id);
      const dx = p.x - d.p0.x, dy = p.y - d.p0.y;
      d.moved = Math.max(d.moved, Math.hypot(dx, dy));
      node.x = labClamp(d.ox + dx, 0, 1000 - LAB_NODE_W);
      node.y = labClamp(d.oy + dy, 0, 600 - LAB_NODE_H);
      d.el.setAttribute("transform", `translate(${node.x},${node.y})`);
      renderEdges(); renderOverlay();
    } else if (d.type === "wire") {
      ctx.wire.to = p;
      renderOverlay();
    }
    return;
  }
  if (ctx.wiring) {
    ctx.wire.to = svgPoint(svg, e);
    renderOverlay();
  }
}

function onSvgUp(e) {
  ctx._pts.delete(e.pointerId);
  if (ctx._pinch) { if (ctx._pts.size < 2) ctx._pinch = null; return; } // hết chụm: ngón còn lại không kéo tiếp
  const d = ctx._drag;
  if (!d) return;
  const svg = e.currentTarget;
  if (d.type === "pan") {
    ctx._drag = null;
    if (d.moved < 6) { // chạm nhẹ vùng trống: hủy nối hoặc bỏ chọn
      if (ctx.wiring) { cancelWiring(); refresh(); }
      else if (ctx.sel) { ctx.sel = null; refresh(); }
    }
    return;
  }
  if (d.type === "node") {
    const node = ctx.st.nodes.find(n => n.id === d.id);
    if (d.moved < 4) { node.x = d.ox; node.y = d.oy; }
    ctx._drag = null;
    lab2save();
    refresh();
  } else if (d.type === "wire") {
    const p = svgPoint(svg, e);
    const from = d.from;
    ctx._drag = null;
    const target = nearestNode(p, 30, from);
    ctx.wiring = null; ctx.wire = null;
    if (target && target !== from) addEdge(from, target);
    refresh();
  }
}

function nearestNode(p, maxDist, excludeId) {
  let best = null, bd = maxDist;
  allNodes().forEach(n => {
    if (n.id === excludeId) return;
    const dx = Math.max(n.x - p.x, 0, p.x - (n.x + LAB_NODE_W));
    const dy = Math.max(n.y - p.y, 0, p.y - (n.y + LAB_NODE_H));
    const dist = Math.hypot(dx, dy);
    if (dist <= bd) { bd = dist; best = n.id; }
  });
  return best;
}

/* ── thao tác trạng thái ── */
function paletteClick(id) {
  if (ctx.st.nodes.some(n => n.id === id)) { ctx.sel = { type: "node", id }; refresh(); return; }
  addNode(id);
}
function labZoneFor(cat) {
  const z = ctx.lab.zones || [];
  if (cat === "edge") return z.find(x => x.kind === "edge");
  if (cat === "actor") return z.find(x => x.kind === "internet") || z.find(x => x.kind === "onprem");
  if (cat === "data") return z.find(x => x.kind === "region");
  if (cat === "hybrid") return z.find(x => x.kind === "region") || z.find(x => x.kind === "onprem");
  if (cat === "compute" || cat === "net") return z.find(x => x.kind === "vpc") || z.find(x => x.kind && x.kind.startsWith("subnet"));
  return null;
}
function labFreeSlot(cat) {
  const z = labZoneFor(cat);
  const ox = z ? z.x + 12 : 350;
  const oy = z ? z.y + 32 : 240; // chừa dòng nhãn vùng
  const maxX = z ? z.x + z.w - LAB_NODE_W - 8 : 1000 - LAB_NODE_W;
  const maxY = z ? z.y + z.h - LAB_NODE_H - 8 : 600 - LAB_NODE_H;
  const overlaps = (x, y) => ctx.st.nodes.some(n =>
    Math.abs(n.x - x) < LAB_NODE_W + 10 && Math.abs(n.y - y) < LAB_NODE_H + 10);
  for (let y = oy; y <= maxY; y += 64) {
    for (let x = ox; x <= maxX; x += 160) {
      if (!overlaps(x, y)) return { x, y };
    }
  }
  return { x: ox, y: oy };
}
function addNode(id) {
  const p = paletteItem(id);
  const svc = LAB_SERVICES[p.svc] || {};
  const slot = labFreeSlot(svc.cat);
  ctx.st.nodes.push({ id, x: slot.x, y: slot.y, cfg: {} });
  ctx.sel = { type: "node", id };
  lab2save();
  refresh();
  revealNode(id);
}
function addNodeAt(id, cx, cy) {
  ctx.st.nodes.push({ id, x: labClamp(cx - LAB_NODE_W / 2, 0, 1000 - LAB_NODE_W), y: labClamp(cy - LAB_NODE_H / 2, 0, 600 - LAB_NODE_H), cfg: {} });
  ctx.sel = { type: "node", id };
  lab2save();
  refresh();
}
function addEdge(from, to) {
  if (ctx.st.edges.some(e => e[0] === from && e[1] === to)) { toast("Đã có mũi tên này"); return; }
  ctx.st.edges.push([from, to]);
  lab2save();
}
function deleteNode(id) {
  ctx.st.nodes = ctx.st.nodes.filter(n => n.id !== id);
  ctx.st.edges = ctx.st.edges.filter(e => e[0] !== id && e[1] !== id);
  ctx.sel = null;
  lab2save();
  refresh();
}
function deleteEdge(enc) {
  const [a, b] = enc.split("→");
  ctx.st.edges = ctx.st.edges.filter(e => !(e[0] === a && e[1] === b));
  ctx.sel = null;
  lab2save();
  refresh();
}
function reverseEdge(enc) {
  const [a, b] = enc.split("→");
  const i = ctx.st.edges.findIndex(e => e[0] === a && e[1] === b);
  if (i >= 0) { ctx.st.edges[i] = [b, a]; ctx.sel = { type: "edge", a: b, b: a }; }
  lab2save();
  refresh();
}
function startConnect(id) {
  ctx.wiring = { from: id };
  ctx.sel = { type: "node", id };
  ctx.wire = { from: id, to: null };
  refresh();
}
function completeConnect(targetId) {
  const from = ctx.wiring && ctx.wiring.from;
  if (!from) { cancelWiring(); refresh(); return; }
  if (targetId === from) { cancelWiring(); refresh(); return; }
  addEdge(from, targetId);
  cancelWiring();
  refresh();
}
function cancelWiring() { ctx.wiring = null; ctx.wire = null; }

function check() {
  ctx.st.checked = true;
  lab2save();
  refresh();
  flashResult();
}
function flashResult() {
  const el = $("#lbResult", ctx.w);
  if (!el) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  el.classList.add("lb-flash");
  setTimeout(() => el.classList.remove("lb-flash"), 300);
}
function hint() {
  if (ctx.st.hints >= 3) return;
  ctx.st.hints++;
  lab2save();
  refresh();
}
function solution() {
  if (ctx.solutionArm) {
    clearTimeout(ctx.solutionArm); ctx.solutionArm = 0;
    ctx.showSolution = true; ctx.st.solved = true;
    lab2save(); refresh(); return;
  }
  if (ctx.showSolution) { ctx.showSolution = false; refresh(); return; }
  ctx.solutionArm = setTimeout(() => { ctx.solutionArm = 0; refresh(); }, 4000);
  refresh();
}
function reset() {
  if (ctx.resetArm) { clearTimeout(ctx.resetArm); ctx.resetArm = 0; doReset(); return; }
  ctx.resetArm = setTimeout(() => { ctx.resetArm = 0; refresh(); }, 4000);
  refresh();
}
function doReset() {
  const st = ctx.st;
  st.nodes = []; st.edges = []; st.checked = false; st.passed = false; st.hints = 0;
  ctx.sel = null; ctx.wiring = null; ctx.wire = null; ctx.showSolution = false; ctx.result = null;
  lab2save(); refresh();
}
function applySolution() {
  const sol = ctx.lab.solution;
  ctx.st.nodes = (sol.nodes || []).map(n => ({ id: n.id, x: n.x, y: n.y, cfg: { ...((sol.cfg || {})[n.id] || {}) } }));
  ctx.st.edges = (sol.edges || []).map(e => [e[0], e[1]]);
  ctx.st.solved = true;
  ctx.sel = null;
  lab2save(); refresh();
}

/* ── binding theo sự kiện (delegation trên wrap, bền qua các lần render) ── */
function bindDelegation(w) {
  w.addEventListener("click", e => {
    if (palSuppress) { palSuppress = false; return; }
    const t = e.target.closest("[data-lbact]");
    if (!t) return;
    const a = t.dataset.lbact;
    if (a === "hint") { hint(); revealSide(".lb-hints"); }
    else if (a === "solution") solution();
    else if (a === "check") { check(); revealSide("#lbResult"); }
    else if (a === "focus") setFocus(!ctx.focus);
    else if (a === "sheet") setSheet(!ctx.sheet);
    else if (a === "zin") zoomBy(1.4);
    else if (a === "zout") zoomBy(1 / 1.4);
    else if (a === "zfit") zoomFit();
    else if (a === "cancelwire") { cancelWiring(); refresh(); }
    else if (a === "reset") reset();
    else if (a === "pal") paletteClick(t.dataset.lbid);
    else if (a === "connect") startConnect(t.dataset.lbid);
    else if (a === "del") deleteNode(t.dataset.lbid);
    else if (a === "reverse") reverseEdge(t.dataset.lbid);
    else if (a === "deledge") deleteEdge(t.dataset.lbid);
    else if (a === "apply") applySolution();
  });
  w.addEventListener("change", e => {
    const t = e.target.closest("[data-opt]");
    if (!t) return;
    const id = t.dataset.opt, key = t.dataset.key;
    const n = ctx.st.nodes.find(x => x.id === id);
    if (!n) return;
    n.cfg = n.cfg || {};
    n.cfg[key] = t.type === "checkbox" ? t.checked : t.value;
    lab2save();
    refresh();
  });
  w.addEventListener("pointerdown", e => {
    const b = e.target.closest(".lb-pbtn");
    // cảm ứng: vuốt trên thanh dịch vụ là cuộn thanh, chạm là thêm khối (click) — không kéo thả
    if (!b || e.button !== 0 || e.pointerType === "touch") return;
    const id = b.dataset.lbid;
    if (ctx.st.nodes.some(n => n.id === id)) return;
    const svg = $("#lbSvg", ctx.w);
    const sx = e.clientX, sy = e.clientY;
    let moved = false, ghost = null;
    const move = ev => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
      moved = true;
      if (!ghost) {
        const p = paletteItem(id);
        ghost = document.createElement("div");
        ghost.className = "lb-ghosttag";
        ghost.textContent = (p && LAB_SERVICES[p.svc] && LAB_SERVICES[p.svc].name) || id;
        document.body.appendChild(ghost);
      }
      ghost.style.left = (ev.clientX + 12) + "px";
      ghost.style.top = (ev.clientY + 12) + "px";
    };
    const up = ev => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
      if (ghost) ghost.remove();
      if (moved) {
        palSuppress = true;
        const r = svg.getBoundingClientRect();
        if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) {
          const p = svgPoint(svg, ev);
          addNodeAt(id, p.x, p.y);
        }
      }
    };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
  });
}

// rời trang lab khi đang toàn màn hình: trả lại thanh cuộn trang
window.addEventListener("hashchange", () => document.documentElement.classList.remove("lb-noscroll"));

/* ── bàn phím ── */
document.addEventListener("keydown", e => {
  if (!ctx || !ctx.w || !ctx.w.isConnected) return;
  const tag = (document.activeElement && document.activeElement.tagName) || "";
  const inInput = /^(INPUT|TEXTAREA|SELECT)$/.test(tag);
  if (e.key === "Escape") {
    if (ctx.wiring || ctx.wire) { cancelWiring(); refresh(); return; }
    if (ctx.sel) { ctx.sel = null; refresh(); return; }
    if (ctx.sheet) { setSheet(false); return; }
    if (ctx.focus) { setFocus(false); return; }
    return;
  }
  if (inInput) return;
  if (e.key === "Delete" || e.key === "Backspace") {
    if (ctx.sel && ctx.sel.type === "node") { if (!nodeIsFixed(ctx.sel.id)) deleteNode(ctx.sel.id); return; }
    if (ctx.sel && ctx.sel.type === "edge") { deleteEdge(ctx.sel.a + "→" + ctx.sel.b); return; }
    return;
  }
  if (e.key === "n" || e.key === "N") {
    if (ctx.sel && ctx.sel.type === "node") { startConnect(ctx.sel.id); return; }
  }
});

return { ROUTES, labLessonCard };
},en:function(host){
// Phần đầu của khung lab khi chạy trong trang học: cung cấp đúng những tên mà aws-pro/lab/lab.js cần.
const { S, save, toast, DOMAINS, LABS } = host;
const ROUTES = {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const todayISO = () => new Date().toISOString().slice(0, 10);
// Cùng cú pháp với md() của aws-pro/app.html, bỏ phần bảng vì lab không dùng.
function md(src) {
  if (!src) return "";
  const fences = [];
  src = String(src).replace(/```[^\n]*\n([\s\S]*?)```/g, (m, body) => {
    fences.push(body.replace(/\n+$/, ""));
    return `\n\n FENCE${fences.length - 1} \n\n`;
  });
  const inline = t => esc(t)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  return src.trim().split(/\n{2,}/).map(block => {
    const f = block.trim().match(/^FENCE(\d+)$/);
    if (f) return `<pre><code>${esc(fences[+f[1]])}</code></pre>`;
    if (/^!(tip|trap|note)\s/.test(block)) {
      const k = block.match(/^!(\w+)/)[1];
      const lbl = { tip: "Tip", trap: "Common trap", note: "Note" }[k];
      return `<div class="note ${k === "note" ? "" : k}"><span class="note-label">${lbl}</span>${inline(block.replace(/^!\w+\s/, ""))}</div>`;
    }
    const lines = block.split("\n"), runs = [];
    const isLi = l => /^\s*[-•]\s+/.test(l);
    for (const l of lines) {
      const last = runs[runs.length - 1];
      if (isLi(l)) {
        if (last && last.li) last.items.push(l.replace(/^\s*[-•]\s+/, ""));
        else runs.push({ li: true, items: [l.replace(/^\s*[-•]\s+/, "")] });
      } else if (last && !last.li) last.text.push(l);
      else runs.push({ li: false, text: [l] });
    }
    return runs.map(r => r.li
      ? "<ul>" + r.items.map(t => `<li>${inline(t)}</li>`).join("") + "</ul>"
      : `<p>${inline(r.text.join("\n")).replace(/\n/g, "<br>")}</p>`).join("");
  }).join("");
}

// Danh mục khối của Lab kiến trúc Terraform. Cùng dạng với aws-pro/lab/services.js, thêm `en` khi tên tiếng Việt khác tiếng Anh.
// Tên hiện trong khối 150 × 56 nên giữ khoảng 13 ký tự, dài hơn sẽ bị cắt.
const LAB_SERVICES = {
  engineer:   { name: "Kỹ sư",         en: "Engineer",   glyph: "DEV",  cat: "actor" },
  rootcfg:    { name: "Root module",                     glyph: "ROOT", cat: "code" },
  gitignore:  { name: ".gitignore",                      glyph: "IGN",  cat: "code" },
  lockhcl:    { name: "Lock file",                       glyph: "LCK",  cat: "code" },
  s3backend:  { name: "S3 backend",                      glyph: "BKD",  cat: "state" },
  localback:  { name: "Local backend",                   glyph: "LOC",  cat: "state" },
  s3bucket:   { name: "S3 bucket",                       glyph: "S3",   cat: "state" },
  statefile:  { name: "State file",                      glyph: "TFS",  cat: "state" },
  dynamodb:   { name: "DynamoDB",                        glyph: "DDB",  cat: "state" },
  kms:        { name: "KMS key",                         glyph: "KMS",  cat: "state" },

  /* ── provider và nền tảng ngoài ── */
  awsprov:    { name: "AWS provider",                    glyph: "AWS",  cat: "provider" },
  dnsprov:    { name: "DNS provider",                    glyph: "DNS",  cat: "provider" },
  randprov:   { name: "random provider",                 glyph: "RND",  cat: "provider" },
  provblock:  { name: "provider block",                  glyph: "PRV",  cat: "provider" },
  vaultprov:  { name: "Vault provider",                  glyph: "VLT",  cat: "provider" },
  awsapi:     { name: "API của AWS",   en: "AWS API",    glyph: "API",  cat: "actor" },
  dnsapi:     { name: "API dịch vụ DNS", en: "DNS service API", glyph: "API", cat: "actor" },
  vault:      { name: "Vault",                           glyph: "VLT",  cat: "actor" },
  vpcnet:     { name: "VPC có sẵn",    en: "Existing VPC", glyph: "VPC", cat: "actor" },
  cloudacct:  { name: "Tài khoản cloud", en: "Cloud account", glyph: "CLD", cat: "actor" },

  /* ── code ── */
  reqprov:    { name: "terraform {}",                    glyph: "TF",   cat: "code" },
  script:     { name: "Script",                          glyph: "SH",   cat: "code" },
  vaultdata:  { name: "Vault data",                      glyph: "DAT",  cat: "code" },
  vaulteph:   { name: "Vault ephemeral",                 glyph: "EPH",  cat: "code" },
  datasrc:    { name: "Data source",                     glyph: "DAT",  cat: "code" },
  resblock:   { name: "Resource",                        glyph: "RES",  cat: "code" },
  dbinst:     { name: "DB instance",                     glyph: "DB",   cat: "code" },
  inputvar:   { name: "Biến input",    en: "Input variable", glyph: "VAR", cat: "code" },
  expr:       { name: "Biểu thức",     en: "Expression", glyph: "EXP",  cat: "code" },
  importblk:  { name: "import block",                    glyph: "IMP",  cat: "code" },
  genfile:    { name: "generated.tf",                    glyph: "GEN",  cat: "code" },
  repo:       { name: "Repo Git",                        glyph: "GIT",  cat: "code" },

  /* ── module ── */
  modlocal:   { name: "Module cục bộ", en: "Local module", glyph: "MOD", cat: "module" },
  modreg:     { name: "Module registry",                 glyph: "REG",  cat: "module" },

  /* ── lệnh ── */
  tfcore:     { name: "Terraform",                       glyph: "TF",   cat: "run" },
  tffmt:      { name: "fmt",                             glyph: "FMT",  cat: "run" },
  tfinit:     { name: "init",                            glyph: "INI",  cat: "run" },
  tfvalidate: { name: "validate",                        glyph: "VAL",  cat: "run" },
  tfplan:     { name: "plan",                            glyph: "PLN",  cat: "run" },
  tfapply:    { name: "apply",                           glyph: "APY",  cat: "run" },
  statecmd:   { name: "state list/show",                 glyph: "STA",  cat: "run" },
  staterm:    { name: "state rm",                        glyph: "RM",   cat: "run" },
  cliimport:  { name: "import (CLI)",                    glyph: "CLI",  cat: "run" },
  infra:      { name: "Hạ tầng thật",  en: "Real infrastructure", glyph: "INF", cat: "actor" },

  /* ── HCP Terraform ── */
  hcpproject: { name: "Project",                         glyph: "PRJ",  cat: "hcp" },
  hcpws:      { name: "Workspace",                       glyph: "WS",   cat: "hcp" },
  teamaccess: { name: "Quyền team",    en: "Team access", glyph: "ACC", cat: "hcp" },
  policyset:  { name: "Policy set",                      glyph: "POL",  cat: "hcp" },
  varset:     { name: "Variable set",                    glyph: "VS",   cat: "hcp" },
  privreg:    { name: "Private registry",                glyph: "REG",  cat: "hcp" },
  hcptag:     { name: "Tag",                             glyph: "TAG",  cat: "hcp" },
  runtrigger: { name: "Run trigger",                     glyph: "TRG",  cat: "hcp" },

  /* ── người và công cụ ── */
  team:       { name: "Team",                            glyph: "TEAM", cat: "actor" },
  reviewer:   { name: "Người review",  en: "Reviewer",   glyph: "REV",  cat: "actor" },
  console:    { name: "Console web",   en: "Web console", glyph: "WEB", cat: "actor" },
  editor:     { name: "Text editor",                     glyph: "EDT",  cat: "actor" },
};
const LAB_CAT_ORDER = ["code", "provider", "module", "state", "run", "hcp", "actor"];
const LAB_CAT_LABEL = { code: "Code", provider: "Provider", module: "Module", state: "State", run: "Lệnh", hcp: "HCP Terraform", actor: "Người" };
const LAB_CAT_EN = { run: "Commands", actor: "People" };

// Grader thuần cho Lab kiến trúc v2 (không đụng DOM) — dùng chung cho build.mjs và lab.js.
// labGrade(lab, drawing) trả { results, must, trap, mustPassed, mustTotal, trapTriggered, passed }.
// drawing = { nodes: [{id,x,y,cfg}], edges: [[from,to]] } (đã gộp fixed + learner qua labCombine).
"use strict";

const LAB_NODE_W = 150;
const LAB_NODE_H = 56;

// Gộp node cố định (lab.fixed) với node learner thành một bản vẽ đầy đủ để chấm.
function labCombine(lab, learner) {
  const fixed = (lab.fixed || []).map(f => ({ id: f.id, x: f.x, y: f.y, cfg: {} }));
  return { nodes: [...fixed, ...(learner.nodes || [])], edges: learner.edges || [] };
}

function labNodeAt(d, id) { return d.nodes.find(n => n.id === id); }

function labReachable(d, a, b) {
  if (a === b) return true;
  const seen = new Set([a]);
  const stack = [a];
  while (stack.length) {
    const cur = stack.pop();
    for (const e of d.edges) {
      if (e[0] === cur && !seen.has(e[1])) {
        if (e[1] === b) return true;
        seen.add(e[1]); stack.push(e[1]);
      }
    }
  }
  return false;
}

// Mỗi check có đúng một khoá. Trả true/false theo ngữ pháp ở SPEC mục 4.
function labCheck(lab, d, check) {
  if (!check || typeof check !== "object") return false;
  const key = Object.keys(check)[0];
  const on = id => d.nodes.some(n => n.id === id);
  const hasEdge = (a, b) => d.edges.some(e => e[0] === a && e[1] === b);
  switch (key) {
    case "node": return on(check.node);
    case "absent": return !on(check.absent);
    case "edge": return hasEdge(check.edge[0], check.edge[1]);
    case "noEdge": return !hasEdge(check.noEdge[0], check.noEdge[1]);
    case "path": {
      const [a, b, c] = check.path;
      return labReachable(d, a, b) && labReachable(d, b, c);
    }
    case "cfg": {
      const [id, k, v] = check.cfg;
      const n = labNodeAt(d, id);
      if (!n) return false;
      const p = (lab.palette || []).find(x => x.id === id);
      const o = p && (p.opts || []).find(o => o.key === k);
      const cur = (n.cfg && n.cfg[k] !== undefined) ? n.cfg[k] : (o ? o.def : undefined);
      return cur === v;
    }
    case "inZone": {
      const [id, zid] = check.inZone;
      const n = labNodeAt(d, id);
      if (!n) return false;
      const z = (lab.zones || []).find(x => x.id === zid);
      if (!z) return false;
      const cx = n.x + LAB_NODE_W / 2, cy = n.y + LAB_NODE_H / 2;
      return cx >= z.x && cx <= z.x + z.w && cy >= z.y && cy <= z.y + z.h;
    }
    case "any": return (check.any || []).some(c => labCheck(lab, d, c));
    case "all": return (check.all || []).every(c => labCheck(lab, d, c));
    default: return false;
  }
}

function labGrade(lab, drawing) {
  const d = drawing || { nodes: [], edges: [] };
  const results = (lab.rubric || []).map(r => ({
    id: r.id, kind: r.kind, text: r.text, why: r.why,
    pass: labCheck(lab, d, r.check),
  }));
  const must = results.filter(r => r.kind === "must");
  const trap = results.filter(r => r.kind === "trap");
  const trapTriggered = trap.filter(r => !r.pass);
  return {
    results, must, trap,
    mustPassed: must.filter(r => r.pass).length,
    mustTotal: must.length,
    trapTriggered,
    passed: must.every(r => r.pass) && trapTriggered.length === 0,
  };
}

for (const k in LAB_SERVICES) if (LAB_SERVICES[k].en) LAB_SERVICES[k].name = LAB_SERVICES[k].en;
Object.assign(LAB_CAT_LABEL, LAB_CAT_EN);

// Architecture labs v2 — toàn bộ logic (browser, không module). Dùng globals của engine:
// ROUTES, S, save, $, $$, esc, md, toast, router, LESSONS, BANK, DOMAINS, EXAM, todayISO, byTask.
// Grader thuần nằm ở grade.js (labGrade, labCombine, LAB_NODE_W, LAB_NODE_H).

/* ── helpers chung ── */
const labClamp = (v, a, b) => Math.min(Math.max(v, a), b);
const labCssEsc = s => (window.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/[^a-zA-Z0-9_-]/g, c => "\\" + c);
const labLevel = l => ({ 1: "Basic", 2: "Medium", 3: "Hard" }[l] || "Basic");
// câu đầu = tới dấu câu theo sau là khoảng trắng (không cắt ở "shop.example.com")
const labFirstSentence = s => { const m = (s || "").match(/^.*?[.!?](?=\s|$)/); return (m ? m[0] : s || "").trim(); };

// màn hẹp (điện thoại dọc, hoặc điện thoại xoay ngang): khung vẽ kéo/chụm được, có chế độ toàn màn hình. Khớp @media trong lab.css.
const LAB_NARROW_MQ = "(max-width: 860px), (max-height: 520px) and (pointer: coarse)";
const labIsNarrow = () => window.matchMedia(LAB_NARROW_MQ).matches;
const LAB_ZOOM_MAX = 2.5;

/* ── state (S.lab2) ── */
let lab2Timer = null;
function lab2state() { return S.lab2 || (S.lab2 = {}); }
function lab2get(id) {
  const st = lab2state();
  if (!st[id]) st[id] = { nodes: [], edges: [], checked: false, passed: false, hints: 0, solved: false, updated: todayISO() };
  return st[id];
}
function lab2peek(id) { return lab2state()[id]; }
function lab2save() {
  clearTimeout(lab2Timer);
  lab2Timer = setTimeout(() => { if (ctx && ctx.st) ctx.st.updated = todayISO(); save(); }, 300);
}

/* ── ngữ cảnh workbench (mỗi lúc một lab) ── */
let ctx = null;
let palSuppress = false;

function labOrder() { return LABS.slice().sort((a, b) => a.domain - b.domain || byTask(a.task, b.task)); }
function nextLab(id) { const o = labOrder(); const i = o.findIndex(l => l.id === id); return i >= 0 ? o[i + 1] : null; }

function labStatusChip(l) {
  const st = lab2peek(l.id);
  if (st && st.passed) return st.solved ? `<span class="chip ok">Passed, solution viewed</span>` : `<span class="chip ok">Passed</span>`;
  if (st && (st.nodes.length || st.edges.length || st.checked)) return `<span class="chip acc">In progress</span>`;
  return `<span class="chip idle">Not started</span>`;
}

/* ═══════════════════════════════════════ ROUTE: #/labs (danh sách) */
ROUTES["labs"] = function (w, rest) {
  if (rest && rest[0]) return labWorkbench(w, rest[0]);
  labList(w);
};

/* chuyển route cũ #/lab/<id> sang #/labs/<id> */
ROUTES["lab"] = function (w, [id]) { location.hash = "#/labs/" + (id || ""); };

function labList(w) {
  const passed = LABS.filter(l => { const st = lab2peek(l.id); return st && st.passed; }).length;
  const chip = passed === LABS.length
    ? `<span class="chip ok">Passed ${passed}/${LABS.length}</span>`
    : `<span class="chip acc">Passed ${passed}/${LABS.length}</span>`;
  const next = LABS.find(l => !(lab2peek(l.id) && lab2peek(l.id).passed));
  const nextup = next
    ? `<div class="card nextup"><div class="what"><span class="label">Next lab</span><b>${esc(next.title)}</b>
        <span class="small muted">${esc(labFirstSentence(next.story))}</span></div>
        <a class="btn primary" href="#/labs/${esc(next.id)}">Open lab</a></div>`
    : `<div class="card nextup"><div class="what"><b>All ${LABS.length} labs passed</b>
        <span class="small muted">Next step: practice questions to lock it in.</span></div>
        <a class="btn primary" href="#/sets">Go to Practice</a></div>`;
  const groups = Object.entries(DOMAINS).map(([d, m]) => {
    const labs = LABS.filter(l => l.domain === +d);
    if (!labs.length) return "";
    return `<section class="ldom">
      <div class="ldom-h"><span class="tag" style="color:var(--d${d})">D${d}</span><h2>${esc(m.name)}</h2></div>
      <div class="card" style="padding:0">${labs.map(labRow).join("")}</div></section>`;
  }).join("");
  w.innerHTML = `
    <div class="page-head">
      <div><h1>Architecture labs</h1>
        <div class="sub">Put the Terraform pieces together for each scenario, then press Check to see what is right, what is wrong and why. Nothing runs for real and no account is needed.</div></div>
      ${LABS.length ? chip : ""}
    </div>
    ${LABS.length ? nextup + groups : `<div class="card empty"><div class="big">No labs for this certificate yet</div>
      <p class="small">Architecture labs will come in a later update.</p></div>`}`;
}

function labRow(l) {
  return `<a class="lrow" href="#/labs/${esc(l.id)}">
    <span class="tk">${esc(l.task)}</span>
    <div><div class="tt">${esc(l.title)}</div><div class="gd">${esc(labFirstSentence(l.story))}</div></div>
    <span class="lb-lchips"><span class="chip idle">${labLevel(l.level)}</span><span class="chip idle">~${l.minutes} min</span>${labStatusChip(l)}</span>
  </a>`;
}

/* ═══════════════════════════════════════ thẻ lab trong bài học */
function labLessonCard(task) {
  const labs = LABS.filter(l => l.task === task);
  if (!labs.length) return "";
  return `<section class="card lpractice lpart" id="labcard">
    <h3>Lab for this lesson</h3>
    ${labs.map(l => `<div class="lb-lesson-row">
      <div class="tt">${esc(l.title)}</div>
      <span class="chip idle">${labLevel(l.level)}</span>
      ${labStatusChip(l)}
      <a class="btn sm" href="#/labs/${esc(l.id)}">Open lab</a>
    </div>`).join("")}
  </section>`;
}

/* ═══════════════════════════════════════ ROUTE: #/labs/<id> (workbench) */
function labWorkbench(w, id) {
  const lab = LABS.find(l => l.id === id);
  if (!lab) {
    w.innerHTML = `<div class="card empty"><div class="big">Lab not found</div>
      <a class="btn" href="#/labs" style="margin-top:12px">Back to the lab list</a></div>`;
    return;
  }
  w.classList.add("lab2");
  document.documentElement.classList.remove("lb-noscroll");
  ctx = {
    lab, w, st: lab2get(id),
    sel: null, wiring: null, wire: null,
    showSolution: false, result: null,
    solutionArm: 0, resetArm: 0, _drag: null,
    view: null, focus: false, sheet: false, _pts: new Map(), _pinch: null,
  };
  bindDelegation(w);
  render();
}

function paletteItem(id) { return (ctx.lab.palette || []).find(p => p.id === id); }
function nodeIsFixed(id) { return (ctx.lab.fixed || []).some(f => f.id === id); }
function nodeName(id) {
  const f = (ctx.lab.fixed || []).find(x => x.id === id);
  if (f) return f.label;
  const p = paletteItem(id);
  if (p) return (LAB_SERVICES[p.svc] || {}).name || id;
  return id;
}
function allNodes() {
  const fixed = (ctx.lab.fixed || []).map(f => ({ id: f.id, svc: f.svc, label: f.label, x: f.x, y: f.y, fixed: true, cfg: {} }));
  const learner = ctx.st.nodes.map(n => {
    const p = paletteItem(n.id) || {};
    return { id: n.id, svc: p.svc, x: n.x, y: n.y, fixed: false, cfg: n.cfg || {} };
  });
  return [...fixed, ...learner];
}
function nodeMap() { const m = {}; allNodes().forEach(n => m[n.id] = n); return m; }
function fullDrawing() { return labCombine(ctx.lab, { nodes: ctx.st.nodes, edges: ctx.st.edges }); }

/* ── render ── */
function render() {
  buildSkeleton();
  const svg = $("#lbSvg", ctx.w);
  svg.addEventListener("pointerdown", onSvgDown);
  svg.addEventListener("pointermove", onSvgMove);
  svg.addEventListener("pointerup", onSvgUp);
  svg.addEventListener("pointercancel", onSvgUp);
  refresh();
  const stage = $("#lbStage", ctx.w);
  if (window.ResizeObserver) {
    new ResizeObserver(() => {
      if (ctx.focus && !labIsNarrow()) setFocus(false);
      const r = stageBox();
      const land = !!r && r.width / r.height > 1.3;
      if (ctx._land !== land) { ctx._land = land; ctx.view = null; } // xoay máy → góc nhìn mặc định mới
      applyView();
    }).observe(stage);
  }
  applyView();
}

function buildSkeleton() {
  const { lab } = ctx;
  const narrow = labIsNarrow();
  const storyHTML = narrow
    ? `<details class="lb-details lb-story" open><summary>Scenario</summary><p class="small muted">${esc(lab.story)}</p></details>`
    : `<div class="card lb-story"><h3>Scenario</h3><p class="small muted">${esc(lab.story)}</p></div>`;
  const reqWrap = narrow
    ? `<details class="lb-details lb-req" open><summary>Requirements</summary><ul class="lb-req" id="lbReqList"></ul></details>`
    : `<div class="card lb-req"><h3>Requirements</h3><ul class="lb-req" id="lbReqList"></ul></div>`;
  const toolbar = `
    <button class="btn lb-btn-hint" data-lbact="hint">Hints 0/3</button>
    <button class="btn lb-btn-solution" data-lbact="solution">Show solution</button>
    <button class="btn ghost lb-btn-reset" data-lbact="reset">Start over</button>
    <button class="btn primary lb-btn-check" data-lbact="check">Check</button>`;
  // màn hẹp: thanh đáy khi cuộn trang, hàng nút trong chế độ toàn màn hình (cùng class nên renderToolbars cập nhật cả hai)
  const actions = `
      <button class="btn sm lb-btn-hint" data-lbact="hint">Hints 0/3</button>
      <button class="btn sm lb-btn-solution" data-lbact="solution">Show solution</button>
      <button class="btn sm ghost lb-btn-reset" data-lbact="reset">Start over</button>
      <span class="spacer"></span>
      <button class="btn primary sm lb-btn-check" data-lbact="check">Check</button>`;
  const bottom = `<div class="lb-bottombar">${actions}</div>`;
  ctx.w.innerHTML = `
    <div class="lb-head">
      <div class="al-crumb"><a href="#/labs">Architecture labs</a> / D${lab.domain} · ${esc(DOMAINS[lab.domain].name)}</div>
      <div class="lb-headrow">
        <h1>${esc(lab.title)}</h1>
        <div class="lb-tools">${toolbar}</div>
      </div>
      <div class="lb-chips">
        <span class="label">Objective ${esc(lab.task)}</span>
        <span class="chip idle">${labLevel(lab.level)}</span>
        <span class="chip idle">~${lab.minutes} min</span>
      </div>
    </div>
    ${bottom}
    <div class="lb-backdrop" data-lbact="sheet"></div>
    <div class="lb-grid">
      <aside class="lb-side">
        <div class="lb-sheethead"><b>Scenario and requirements</b><button class="btn sm" data-lbact="sheet">Close</button></div>
        ${storyHTML}
        ${reqWrap}
        <div class="lb-sideb" id="lbSideDyn"></div>
      </aside>
      <section class="lb-main">
        <div class="lb-fbar">
          <button class="btn sm" data-lbact="focus">Exit</button>
          <span class="lb-ftitle">${esc(lab.title)}</span>
          <button class="btn sm" data-lbact="sheet">Requirements<span id="lbFScore"></span></button>
        </div>
        <div class="lb-palette" id="lbPalette"></div>
        <div class="lb-sel" id="lbSel"></div>
        <div class="lb-stage" id="lbStage">${svgSkeleton()}
          <button class="btn sm lb-focusbtn" data-lbact="focus">Full screen</button>
          <div class="lb-zoom">
            <button class="lb-zbtn" data-lbact="zin" aria-label="Zoom in">+</button>
            <button class="lb-zbtn" data-lbact="zout" aria-label="Zoom out">−</button>
            <button class="lb-zbtn lb-zfit" data-lbact="zfit">Fit</button>
          </div>
        </div>
        <div class="lb-factions">${actions}</div>
        <div id="lbBelow"></div>
      </section>
    </div>`;
}

function refresh() {
  ctx.result = labGrade(ctx.lab, fullDrawing());
  if (ctx.st.checked) ctx.st.passed = ctx.result.passed;
  renderToolbars();
  renderPalette();
  renderReq();
  renderSel();
  renderSideDyn();
  renderNodes();
  renderEdges();
  renderOverlay();
}

function renderToolbars() {
  const hintLabel = `Hints ${ctx.st.hints}/3`;
  const solLabel = ctx.solutionArm ? "Press again to see the solution" : (ctx.showSolution ? "Hide solution" : "Show solution");
  const resetLabel = ctx.resetArm ? "Press again to clear your drawing" : "Start over";
  const set = (sel, txt, disabled) => $$(sel, ctx.w).forEach(b => { b.textContent = txt; b.disabled = !!disabled; });
  set(".lb-btn-hint", hintLabel, ctx.st.hints >= 3);
  set(".lb-btn-solution", solLabel, false);
  set(".lb-btn-reset", resetLabel, false);
  const fs = $("#lbFScore", ctx.w);
  if (fs) fs.textContent = ctx.st.checked && ctx.result ? ` · ${ctx.result.mustPassed}/${ctx.result.mustTotal}` : "";
}

/* ── palette ── */
function groupPalette(lab) {
  const groups = LAB_CAT_ORDER.map(cat => ({ cat, label: LAB_CAT_LABEL[cat], items: [] }));
  const byCat = {};
  groups.forEach(g => byCat[g.cat] = g);
  (lab.palette || []).forEach(p => {
    const svc = LAB_SERVICES[p.svc] || {};
    const cat = svc.cat || "sec";
    const g = byCat[cat] || (byCat[cat] = { cat, label: cat, items: [] });
    g.items.push(p);
  });
  return groups.filter(g => g.items.length);
}

function renderPalette() {
  const el = $("#lbPalette", ctx.w);
  if (!el) return;
  const placed = new Set(ctx.st.nodes.map(n => n.id));
  el.innerHTML = groupPalette(ctx.lab).map(g => `
    <div class="lb-pgroup">
      <span class="lb-ptitle">${esc(g.label)}</span>
      <div class="lb-prow">
        ${g.items.map(p => {
          const svc = LAB_SERVICES[p.svc] || {};
          const isPlaced = placed.has(p.id);
          return `<button class="lb-pbtn lb-cat-${esc(svc.cat || "sec")}${isPlaced ? " placed" : ""}" data-lbact="pal" data-lbid="${esc(p.id)}" aria-pressed="${isPlaced}">
            <span class="lb-pg">${esc(svc.glyph || "?")}</span>
            <span class="lb-pn">${esc(svc.name || p.id)}</span>
            ${p.sub && ctx.lab.palette.filter(x => x.svc === p.svc).length > 1 ? `<span class="lb-ps">${esc(p.sub)}</span>` : ""}
            ${isPlaced ? `<span class="lb-pd">Placed</span>` : ""}
          </button>`;
        }).join("")}
      </div>
    </div>`).join("");
}

/* ── yêu cầu / kết quả / gợi ý ── */
function reqHTML() {
  const g = ctx.result;
  return ctx.lab.rubric.filter(r => r.kind === "must").map(r => {
    if (!ctx.st.checked) return `<li class="lb-req-pend"><span class="lb-req-mark">○</span><span>${esc(r.text)}</span></li>`;
    const pass = g ? (g.results.find(x => x.id === r.id) || {}).pass : false;
    return `<li class="${pass ? "lb-req-ok" : "lb-req-bad"}"><span class="lb-req-mark">${pass ? "✓" : "✗"}</span><span>${esc(r.text)}</span></li>`;
  }).join("");
}
function renderReq() { const el = $("#lbReqList", ctx.w); if (el) el.innerHTML = reqHTML(); }

function refsHTML(lab) {
  if (!lab.refs || !lab.refs.length) return "";
  return `<div class="lb-refs">${lab.refs.map(r => `<a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.t)}</a>`).join("")}</div>`;
}

function resultsCard() {
  const { lab } = ctx;
  const g = ctx.result || { mustPassed: 0, mustTotal: 0, passed: false, trapTriggered: [], must: [] };
  let html = `<div class="card lb-result" id="lbResult">
    <h3>Result</h3><div class="lb-score">${g.mustPassed}/${g.mustTotal} requirements</div>
    <div class="row">${g.passed ? `<span class="chip ok">Passed</span>` : `<span class="chip bad">Not passed</span>`}</div>`;
  if (!g.passed) {
    const fails = g.must.filter(r => !r.pass).map(r =>
      `<div class="lb-fail"><b>${esc(r.text)}</b><div class="lb-why">${md(r.why)}</div><a href="#/learn/${esc(lab.task)}">Read lesson ${esc(lab.task)}</a></div>`).join("");
    const traps = g.trapTriggered.map(t =>
      `<div class="note trap"><span class="note-label">Common trap</span><b>Trap: ${esc(t.text)}</b><div class="lb-why">${md(t.why)}</div></div>`).join("");
    html += `<div class="lb-fails">${fails}${traps}</div>`;
  } else {
    html += `<div class="note tip">Passed. ${ctx.focus ? "Press Exit to read" : "Read"} the explanation under the canvas to be sure why.</div>`;
  }
  html += `</div>`;
  return html;
}

function hintHTML() {
  if (!ctx.st.hints) return "";
  const shown = ctx.lab.hints.slice(0, ctx.st.hints).map((h, i) => `<div class="lb-hint"><span class="lb-hintn">${i + 1}</span><span>${esc(h)}</span></div>`).join("");
  return `<div class="card lb-hints"><h3>Hints</h3>${shown}</div>`;
}

function renderSideDyn() {
  const el = $("#lbSideDyn", ctx.w);
  if (!el) return;
  let html = "";
  if (ctx.st.checked) html += resultsCard();
  html += hintHTML();
  el.innerHTML = html;
  // giải thích dài đặt dưới khung vẽ (cột rộng), cạnh lớp so sánh lời giải
  const below = $("#lbBelow", ctx.w);
  if (!below) return;
  const passed = ctx.st.checked && ctx.result && ctx.result.passed;
  if (!ctx.showSolution && !passed) { below.innerHTML = ""; return; }
  const legend = ctx.showSolution
    ? `<p class="small muted lb-legend"><span class="lb-lg ok"></span>missing blocks and arrows <span class="lb-lg bad"></span>blocks and arrows not in the solution</p>` : "";
  below.innerHTML = `<div class="card lb-below"><h3>${ctx.showSolution ? "Solution" : "Explanation"}</h3>${legend}
    <div class="lb-explain">${md(ctx.lab.explain)}</div>${refsHTML(ctx.lab)}
    ${ctx.showSolution ? `<button class="btn lb-apply" data-lbact="apply">Rebuild from the solution</button>` : ""}</div>`;
}

/* ── thanh chọn + hướng dẫn ── */
function guidanceHTML() {
  const { lab, st } = ctx;
  if (!st.nodes.length) return "Start: press a component in the bar above to place it, then drag it to the right area.";
  if (!st.edges.length) return "Draw arrows: select a block and press Connect, or drag from the dot on the right of the selected block to another block.";
  if (!st.checked) return "When done, press Check. Select a block to change its settings.";
  const g = ctx.result || { mustPassed: 0, mustTotal: 0, passed: false };
  if (g.passed) {
    const nx = nextLab(lab.id);
    return `<span>Passed. You can try the next lab.</span>${nx ? ` <a href="#/labs/${esc(nx.id)}">Open ${esc(nx.title)}</a>` : ""}`;
  }
  if (g.mustPassed === g.mustTotal) return `All requirements met, but ${g.trapTriggered.length} trap(s) triggered. See Result, fix them and press Check again.`;
  return `${g.mustTotal - g.mustPassed} requirement(s) not met. See Result.`;
}

function nodeLabelOf(n) { return n.label || (LAB_SERVICES[n.svc] ? LAB_SERVICES[n.svc].name : n.id); }

function optControl(id, o, cfg) {
  const cur = cfg[o.key] !== undefined ? cfg[o.key] : o.def;
  if (o.type === "toggle") {
    return `<label class="lb-opt"><input type="checkbox" data-opt="${esc(id)}" data-key="${esc(o.key)}" ${cur ? "checked" : ""}><span>${esc(o.label)}</span></label>`;
  }
  return `<label class="lb-opt"><span>${esc(o.label)}</span><select data-opt="${esc(id)}" data-key="${esc(o.key)}">${o.choices.map(c => `<option value="${esc(c.v)}" ${String(c.v) === String(cur) ? "selected" : ""}>${esc(c.t)}</option>`).join("")}</select></label>`;
}

function selHTML() {
  if (ctx.wiring) {
    return `<span class="lb-guide">Press the target block to connect from <b>${esc(nodeName(ctx.wiring.from))}</b></span>
      <span class="spacer"></span>
      <button class="btn sm" data-lbact="cancelwire">Cancel <kbd>Esc</kbd></button>`;
  }
  if (ctx.sel && ctx.sel.type === "node") {
    const n = allNodes().find(x => x.id === ctx.sel.id);
    if (!n) { ctx.sel = null; return `<span class="lb-guide">${guidanceHTML()}</span>`; }
    const pitem = paletteItem(n.id);
    const opts = pitem && pitem.opts || [];
    const cfg = n.cfg || {};
    return `
      <span class="lb-sel-name">${esc(nodeLabelOf(n))}</span>
      ${opts.map(o => optControl(n.id, o, cfg)).join("")}
      <span class="spacer"></span>
      <button class="btn sm" data-lbact="connect" data-lbid="${esc(n.id)}">Connect <kbd>N</kbd></button>
      ${!n.fixed ? `<button class="btn sm danger" data-lbact="del" data-lbid="${esc(n.id)}">Delete</button>` : ""}`;
  }
  if (ctx.sel && ctx.sel.type === "edge") {
    const e = ctx.sel;
    return `<span class="lb-sel-name">${esc(nodeName(e.a))} → ${esc(nodeName(e.b))}</span>
      <span class="spacer"></span>
      <button class="btn sm" data-lbact="reverse" data-lbid="${esc(e.a)}→${esc(e.b)}">Reverse</button>
      <button class="btn sm danger" data-lbact="deledge" data-lbid="${esc(e.a)}→${esc(e.b)}">Delete</button>`;
  }
  return `<span class="lb-guide">${guidanceHTML()}</span>`;
}
function renderSel() { const el = $("#lbSel", ctx.w); if (el) el.innerHTML = selHTML(); }

/* ── SVG ── */
function markers() {
  return `<marker id="lbArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="lb-m-n" d="M0 0 10 5 0 10z"/></marker>
    <marker id="lbArrAcc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="lb-m-acc" d="M0 0 10 5 0 10z"/></marker>
    <marker id="lbArrOk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="lb-m-ok" d="M0 0 10 5 0 10z"/></marker>
    <marker id="lbArrBad" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="lb-m-bad" d="M0 0 10 5 0 10z"/></marker>`;
}
function zoneHTML(z) {
  return `<g class="lb-zone ${esc(z.kind)}" data-zone="${esc(z.id)}">
    <rect class="lb-zr" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="10"/>
    <text class="lb-zl" x="${z.x + 12}" y="${z.y + 20}">${esc(z.label)}</text>
  </g>`;
}
function svgSkeleton() {
  return `<svg class="lb-svg" id="lbSvg" viewBox="0 0 1000 600" role="img" aria-label="Lab canvas">
    <defs>
      <pattern id="lbDots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" class="lb-dot"/></pattern>
      <clipPath id="lbClip"><rect x="0" y="0" width="150" height="56" rx="8"/></clipPath>
      ${markers()}
    </defs>
    <rect class="lb-paperbg" x="0" y="0" width="1000" height="600"/>
    <rect class="lb-paperdots" x="0" y="0" width="1000" height="600" fill="url(#lbDots)"/>
    <g class="lb-zones">${ctx.lab.zones.map(zoneHTML).join("")}</g>
    <g class="lb-edges" id="lbEdges"></g>
    <g class="lb-nodes" id="lbNodes"></g>
    <g class="lb-overlay" id="lbOverlay"></g>
  <\/svg>`;
}

function nodeHTML(n) {
  const svc = LAB_SERVICES[n.svc] || {};
  const cat = svc.cat || "sec";
  const pitem = paletteItem(n.id);
  const name = n.label || svc.name || n.id;
  const sub = pitem ? pitem.sub : "";
  const hasOptDiff = pitem && (pitem.opts || []).some(o => (n.cfg[o.key] !== undefined ? n.cfg[o.key] : o.def) !== o.def);
  const sel = ctx.sel && ctx.sel.type === "node" && ctx.sel.id === n.id;
  const wiring = ctx.wiring && ctx.wiring.from === n.id;
  const cls = ["lb-node", "lb-cat-" + cat, n.fixed ? "fixed" : "", sel ? "sel" : "", wiring ? "wiring" : ""].filter(Boolean).join(" ");
  return `<g class="${cls}" data-nid="${esc(n.id)}" transform="translate(${n.x},${n.y})">
    <rect class="lb-nsh" x="0" y="2" width="150" height="56" rx="8"/>
    <rect class="lb-nbox" x="0" y="0" width="150" height="56" rx="8"/>
    <rect class="lb-nbar" x="0" y="0" width="5" height="56" clip-path="url(#lbClip)"/>
    <rect class="lb-ntile" x="12" y="14" width="28" height="28" rx="6"/>
    <text class="lb-nglyph" x="26" y="31.5" text-anchor="middle">${esc(svc.glyph || "?")}</text>
    <text class="lb-nlabel" x="48" y="${sub ? 25 : 32}">${esc(name)}</text>
    ${sub ? `<text class="lb-nsub" x="48" y="41">${esc(sub)}</text>` : ""}
    ${hasOptDiff ? `<circle class="lb-nbadge" cx="143" cy="7" r="3.5"/>` : ""}
    <rect class="lb-nsel" x="-4" y="-4" width="158" height="64" rx="11"/>
    <rect class="lb-nwire" x="-4" y="-4" width="158" height="64" rx="11"/>
    <circle class="lb-nport" cx="150" cy="28" r="6"/>
    <circle class="lb-nporthit" cx="150" cy="28" r="15"/>
  </g>`;
}
function renderNodes() {
  const g = $("#lbNodes", ctx.w);
  if (!g) return;
  g.innerHTML = allNodes().map(nodeHTML).join("");
  $$(".lb-nlabel", g).forEach(t => fitText(t, 95, [12, 11]));
  $$(".lb-nsub", g).forEach(t => fitText(t, 95, [10.5]));
}
// thu nhỏ chữ theo từng bậc trước, hết bậc mà vẫn tràn mới cắt "…"
function fitText(el, maxW, sizes = []) {
  const full = el.textContent;
  for (const fs of sizes) {
    if (el.getComputedTextLength() <= maxW) return;
    el.style.fontSize = fs + "px";
  }
  if (el.getComputedTextLength() <= maxW) return;
  let lo = 0, hi = full.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    el.textContent = full.slice(0, mid) + "…";
    if (el.getComputedTextLength() <= maxW) lo = mid; else hi = mid - 1;
  }
  el.textContent = full.slice(0, lo) + "…";
}

function clipToRect(from, to, r) {
  const dx = to.x - from.x, dy = to.y - from.y;
  if (dx === 0 && dy === 0) return { x: r.x + LAB_NODE_W / 2, y: r.y + LAB_NODE_H / 2 };
  let t = Infinity;
  if (dx !== 0) { const tx = (dx > 0 ? r.x + LAB_NODE_W - from.x : r.x - from.x) / dx; if (tx > 0) t = Math.min(t, tx); }
  if (dy !== 0) { const ty = (dy > 0 ? r.y + LAB_NODE_H - from.y : r.y - from.y) / dy; if (ty > 0) t = Math.min(t, ty); }
  return { x: from.x + dx * t, y: from.y + dy * t };
}
function edgePoints(a, b) {
  const ac = { x: a.x + LAB_NODE_W / 2, y: a.y + LAB_NODE_H / 2 };
  const bc = { x: b.x + LAB_NODE_W / 2, y: b.y + LAB_NODE_H / 2 };
  const s = clipToRect(ac, bc, a), e2 = clipToRect(bc, ac, b);
  return { x1: s.x, y1: s.y, x2: e2.x, y2: e2.y };
}

function renderEdges() {
  const g = $("#lbEdges", ctx.w);
  if (!g) return;
  const map = nodeMap();
  g.innerHTML = ctx.st.edges.map(([a, b]) => {
    const na = map[a], nb = map[b];
    if (!na || !nb) return "";
    const p = edgePoints(na, nb);
    const sel = ctx.sel && ctx.sel.type === "edge" && ctx.sel.a === a && ctx.sel.b === b;
    return `<line class="lb-edge ${sel ? "sel" : ""}" x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" marker-end="url(#${sel ? "lbArrAcc" : "lbArr"})"/>
      <line class="lb-edge-hit" data-edge="${esc(a)}→${esc(b)}" x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}"/>`;
  }).join("");
}

function ghostNode(id, x, y) {
  return `<g class="lb-ghost" transform="translate(${x},${y})">
    <rect class="lb-ghost-box" x="0" y="0" width="150" height="56" rx="8"/>
    <text class="lb-ghost-label" x="75" y="28" text-anchor="middle">${esc(nodeName(id))}</text>
  </g>`;
}

function renderOverlay() {
  const g = $("#lbOverlay", ctx.w);
  if (!g) return;
  let out = "";
  const map = nodeMap();
  if (ctx.showSolution) {
    const sol = ctx.lab.solution;
    const solNodes = sol.nodes || [];
    const solEdges = sol.edges || [];
    const allPos = { ...map };
    solNodes.forEach(n => { if (!allPos[n.id]) { allPos[n.id] = n; out += ghostNode(n.id, n.x, n.y); } });
    const solIds = new Set(solNodes.map(n => n.id));
    ctx.st.nodes.forEach(n => {
      if (!solIds.has(n.id)) out += `<rect class="lb-extra-box" x="${n.x - 4}" y="${n.y - 4}" width="${LAB_NODE_W + 8}" height="${LAB_NODE_H + 8}" rx="11"/>`;
    });
    const learnerEdgeSet = new Set(ctx.st.edges.map(e => e[0] + "→" + e[1]));
    const solEdgeSet = new Set(solEdges.map(e => e[0] + "→" + e[1]));
    solEdges.forEach(([a, b]) => {
      const na = allPos[a], nb = allPos[b];
      if (!na || !nb) return;
      if (!learnerEdgeSet.has(a + "→" + b)) {
        const p = edgePoints(na, nb);
        out += `<line class="lb-edge miss" x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" marker-end="url(#lbArrOk)"/>`;
      }
    });
    ctx.st.edges.forEach(([a, b]) => {
      if (!solEdgeSet.has(a + "→" + b)) {
        const na = allPos[a], nb = allPos[b];
        if (!na || !nb) return;
        const p = edgePoints(na, nb);
        out += `<line class="lb-edge extra" x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" marker-end="url(#lbArrBad)"/>`;
      }
    });
  }
  if (ctx.wire && ctx.wire.from) {
    const na = map[ctx.wire.from];
    if (na) {
      const to = ctx.wire.to || { x: na.x + LAB_NODE_W / 2, y: na.y + LAB_NODE_H / 2 };
      const from = { x: na.x + LAB_NODE_W / 2, y: na.y + LAB_NODE_H / 2 };
      const p = clipToRect(from, to, na);
      out += `<line class="lb-wire" x1="${p.x}" y1="${p.y}" x2="${to.x}" y2="${to.y}"/>`;
    }
  }
  g.innerHTML = out;
}

/* ── màn hẹp: góc nhìn khung vẽ (kéo, chụm phóng to, toàn màn hình) ──
   ctx.view = { x, y, s }: góc trên trái vùng đang xem (đơn vị sơ đồ) và số px màn hình cho 1 đơn vị.
   Màn rộng giữ nguyên viewBox 0 0 1000 600 (ctx.view = null). */
function stageBox() { const s = ctx && $("#lbStage", ctx.w); return s ? s.getBoundingClientRect() : null; }
function fitScale(r) { return Math.min(r.width / 1000, r.height / 600); }
function defaultView(r) {
  const fit = fitScale(r);
  // khung ngang (xoay máy, toàn màn hình): thấy cả sơ đồ; khung dọc: vừa chiều cao để chữ đủ đọc, kéo ngang xem tiếp
  const s = r.width / r.height > 1.3 ? fit : Math.max(fit, Math.min(1, r.height / 600));
  return { x: 0, y: 0, s };
}
function applyView() {
  const svg = ctx && $("#lbSvg", ctx.w);
  if (!svg) return;
  if (!labIsNarrow()) { ctx.view = null; svg.setAttribute("viewBox", "0 0 1000 600"); return; }
  const r = stageBox();
  if (!r || !r.width || !r.height) return;
  if (!ctx.view) ctx.view = defaultView(r);
  const v = ctx.view;
  v.s = labClamp(v.s, fitScale(r), LAB_ZOOM_MAX);
  const vw = r.width / v.s, vh = r.height / v.s;
  v.x = vw >= 1000 ? (1000 - vw) / 2 : labClamp(v.x, 0, 1000 - vw);
  v.y = vh >= 600 ? (600 - vh) / 2 : labClamp(v.y, 0, 600 - vh);
  svg.setAttribute("viewBox", `${v.x} ${v.y} ${vw} ${vh}`);
}
function zoomBy(factor) {
  const r = stageBox();
  if (!r || !ctx.view) return;
  const v = ctx.view, cx = r.width / 2, cy = r.height / 2;
  const ux = v.x + cx / v.s, uy = v.y + cy / v.s;
  v.s = labClamp(v.s * factor, fitScale(r), LAB_ZOOM_MAX);
  v.x = ux - cx / v.s; v.y = uy - cy / v.s;
  applyView();
}
function zoomFit() {
  const r = stageBox();
  if (!r || !ctx.view) return;
  ctx.view = { x: 0, y: 0, s: fitScale(r) };
  applyView();
}
// khối vừa thêm nằm ngoài vùng đang xem thì kéo khung tới nó
function revealNode(id) {
  const r = stageBox(), n = allNodes().find(x => x.id === id);
  if (!r || !ctx.view || !n) return;
  const v = ctx.view, vw = r.width / v.s, vh = r.height / v.s;
  if (n.x >= v.x && n.x + LAB_NODE_W <= v.x + vw && n.y >= v.y && n.y + LAB_NODE_H <= v.y + vh) return;
  v.x = n.x + LAB_NODE_W / 2 - vw / 2;
  v.y = n.y + LAB_NODE_H / 2 - vh / 2;
  applyView();
}
function setFocus(on) {
  ctx.focus = on;
  ctx.w.classList.toggle("lb-focus", on);
  setSheet(false);
  renderSideDyn();
  document.documentElement.classList.toggle("lb-noscroll", on);
  ctx.view = null;
  requestAnimationFrame(applyView);
}
function setSheet(on) { ctx.sheet = on; ctx.w.classList.toggle("lb-sheet-open", on); }
// màn hẹp: kết quả và gợi ý nằm dưới khung vẽ (hoặc trong bảng trượt khi toàn màn hình) → đưa ra trước mắt
function revealSide(selector) {
  if (!labIsNarrow()) return;
  if (ctx.focus) setSheet(true);
  const el = $(selector, ctx.w);
  if (el) el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

/* ── tương tác ── */
// ngón tay đã nhấc trước khi kịp bắt thì setPointerCapture ném lỗi — bỏ qua, các bước sau vẫn chạy
function labCapture(svg, e) { try { svg.setPointerCapture(e.pointerId); } catch (_) {} }
function svgPoint(svg, ev) {
  const m = svg.getScreenCTM().inverse();
  return { x: ev.clientX * m.a + ev.clientY * m.c + m.e, y: ev.clientX * m.b + ev.clientY * m.d + m.f };
}

function onSvgDown(e) {
  if (e.button !== 0) return;
  const svg = e.currentTarget;
  if (ctx.view) { // màn hẹp: theo dõi từng ngón để chụm phóng to
    ctx._pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ctx._pts.size >= 2) { labCapture(svg, e); if (ctx._pts.size === 2) startPinch(); return; }
  }
  if (ctx.wiring) {
    const nodeEl = e.target.closest(".lb-node");
    if (nodeEl) { completeConnect(nodeEl.dataset.nid); return; }
    if (ctx.view) { beginPan(e, svg); return; } // nhấc tay không kéo thì mới hủy nối
    cancelWiring(); refresh(); return;
  }
  const port = e.target.closest(".lb-nport, .lb-nporthit");
  if (port) {
    const nodeEl = e.target.closest(".lb-node");
    beginWireDrag(nodeEl.dataset.nid, e, svg);
    return;
  }
  const nodeEl = e.target.closest(".lb-node");
  if (nodeEl) { beginNodeDrag(nodeEl.dataset.nid, e, svg); return; }
  const edgeEl = e.target.closest(".lb-edge-hit");
  if (edgeEl) {
    const [a, b] = edgeEl.dataset.edge.split("→");
    ctx.sel = { type: "edge", a, b };
    refresh();
    return;
  }
  if (ctx.view) { beginPan(e, svg); return; }
  if (ctx.sel) { ctx.sel = null; refresh(); }
}

function beginPan(e, svg) {
  labCapture(svg, e);
  ctx._drag = { type: "pan", cx: e.clientX, cy: e.clientY, x0: ctx.view.x, y0: ctx.view.y, moved: 0 };
}
function startPinch() {
  const d = ctx._drag;
  ctx._drag = null;
  if (d && d.type === "node") { // ngón thứ hai chạm khi đang kéo khối: trả khối về chỗ cũ
    const n = ctx.st.nodes.find(x => x.id === d.id);
    if (n) { n.x = d.ox; n.y = d.oy; }
  }
  if (ctx.wire) cancelWiring();
  if (d && d.type !== "pan") refresh();
  const [a, b] = [...ctx._pts.values()];
  ctx._pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, s0: ctx.view.s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, x0: ctx.view.x, y0: ctx.view.y };
}

function beginNodeDrag(id, e, svg) {
  const fixed = nodeIsFixed(id);
  const node = fixed ? (ctx.lab.fixed || []).find(f => f.id === id) : ctx.st.nodes.find(n => n.id === id);
  if (!node) return;
  $$(".lb-node", svg).forEach(g => g.classList.toggle("sel", g.dataset.nid === id));
  if (!(ctx.sel && ctx.sel.type === "node" && ctx.sel.id === id)) {
    ctx.sel = { type: "node", id };
    renderSel();
  }
  if (fixed) return; // node cố định: chỉ chọn, không kéo
  const p0 = svgPoint(svg, e);
  labCapture(svg, e);
  ctx._drag = { type: "node", id, el: $('.lb-node[data-nid="' + labCssEsc(id) + '"]', svg), ox: node.x, oy: node.y, p0, moved: 0 };
}

function beginWireDrag(from, e, svg) {
  ctx.wiring = { from };
  ctx.wire = { from, to: svgPoint(svg, e) };
  labCapture(svg, e);
  ctx._drag = { type: "wire", from, moved: 0 };
  $$(".lb-node", svg).forEach(g => g.classList.toggle("wiring", g.dataset.nid === from));
  renderSel();
}

function onSvgMove(e) {
  if (ctx._pts.has(e.pointerId)) ctx._pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ctx._pinch) {
    if (ctx._pts.size < 2) return;
    const [a, b] = [...ctx._pts.values()];
    const p = ctx._pinch, r = stageBox(), v = ctx.view;
    // giữ điểm sơ đồ nằm dưới tâm hai ngón lúc bắt đầu chụm
    const ux = p.x0 + (p.mx - r.left) / p.s0, uy = p.y0 + (p.my - r.top) / p.s0;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    v.s = labClamp(p.s0 * Math.hypot(a.x - b.x, a.y - b.y) / p.d0, fitScale(r), LAB_ZOOM_MAX);
    v.x = ux - (mx - r.left) / v.s;
    v.y = uy - (my - r.top) / v.s;
    applyView();
    return;
  }
  const d = ctx._drag;
  const svg = e.currentTarget;
  if (d && d.type === "pan") {
    d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.cx, e.clientY - d.cy));
    ctx.view.x = d.x0 - (e.clientX - d.cx) / ctx.view.s;
    ctx.view.y = d.y0 - (e.clientY - d.cy) / ctx.view.s;
    applyView();
    return;
  }
  if (d) {
    const p = svgPoint(svg, e);
    if (d.type === "node") {
      const node = ctx.st.nodes.find(n => n.id === d.id);
      const dx = p.x - d.p0.x, dy = p.y - d.p0.y;
      d.moved = Math.max(d.moved, Math.hypot(dx, dy));
      node.x = labClamp(d.ox + dx, 0, 1000 - LAB_NODE_W);
      node.y = labClamp(d.oy + dy, 0, 600 - LAB_NODE_H);
      d.el.setAttribute("transform", `translate(${node.x},${node.y})`);
      renderEdges(); renderOverlay();
    } else if (d.type === "wire") {
      ctx.wire.to = p;
      renderOverlay();
    }
    return;
  }
  if (ctx.wiring) {
    ctx.wire.to = svgPoint(svg, e);
    renderOverlay();
  }
}

function onSvgUp(e) {
  ctx._pts.delete(e.pointerId);
  if (ctx._pinch) { if (ctx._pts.size < 2) ctx._pinch = null; return; } // hết chụm: ngón còn lại không kéo tiếp
  const d = ctx._drag;
  if (!d) return;
  const svg = e.currentTarget;
  if (d.type === "pan") {
    ctx._drag = null;
    if (d.moved < 6) { // chạm nhẹ vùng trống: hủy nối hoặc bỏ chọn
      if (ctx.wiring) { cancelWiring(); refresh(); }
      else if (ctx.sel) { ctx.sel = null; refresh(); }
    }
    return;
  }
  if (d.type === "node") {
    const node = ctx.st.nodes.find(n => n.id === d.id);
    if (d.moved < 4) { node.x = d.ox; node.y = d.oy; }
    ctx._drag = null;
    lab2save();
    refresh();
  } else if (d.type === "wire") {
    const p = svgPoint(svg, e);
    const from = d.from;
    ctx._drag = null;
    const target = nearestNode(p, 30, from);
    ctx.wiring = null; ctx.wire = null;
    if (target && target !== from) addEdge(from, target);
    refresh();
  }
}

function nearestNode(p, maxDist, excludeId) {
  let best = null, bd = maxDist;
  allNodes().forEach(n => {
    if (n.id === excludeId) return;
    const dx = Math.max(n.x - p.x, 0, p.x - (n.x + LAB_NODE_W));
    const dy = Math.max(n.y - p.y, 0, p.y - (n.y + LAB_NODE_H));
    const dist = Math.hypot(dx, dy);
    if (dist <= bd) { bd = dist; best = n.id; }
  });
  return best;
}

/* ── thao tác trạng thái ── */
function paletteClick(id) {
  if (ctx.st.nodes.some(n => n.id === id)) { ctx.sel = { type: "node", id }; refresh(); return; }
  addNode(id);
}
function labZoneFor(cat) {
  const z = ctx.lab.zones || [];
  if (cat === "edge") return z.find(x => x.kind === "edge");
  if (cat === "actor") return z.find(x => x.kind === "internet") || z.find(x => x.kind === "onprem");
  if (cat === "data") return z.find(x => x.kind === "region");
  if (cat === "hybrid") return z.find(x => x.kind === "region") || z.find(x => x.kind === "onprem");
  if (cat === "compute" || cat === "net") return z.find(x => x.kind === "vpc") || z.find(x => x.kind && x.kind.startsWith("subnet"));
  return null;
}
function labFreeSlot(cat) {
  const z = labZoneFor(cat);
  const ox = z ? z.x + 12 : 350;
  const oy = z ? z.y + 32 : 240; // chừa dòng nhãn vùng
  const maxX = z ? z.x + z.w - LAB_NODE_W - 8 : 1000 - LAB_NODE_W;
  const maxY = z ? z.y + z.h - LAB_NODE_H - 8 : 600 - LAB_NODE_H;
  const overlaps = (x, y) => ctx.st.nodes.some(n =>
    Math.abs(n.x - x) < LAB_NODE_W + 10 && Math.abs(n.y - y) < LAB_NODE_H + 10);
  for (let y = oy; y <= maxY; y += 64) {
    for (let x = ox; x <= maxX; x += 160) {
      if (!overlaps(x, y)) return { x, y };
    }
  }
  return { x: ox, y: oy };
}
function addNode(id) {
  const p = paletteItem(id);
  const svc = LAB_SERVICES[p.svc] || {};
  const slot = labFreeSlot(svc.cat);
  ctx.st.nodes.push({ id, x: slot.x, y: slot.y, cfg: {} });
  ctx.sel = { type: "node", id };
  lab2save();
  refresh();
  revealNode(id);
}
function addNodeAt(id, cx, cy) {
  ctx.st.nodes.push({ id, x: labClamp(cx - LAB_NODE_W / 2, 0, 1000 - LAB_NODE_W), y: labClamp(cy - LAB_NODE_H / 2, 0, 600 - LAB_NODE_H), cfg: {} });
  ctx.sel = { type: "node", id };
  lab2save();
  refresh();
}
function addEdge(from, to) {
  if (ctx.st.edges.some(e => e[0] === from && e[1] === to)) { toast("This arrow already exists"); return; }
  ctx.st.edges.push([from, to]);
  lab2save();
}
function deleteNode(id) {
  ctx.st.nodes = ctx.st.nodes.filter(n => n.id !== id);
  ctx.st.edges = ctx.st.edges.filter(e => e[0] !== id && e[1] !== id);
  ctx.sel = null;
  lab2save();
  refresh();
}
function deleteEdge(enc) {
  const [a, b] = enc.split("→");
  ctx.st.edges = ctx.st.edges.filter(e => !(e[0] === a && e[1] === b));
  ctx.sel = null;
  lab2save();
  refresh();
}
function reverseEdge(enc) {
  const [a, b] = enc.split("→");
  const i = ctx.st.edges.findIndex(e => e[0] === a && e[1] === b);
  if (i >= 0) { ctx.st.edges[i] = [b, a]; ctx.sel = { type: "edge", a: b, b: a }; }
  lab2save();
  refresh();
}
function startConnect(id) {
  ctx.wiring = { from: id };
  ctx.sel = { type: "node", id };
  ctx.wire = { from: id, to: null };
  refresh();
}
function completeConnect(targetId) {
  const from = ctx.wiring && ctx.wiring.from;
  if (!from) { cancelWiring(); refresh(); return; }
  if (targetId === from) { cancelWiring(); refresh(); return; }
  addEdge(from, targetId);
  cancelWiring();
  refresh();
}
function cancelWiring() { ctx.wiring = null; ctx.wire = null; }

function check() {
  ctx.st.checked = true;
  lab2save();
  refresh();
  flashResult();
}
function flashResult() {
  const el = $("#lbResult", ctx.w);
  if (!el) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  el.classList.add("lb-flash");
  setTimeout(() => el.classList.remove("lb-flash"), 300);
}
function hint() {
  if (ctx.st.hints >= 3) return;
  ctx.st.hints++;
  lab2save();
  refresh();
}
function solution() {
  if (ctx.solutionArm) {
    clearTimeout(ctx.solutionArm); ctx.solutionArm = 0;
    ctx.showSolution = true; ctx.st.solved = true;
    lab2save(); refresh(); return;
  }
  if (ctx.showSolution) { ctx.showSolution = false; refresh(); return; }
  ctx.solutionArm = setTimeout(() => { ctx.solutionArm = 0; refresh(); }, 4000);
  refresh();
}
function reset() {
  if (ctx.resetArm) { clearTimeout(ctx.resetArm); ctx.resetArm = 0; doReset(); return; }
  ctx.resetArm = setTimeout(() => { ctx.resetArm = 0; refresh(); }, 4000);
  refresh();
}
function doReset() {
  const st = ctx.st;
  st.nodes = []; st.edges = []; st.checked = false; st.passed = false; st.hints = 0;
  ctx.sel = null; ctx.wiring = null; ctx.wire = null; ctx.showSolution = false; ctx.result = null;
  lab2save(); refresh();
}
function applySolution() {
  const sol = ctx.lab.solution;
  ctx.st.nodes = (sol.nodes || []).map(n => ({ id: n.id, x: n.x, y: n.y, cfg: { ...((sol.cfg || {})[n.id] || {}) } }));
  ctx.st.edges = (sol.edges || []).map(e => [e[0], e[1]]);
  ctx.st.solved = true;
  ctx.sel = null;
  lab2save(); refresh();
}

/* ── binding theo sự kiện (delegation trên wrap, bền qua các lần render) ── */
function bindDelegation(w) {
  w.addEventListener("click", e => {
    if (palSuppress) { palSuppress = false; return; }
    const t = e.target.closest("[data-lbact]");
    if (!t) return;
    const a = t.dataset.lbact;
    if (a === "hint") { hint(); revealSide(".lb-hints"); }
    else if (a === "solution") solution();
    else if (a === "check") { check(); revealSide("#lbResult"); }
    else if (a === "focus") setFocus(!ctx.focus);
    else if (a === "sheet") setSheet(!ctx.sheet);
    else if (a === "zin") zoomBy(1.4);
    else if (a === "zout") zoomBy(1 / 1.4);
    else if (a === "zfit") zoomFit();
    else if (a === "cancelwire") { cancelWiring(); refresh(); }
    else if (a === "reset") reset();
    else if (a === "pal") paletteClick(t.dataset.lbid);
    else if (a === "connect") startConnect(t.dataset.lbid);
    else if (a === "del") deleteNode(t.dataset.lbid);
    else if (a === "reverse") reverseEdge(t.dataset.lbid);
    else if (a === "deledge") deleteEdge(t.dataset.lbid);
    else if (a === "apply") applySolution();
  });
  w.addEventListener("change", e => {
    const t = e.target.closest("[data-opt]");
    if (!t) return;
    const id = t.dataset.opt, key = t.dataset.key;
    const n = ctx.st.nodes.find(x => x.id === id);
    if (!n) return;
    n.cfg = n.cfg || {};
    n.cfg[key] = t.type === "checkbox" ? t.checked : t.value;
    lab2save();
    refresh();
  });
  w.addEventListener("pointerdown", e => {
    const b = e.target.closest(".lb-pbtn");
    // cảm ứng: vuốt trên thanh dịch vụ là cuộn thanh, chạm là thêm khối (click) — không kéo thả
    if (!b || e.button !== 0 || e.pointerType === "touch") return;
    const id = b.dataset.lbid;
    if (ctx.st.nodes.some(n => n.id === id)) return;
    const svg = $("#lbSvg", ctx.w);
    const sx = e.clientX, sy = e.clientY;
    let moved = false, ghost = null;
    const move = ev => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
      moved = true;
      if (!ghost) {
        const p = paletteItem(id);
        ghost = document.createElement("div");
        ghost.className = "lb-ghosttag";
        ghost.textContent = (p && LAB_SERVICES[p.svc] && LAB_SERVICES[p.svc].name) || id;
        document.body.appendChild(ghost);
      }
      ghost.style.left = (ev.clientX + 12) + "px";
      ghost.style.top = (ev.clientY + 12) + "px";
    };
    const up = ev => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
      if (ghost) ghost.remove();
      if (moved) {
        palSuppress = true;
        const r = svg.getBoundingClientRect();
        if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) {
          const p = svgPoint(svg, ev);
          addNodeAt(id, p.x, p.y);
        }
      }
    };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
  });
}

// rời trang lab khi đang toàn màn hình: trả lại thanh cuộn trang
window.addEventListener("hashchange", () => document.documentElement.classList.remove("lb-noscroll"));

/* ── bàn phím ── */
document.addEventListener("keydown", e => {
  if (!ctx || !ctx.w || !ctx.w.isConnected) return;
  const tag = (document.activeElement && document.activeElement.tagName) || "";
  const inInput = /^(INPUT|TEXTAREA|SELECT)$/.test(tag);
  if (e.key === "Escape") {
    if (ctx.wiring || ctx.wire) { cancelWiring(); refresh(); return; }
    if (ctx.sel) { ctx.sel = null; refresh(); return; }
    if (ctx.sheet) { setSheet(false); return; }
    if (ctx.focus) { setFocus(false); return; }
    return;
  }
  if (inInput) return;
  if (e.key === "Delete" || e.key === "Backspace") {
    if (ctx.sel && ctx.sel.type === "node") { if (!nodeIsFixed(ctx.sel.id)) deleteNode(ctx.sel.id); return; }
    if (ctx.sel && ctx.sel.type === "edge") { deleteEdge(ctx.sel.a + "→" + ctx.sel.b); return; }
    return;
  }
  if (e.key === "n" || e.key === "N") {
    if (ctx.sel && ctx.sel.type === "node") { startConnect(ctx.sel.id); return; }
  }
});

return { ROUTES, labLessonCard };
}};
/* Tab "Lab kiến trúc" trong trang học. Khung lab là của aws-pro/lab, dựng hai bản (VI, EN) lúc build trong ARCHLAB_ENGINE.
 * Tiến độ để ở khóa riêng để không đụng tiến độ bài học. app.html gọi render(ctx), mount(el, ctx), navigate(href, ctx). */
(function(root){
  "use strict";
  var LS="learn-archlab-v1", engines={}, store=load(); function getData(){ return root.ARCHLAB_DATA; }
  function load(){ try{ return JSON.parse(localStorage.getItem(LS))||{}; }catch(e){ return {}; } }
  function save(){ try{ localStorage.setItem(LS,JSON.stringify(store)); }catch(e){} }
  function toast(msg){
    var t=document.getElementById("al-toast");
    if(!t){ t=document.createElement("div"); t.id="al-toast"; t.className="al-toast"; t.setAttribute("role","status"); document.body.appendChild(t); }
    t.textContent=msg; t.classList.add("on");
    clearTimeout(t._t); t._t=setTimeout(function(){ t.classList.remove("on"); },2400);
  }
  function engine(lang){
    var k=lang==="en"?"en":"vi";
    return engines[k]||(engines[k]=root.ARCHLAB_ENGINE[k]({ S:store, save:save, toast:toast, DOMAINS:getData()[k].domains, LABS:getData()[k].labs }));
  }
  function available(cert){ return cert==="tfa"; }
  function isLab(id){ var d=getData(); return d && d.vi.labs.some(function(l){ return l.id===id; }); }
  function render(){ return '<div class="archlab wrap" id="archlab"></div>'; }
  function mount(el, ctx){
    var id=isLab(store.route)?store.route:"";
    document.body.classList.toggle("al-bench", !!id);
    engine(ctx.state.lang).ROUTES.labs(el, id?[id]:[]);
  }
  // Khung lab dùng link dạng #/... của trang AWS; ở đây đổi thành chuyển màn trong trang học.
  function navigate(href, ctx){
    var p=href.replace(/^#\//,"").split("/");
    if(p[0]==="labs"){
      store.route=p[1]||""; save();
      if(ctx.state.view==="archlab") ctx.show(); else ctx.go("archlab");
    }
    else if(p[0]==="learn") ctx.openLesson(p[1]);
    else if(p[0]==="sets") ctx.go("practice");
  }
  function lessonCard(task, ctx){
    var html=engine(ctx.state.lang).labLessonCard(task);
    return html?'<div class="archlab al-lesson">'+html+'</div>':"";
  }
  root.ARCHLAB={ available:available, render:render, mount:mount, navigate:navigate, lessonCard:lessonCard };
})(window);

;document.head.insertAdjacentHTML('beforeend','<style id="archlab-css">'+".archlab,.lb-ghosttag{\n  --bg:#EAE6E1; --bg-sunk:#EAE6E1; --ground:#F8F6F3; --surface:#FFFFFF; --surface-2:#F2EEE9;\n  --line:#E3DCD4; --line-2:#CDC3B9; --line-soft:#EDE8E2;\n  --ink:#1E1916; --ink-2:#4B423C; --ink-3:#766B63;\n  --acc:#974324; --acc-ink:#8A3A1D; --acc-wash:#F7E7DF; --acc-line:#E2B9A5; --on-acc:#FFFFFF;\n  --ok:#1F7A4D; --ok-wash:#E2F1E7; --warn:#A86A12; --warn-wash:#F8EBD3; --bad:#B3261E; --bad-wash:#F9E2DE;\n  --d1:#2F7F86; --d1-wash:#E2F0F1; --d2:#3B6FB0; --d2-wash:#E7EEF8; --d3:#6F5DB5; --d3-wash:#ECEAF7;\n  --d4:#A86A12; --d4-wash:#F8EBD3; --d5:#B04A70; --d5-wash:#F8E6ED; --d6:#557F2A; --d6-wash:#EBF3E1;\n  --shadow:none; --shadow-lg:0 2px 6px rgba(30,25,22,.08),0 18px 44px -18px rgba(30,25,22,.28);\n  --head:\"Newsreader\",Georgia,\"Times New Roman\",serif;\n  --sans:\"Be Vietnam Pro\",system-ui,-apple-system,\"Segoe UI\",sans-serif;\n  --mono:\"JetBrains Mono\",ui-monospace,Consolas,monospace;\n  --r:8px; --r-lg:12px; --dur:170ms; --ease:cubic-bezier(.2,.7,.2,1);\n  }\n@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .archlab,:root:not([data-theme=\"light\"]) .lb-ghosttag{\n  --bg:#0C0A09; --bg-sunk:#0C0A09; --ground:#151211; --surface:#1D1917; --surface-2:#25201D;\n  --line:#322B27; --line-2:#463D37; --line-soft:#2A2421;\n  --ink:#F2ECE6; --ink-2:#C5B9AF; --ink-3:#978B81;\n  --acc:#E38B63; --acc-ink:#F0A585; --acc-wash:#3A2419; --acc-line:#6B3F2B; --on-acc:#1C0E07;\n  --ok:#5CC28E; --ok-wash:#16302A; --warn:#E3AB45; --warn-wash:#352813; --bad:#F07A6B; --bad-wash:#3B1D19;\n  --d1:#5BBEC4; --d1-wash:#12302F; --d2:#6AA5E0; --d2-wash:#14232F; --d3:#A696E6; --d3-wash:#1F1B30;\n  --d4:#D7A266; --d4-wash:#2C2114; --d5:#E88AA8; --d5-wash:#321822; --d6:#9CCC65; --d6-wash:#1C2A12;\n  --shadow:none; --shadow-lg:0 2px 6px rgba(0,0,0,.45),0 18px 44px -18px rgba(0,0,0,.75); color-scheme:dark;}}\n:root[data-theme=\"dark\"] .archlab,:root[data-theme=\"dark\"] .lb-ghosttag{\n  --bg:#0C0A09; --bg-sunk:#0C0A09; --ground:#151211; --surface:#1D1917; --surface-2:#25201D;\n  --line:#322B27; --line-2:#463D37; --line-soft:#2A2421;\n  --ink:#F2ECE6; --ink-2:#C5B9AF; --ink-3:#978B81;\n  --acc:#E38B63; --acc-ink:#F0A585; --acc-wash:#3A2419; --acc-line:#6B3F2B; --on-acc:#1C0E07;\n  --ok:#5CC28E; --ok-wash:#16302A; --warn:#E3AB45; --warn-wash:#352813; --bad:#F07A6B; --bad-wash:#3B1D19;\n  --d1:#5BBEC4; --d1-wash:#12302F; --d2:#6AA5E0; --d2-wash:#14232F; --d3:#A696E6; --d3-wash:#1F1B30;\n  --d4:#D7A266; --d4-wash:#2C2114; --d5:#E88AA8; --d5-wash:#321822; --d6:#9CCC65; --d6-wash:#1C2A12;\n  --shadow:none; --shadow-lg:0 2px 6px rgba(0,0,0,.45),0 18px 44px -18px rgba(0,0,0,.75); color-scheme:dark;}\n/* ═══════════════════════════════════════════════════════════\n   Lab kiến trúc v2 — chỉ dùng token của app, mọi selector bắt\n   đầu bằng .lab2 hoặc .lb- (không có hex cứng, không font mới).\n   ═══════════════════════════════════════════════════════════ */\n\n.lab2.wrap { max-width: 1320px; }\n\n/* ── đầu trang workbench ── */\n.lb-head { margin-bottom: 18px; }\n.lb-head .crumb { margin-bottom: 6px; }\n.lb-headrow { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }\n.lb-headrow h1 { font-size: 22px; letter-spacing: -.01em; }\n.lb-tools { display: flex; gap: 8px; flex-wrap: wrap; }\n.lb-chips { display: flex; gap: 8px; align-items: center; margin-top: 8px; flex-wrap: wrap; }\n\n/* ── bố cục hai cột: cột trái 300px dính, cuộn trong ── */\n.lb-grid { display: grid; grid-template-columns: 300px minmax(0,1fr); gap: 14px; align-items: start; }\n.lb-side {\n  display: flex; flex-direction: column; gap: 14px;\n  position: sticky; top: calc(var(--bar-h) + 16px); max-height: calc(100vh - var(--bar-h) - 32px); overflow-y: auto; padding-right: 2px;\n}\n.lb-main { min-width: 0; display: flex; flex-direction: column; gap: 14px; }\n.lb-sideb { display: flex; flex-direction: column; gap: 14px; min-width: 0; }\n\n/* ── <details> cho màn hẹp ── */\n.lb-details { border: 1px solid var(--line); border-radius: var(--r-lg); background: var(--surface); padding: 0; box-shadow: var(--shadow); overflow: hidden; }\n.lb-details > summary { list-style: none; cursor: pointer; padding: 12px 16px; font-size: 14.5px; font-weight: 600; display: flex; align-items: center; gap: 8px; }\n.lb-details > summary::-webkit-details-marker { display: none; }\n.lb-details > summary::before { content: \"▸\"; color: var(--ink-3); transition: transform .15s; }\n.lb-details[open] > summary::before { transform: rotate(90deg); }\n.lb-details > p, .lb-details > ul { margin: 0; padding: 0 16px 16px; }\n\n/* ── màu theo nhóm dịch vụ ── */\n.lb-cat-edge    { --lb-cat: var(--d3);     --lb-cat-wash: var(--d3-wash); }\n.lb-cat-net     { --lb-cat: var(--d2);     --lb-cat-wash: var(--d2-wash); }\n.lb-cat-hybrid  { --lb-cat: var(--d4);     --lb-cat-wash: var(--d4-wash); }\n.lb-cat-compute { --lb-cat: var(--d6);     --lb-cat-wash: var(--d6-wash); }\n.lb-cat-data    { --lb-cat: var(--d5);     --lb-cat-wash: var(--d5-wash); }\n.lb-cat-sec     { --lb-cat: var(--ink-2);  --lb-cat-wash: var(--surface-2); }\n.lb-cat-actor   { --lb-cat: var(--ink-3);  --lb-cat-wash: var(--surface-2); }\n\n/* ── palette ── */\n.lb-palette { display: flex; flex-direction: column; gap: 10px; }\n.lb-pgroup { display: flex; flex-direction: column; gap: 6px; }\n.lb-ptitle { font-size: 12px; font-weight: 600; color: var(--ink-3); }\n.lb-prow { display: flex; flex-wrap: wrap; gap: 6px; }\n.lb-pbtn {\n  display: inline-flex; align-items: center; gap: 7px; padding: 5px 9px 5px 5px;\n  border: 1px solid var(--line); border-radius: var(--r); background: var(--surface);\n  color: var(--ink); font-size: 12.5px; font-weight: 500; cursor: pointer; text-align: left;\n}\n.lb-pbtn:hover { border-color: var(--acc-line); background: var(--surface-2); }\n.lb-pbtn .lb-pg {\n  display: inline-grid; place-items: center; min-width: 26px; height: 26px; border-radius: 5px;\n  font-size: 12px; font-weight: 700;\n  background: var(--lb-cat-wash, var(--surface-2)); color: var(--lb-cat, var(--ink-2));\n}\n.lb-pbtn .lb-pn { line-height: 1.2; }\n.lb-pbtn.placed { opacity: .55; }\n.lb-pbtn .lb-ps { font-size: 12px; color: var(--ink-2); }\n.lb-pbtn .lb-pd { font-size: 12px; color: var(--ink-3); }\n\n/* ── thanh chọn (selection bar) ── */\n.lb-sel {\n  display: flex; align-items: center; gap: 10px; min-height: 44px;\n  border: 1px solid var(--line); border-radius: var(--r-lg); background: var(--surface);\n  padding: 8px 12px; flex-wrap: wrap; box-shadow: var(--shadow);\n}\n.lb-sel .lb-guide { font-size: 13px; color: var(--ink-2); }\n.lb-sel-name { font-weight: 600; font-size: 13.5px; }\n.lb-opt { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; }\n.lb-opt select { max-width: 220px; font-size: 12.5px; border: 1px solid var(--line); border-radius: var(--r); background: var(--bg); color: var(--ink); padding: 3px 6px; }\n.lb-opt input { accent-color: var(--acc); }\n.lb-sel kbd { font-size: 12px; border: 1px solid var(--line); border-radius: 4px; padding: 0 4px; color: var(--ink-3); }\n\n/* ── canvas ── */\n.lb-stage { border: 1.5px solid var(--line); border-radius: var(--r-lg); background: var(--bg-sunk); overflow: hidden; }\n.lb-svg { display: block; width: 100%; height: auto; touch-action: none; }\n.lb-paperbg { fill: var(--surface); }\n.lb-dot { fill: var(--line); }\n\n/* ── zones ── */\n.lb-zone .lb-zr { fill: none; }\n.lb-zone .lb-zl { font-size: 11px; font-weight: 600; fill: var(--ink-3); }\n.lb-zone.internet .lb-zr { stroke: var(--ink-3); stroke-width: 1.2; stroke-dasharray: 2 4; }\n.lb-zone.edge .lb-zr { stroke: var(--d3); stroke-width: 1.2; stroke-dasharray: 6 4; fill: var(--d3-wash); fill-opacity: .35; }\n.lb-zone.edge .lb-zl { fill: var(--d3); }\n.lb-zone.region .lb-zr { stroke: var(--ink-3); stroke-width: 1.4; stroke-dasharray: 7 5; }\n.lb-zone.vpc .lb-zr { stroke: var(--d2); stroke-width: 1.6; fill: var(--d2-wash); fill-opacity: .35; }\n.lb-zone.vpc .lb-zl { fill: var(--d2); }\n.lb-zone.subnet-public .lb-zr { stroke: var(--ok); stroke-width: 1.2; fill: var(--ok-wash); fill-opacity: .55; }\n.lb-zone.subnet-public .lb-zl { fill: var(--ok); }\n.lb-zone.subnet-private .lb-zr { stroke: var(--d2); stroke-width: 1.2; fill: var(--surface-2); }\n.lb-zone.subnet-private .lb-zl { fill: var(--d2); }\n.lb-zone.onprem .lb-zr { stroke: var(--d4); stroke-width: 1.4; stroke-dasharray: 7 5; fill: var(--d4-wash); fill-opacity: .35; }\n.lb-zone.onprem .lb-zl { fill: var(--d4); }\n.lb-zone.account .lb-zr { stroke: var(--ink-2); stroke-width: 1.2; stroke-dasharray: 3 3; }\n.lb-zone.account .lb-zl { fill: var(--ink-2); }\n\n/* ── edges ── */\n.lb-edge { fill: none; stroke: var(--ink-2); stroke-width: 1.8; stroke-linecap: round; }\n.lb-edge.sel { stroke: var(--acc); stroke-width: 2.6; }\n.lb-edge.miss { stroke: var(--ok); stroke-width: 1.6; stroke-dasharray: 6 5; }\n.lb-edge.extra { stroke: var(--bad); stroke-width: 1.6; stroke-dasharray: 6 5; }\n.lb-edge-hit { fill: none; stroke: transparent; stroke-width: 14; pointer-events: stroke; cursor: pointer; }\n.lb-wire { fill: none; stroke: var(--acc); stroke-width: 1.6; stroke-dasharray: 5 4; }\n.lb-m-n { fill: var(--ink-2); }\n.lb-m-acc { fill: var(--acc); }\n.lb-m-ok { fill: var(--ok); }\n.lb-m-bad { fill: var(--bad); }\n\n/* ── nodes ── */\n.lb-node { cursor: grab; }\n.lb-node:active { cursor: grabbing; }\n.lb-nsh { fill: var(--line-soft); }\n.lb-nbox { fill: var(--surface); stroke: var(--line); stroke-width: 1.2; }\n.lb-node.fixed .lb-nbox { stroke-dasharray: 4 3; }\n.lb-nbar { fill: var(--lb-cat, var(--ink-2)); }\n.lb-ntile { fill: var(--lb-cat-wash, var(--surface-2)); }\n.lb-nglyph { fill: var(--lb-cat, var(--ink-2)); font-size: 11px; font-weight: 700; }\n.lb-nlabel { fill: var(--ink); font-size: 13px; font-weight: 600; }\n.lb-nsub { fill: var(--ink-3); font-size: 12.5px; }\n.lb-nbadge { fill: var(--acc); }\n.lb-nsel { fill: none; stroke: var(--acc); stroke-width: 2; }\n.lb-nwire { fill: none; stroke: var(--acc); stroke-width: 2; }\n.lb-node.wiring .lb-nbox { fill: var(--acc-wash); }\n.lb-nsel, .lb-nwire { display: none; }\n.lb-node.sel .lb-nsel { display: block; }\n.lb-node.wiring .lb-nwire { display: block; }\n.lb-nport { fill: var(--surface); stroke: var(--acc); stroke-width: 1.6; opacity: 0; pointer-events: none; }\n.lb-node:hover .lb-nport, .lb-node.sel .lb-nport, .lb-node.wiring .lb-nport { opacity: 1; pointer-events: auto; }\n\n/* ── overlay so sánh lời giải ── */\n.lb-overlay { pointer-events: none; }\n.lb-ghost-box { fill: none; stroke: var(--ok); stroke-width: 1.4; stroke-dasharray: 6 4; }\n.lb-ghost-label { fill: var(--ink-3); font-size: 12px; font-weight: 600; text-anchor: middle; }\n.lb-extra-box { fill: none; stroke: var(--bad); stroke-width: 1.8; stroke-dasharray: 6 4; }\n.lb-legend { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin: 4px 0 10px; }\n.lb-lg { display: inline-block; width: 18px; height: 0; border-top: 2px dashed var(--ok); margin-left: 4px; }\n.lb-lg.bad { border-top-color: var(--bad); margin-left: 10px; }\n.lb-below .lb-explain { max-width: 78ch; }\n.lb-ghosttag {\n  position: fixed; z-index: 200; pointer-events: none; padding: 5px 10px;\n  background: var(--acc); color: var(--on-acc); border-radius: var(--r);\n  font-size: 12.5px; font-weight: 600; box-shadow: var(--shadow-lg);\n}\n\n/* ── yêu cầu & kết quả ── */\nul.lb-req { list-style: none; margin: 8px 0 0; padding: 0; display: grid; gap: 5px; }\n.lb-details > ul.lb-req { margin: 0; padding: 0 16px 16px; }\n.lb-req li { display: flex; gap: 8px; font-size: 13.5px; align-items: baseline; }\n.lb-req .lb-req-mark { font-weight: 700; width: 18px; flex: none; text-align: center; }\n.lb-req-pend { color: var(--ink-2); }\n.lb-req-pend .lb-req-mark { color: var(--ink-3); }\n.lb-req-ok .lb-req-mark { color: var(--ok); }\n.lb-req-bad .lb-req-mark { color: var(--bad); }\n\n.lb-result { border-color: var(--acc-line); }\n.lb-score { font-size: 26px; font-weight: 600; line-height: 1.1; margin-bottom: 6px; }\n.lb-fails { display: flex; flex-direction: column; gap: 10px; margin-top: 10px; }\n.lb-fail {\n  border-left: 3px solid var(--bad); background: var(--bad-wash);\n  padding: 8px 12px; border-radius: 0 var(--r) var(--r) 0; font-size: 13px;\n  display: flex; flex-direction: column; gap: 4px;\n}\n.lb-fail a { font-size: 12.5px; }\n.lb-why { font-size: 12.5px; color: var(--ink-2); }\n.lb-why p { margin: 0; }\n.lb-why code, .lb-explain code { font-size: .9em; background: var(--surface-2); border: 1px solid var(--line-soft); border-radius: 4px; padding: .5px 4px; overflow-wrap: anywhere; }\n.lb-explain { font-size: 13.5px; line-height: 1.62; }\n.lb-explain > * + * { margin-top: 8px; }\n.lb-explain p { margin: 0; }\n.lb-explain p + p { margin-top: 8px; }\n.lb-explain ul { padding-left: 18px; margin: 8px 0; }\n.lb-explain li { margin: 3px 0; }\n.lb-refs { display: flex; flex-direction: column; gap: 4px; font-size: 12.5px; margin-top: 8px; }\n.lb-apply { margin-top: 10px; }\n\n/* ── gợi ý ── */\n.lb-hint { display: flex; gap: 8px; align-items: baseline; font-size: 13px; padding: 5px 0; }\n.lb-hint + .lb-hint { border-top: 1px solid var(--line-soft); }\n.lb-hintn { font-size: 12.5px; font-weight: 700; color: var(--acc-ink); flex: none; }\n\n/* ── thẻ lab trong bài học ── */\n.lb-lesson-row { display: flex; align-items: center; gap: 10px; padding: 9px 0; flex-wrap: wrap; }\n.lb-lesson-row + .lb-lesson-row { border-top: 1px solid var(--line-soft); }\n.lb-lesson-row .tt { flex: 1 1 240px; font-size: 14px; font-weight: 600; }\n\n/* ── chips trên dòng lab list ── */\n.lb-lchips { display: inline-flex; gap: 6px; align-items: center; flex-wrap: wrap; justify-content: flex-end; }\n\n/* ── hiệu ứng nhấp nháy khi Kiểm tra ── */\n.lb-flash { animation: lb-flash .3s ease; }\n@keyframes lb-flash { 0% { box-shadow: 0 0 0 3px var(--acc); } 100% { box-shadow: var(--shadow); } }\n@media (prefers-reduced-motion: reduce) { .lb-flash { animation: none; } }\n\n/* ── màn hẹp: phần chỉ hiện trên điện thoại ── */\n.lb-bottombar, .lb-zoom, .lb-focusbtn, .lb-fbar, .lb-factions, .lb-sheethead, .lb-backdrop { display: none; }\n.lb-nporthit { fill: transparent; pointer-events: none; }\n.lb-node:hover .lb-nporthit, .lb-node.sel .lb-nporthit, .lb-node.wiring .lb-nporthit { pointer-events: auto; }\nhtml.lb-noscroll, html.lb-noscroll body { overflow: hidden; }\n\n/* Khớp LAB_NARROW_MQ trong lab.js: điện thoại dọc, hoặc điện thoại xoay ngang (thấp + cảm ứng). */\n@media (max-width: 860px), (max-height: 520px) and (pointer: coarse) {\n  .lb-grid { display: grid; grid-template-columns: 1fr; grid-template-areas: \"story\" \"req\" \"main\" \"sideb\"; }\n  .lb-side { display: contents; position: static; max-height: none; overflow: visible; }\n  .lab2.wrap { padding-bottom: 76px; }\n  .lb-side > .lb-story { grid-area: story; }\n  .lb-side > .lb-req { grid-area: req; }\n  .lb-main { grid-area: main; }\n  .lb-sideb { grid-area: sideb; }\n  .lb-tools { display: none; }\n  .lb-bottombar .btn { flex: 0 1 auto; min-height: 40px; padding: 0 10px; font-size: 13px; }\n  .lb-bottombar {\n    display: flex; align-items: center; gap: 8px; position: fixed; left: 0; right: 0; bottom: 0;\n    z-index: 40; background: var(--surface); border-top: 1px solid var(--line);\n    padding: 8px 12px calc(8px + env(safe-area-inset-bottom));\n  }\n  .lb-palette { flex-direction: row; overflow-x: auto; padding-bottom: 4px; }\n  .lb-pgroup { flex: none; }\n  .lb-prow { flex-wrap: nowrap; }\n  /* ô chọn: nhãn ở trên, ô chọn đủ bề ngang để đọc được phương án; 16px để iPhone không tự phóng to khi chạm */\n  .lb-opt:has(select) { flex: 1 1 100%; flex-direction: column; align-items: stretch; gap: 4px; }\n  .lb-opt select { max-width: none; width: 100%; font-size: 16px; padding: 6px 8px; }\n\n  /* khung vẽ cao cố định; kéo một ngón để di chuyển, chụm hai ngón hoặc nút +/− để phóng to */\n  .lb-stage { position: relative; height: min(64vh, 560px); min-height: 300px; }\n  .lb-svg { width: 100%; height: 100%; }\n  .lb-focusbtn { display: inline-flex; position: absolute; top: 8px; right: 8px; box-shadow: var(--shadow); }\n  .lb-zoom {\n    display: flex; position: absolute; right: 8px; bottom: 8px; gap: 1px;\n    border: 1px solid var(--line); border-radius: var(--r-lg); overflow: hidden; box-shadow: var(--shadow); background: var(--line);\n  }\n  .lb-zbtn {\n    min-width: 40px; height: 40px; border: 0; background: var(--surface); color: var(--ink);\n    font: 600 18px/1 var(--sans, inherit); cursor: pointer; padding: 0 10px;\n  }\n  .lb-zbtn.lb-zfit { font-size: 12.5px; }\n  .lb-zbtn:active { background: var(--acc-wash); }\n\n  /* chế độ toàn màn hình: chỉ còn khung vẽ + công cụ */\n  .lab2.lb-focus .lb-main {\n    position: fixed; inset: 0; z-index: 80; background: var(--bg); gap: 8px;\n    padding: calc(8px + env(safe-area-inset-top)) calc(8px + env(safe-area-inset-right)) calc(8px + env(safe-area-inset-bottom)) calc(8px + env(safe-area-inset-left));\n  }\n  .lab2.lb-focus .lb-stage { flex: 1 1 auto; height: auto; min-height: 0; }\n  .lab2.lb-focus #lbBelow, .lab2.lb-focus .lb-focusbtn { display: none; }\n  .lab2.lb-focus .lb-bottombar { display: none; }\n  .lab2.lb-focus .lb-fbar { display: flex; align-items: center; gap: 8px; }\n  .lb-ftitle { flex: 1; min-width: 0; font-weight: 600; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n  .lab2.lb-focus .lb-factions { display: flex; align-items: center; gap: 8px; }\n  .lab2.lb-focus .lb-sel { min-height: 0; padding: 6px 10px; }\n\n  /* bảng trượt Tình huống + Yêu cầu + Kết quả (mở từ chế độ toàn màn hình) */\n  .lab2.lb-sheet-open .lb-backdrop { display: block; position: fixed; inset: 0; z-index: 84; background: rgba(0,0,0,.35); }\n  .lab2.lb-sheet-open .lb-side {\n    display: flex; position: fixed; left: 0; right: 0; bottom: 0; z-index: 85; top: auto;\n    max-height: 82vh; overflow-y: auto; background: var(--bg); padding: 0 12px calc(12px + env(safe-area-inset-bottom));\n    border-radius: 16px 16px 0 0; box-shadow: 0 -8px 30px rgba(0,0,0,.25);\n  }\n  .lab2.lb-sheet-open .lb-side > * { flex: none; }\n  .lab2.lb-sheet-open .lb-sheethead {\n    display: flex; align-items: center; justify-content: space-between; gap: 8px;\n    position: sticky; top: 0; z-index: 1; background: var(--bg); padding: 12px 0 8px; border-bottom: 1px solid var(--line-soft);\n  }\n}\n\n/* cảm ứng: mũi tên dễ chạm hơn, ẩn gợi ý phím tắt */\n@media (pointer: coarse) {\n  .lb-edge-hit { stroke-width: 26; }\n  .lb-sel kbd { display: none; }\n}\n\n/* điện thoại xoay ngang + toàn màn hình: công cụ cột trái, khung vẽ chiếm phần còn lại */\n@media (max-height: 520px) and (orientation: landscape) {\n  .lab2.lb-focus .lb-main {\n    display: grid; grid-template-columns: 236px minmax(0,1fr); grid-template-rows: auto auto minmax(0,1fr) auto;\n    column-gap: 10px; row-gap: 8px;\n  }\n  .lab2.lb-focus .lb-fbar { grid-column: 1; grid-row: 1; }\n  .lab2.lb-focus .lb-ftitle { display: none; }\n  .lab2.lb-focus .lb-fbar .btn:last-child { margin-left: auto; }\n  .lab2.lb-focus .lb-sel { grid-column: 1; grid-row: 2; font-size: 12.5px; }\n  .lab2.lb-focus .lb-palette { grid-column: 1; grid-row: 3; flex-direction: column; overflow-y: auto; overflow-x: hidden; min-height: 0; }\n  .lab2.lb-focus .lb-prow { flex-wrap: wrap; }\n  .lab2.lb-focus .lb-factions { grid-column: 1; grid-row: 4; flex-wrap: wrap; }\n  .lab2.lb-focus .lb-factions .spacer { display: none; }\n  .lab2.lb-focus .lb-stage { grid-column: 2; grid-row: 1 / -1; }\n  .lab2.lb-sheet-open .lb-side { left: auto; top: 0; width: min(420px, 60vw); max-height: none; border-radius: 16px 0 0 16px; }\n}\n\n/* Khung lab của aws-pro dùng tên lớp và tên màu riêng. Toàn bộ nằm trong .archlab để không đụng phần còn lại của trang học.\n   Màu lấy nguyên từ aws-pro/app.html lúc build (xem build-archlab.mjs). */\n.archlab{--d7:#7A6A3A;--d7-wash:#F1ECDC;--d8:#3F7D6E;--d8-wash:#E1F0EB;font-family:var(--sans);color:var(--ink)}\n.archlab.wrap{max-width:none;margin:0}\n@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .archlab{--d7:#CDBB84;--d7-wash:#2A2515;--d8:#7CC7B4;--d8-wash:#14302A}}\n:root[data-theme=\"dark\"] .archlab{--d7:#CDBB84;--d7-wash:#2A2515;--d8:#7CC7B4;--d8-wash:#14302A}\n\n:where(.archlab) a{color:var(--acc-ink)}\n.archlab code{font-family:var(--mono);font-size:.88em;background:var(--surface-2);padding:1px 5px;border-radius:4px}\n.archlab pre{background:var(--surface-2);border:1px solid var(--line);border-radius:var(--r);padding:10px 12px;overflow-x:auto;font-size:12.5px}\n.archlab pre code{background:none;padding:0;white-space:pre}\n.archlab ul{padding-left:20px;margin:8px 0}\n.archlab kbd{font-family:var(--mono);font-size:11px;border:1px solid var(--line-2);border-radius:4px;padding:0 4px}\n\n.archlab .label{font-size:12.5px;font-weight:600;color:var(--ink-3)}\n.archlab .page-head{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:20px;flex-wrap:wrap}\n.archlab .page-head h1{font-size:clamp(26px,3.4vw,34px)}\n.archlab .page-head .sub{color:var(--ink-2);font-size:14px;margin:6px 0 0;max-width:72ch}\n.archlab .card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg);padding:18px;box-shadow:var(--shadow)}\n.archlab .card h3{font-size:18px;margin-bottom:6px}\n.archlab .chip{display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:2px 8px;font-size:12px;font-weight:600;white-space:nowrap;border:1px solid transparent}\n.archlab .chip.ok{background:var(--ok-wash);color:var(--ok);border-color:currentColor}\n.archlab .chip.bad{background:var(--bad-wash);color:var(--bad);border-color:currentColor}\n.archlab .chip.idle{background:var(--surface-2);color:var(--ink-3);border-color:var(--line)}\n.archlab .chip.acc{background:var(--acc-wash);color:var(--acc-ink);border-color:var(--acc-line)}\n.archlab .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:42px;border-radius:var(--r);border:1px solid var(--line-2);background:var(--surface);text-decoration:none;white-space:nowrap;color:var(--ink);padding:0 18px;cursor:pointer;font-size:14px;font-weight:600}\n.archlab .btn:hover{border-color:var(--ink-3)}\n.archlab .btn.primary{background:var(--acc);border-color:var(--acc);color:var(--on-acc)}\n.archlab .btn.ghost{background:transparent;border-color:transparent;color:var(--ink-2)}\n.archlab .btn.ghost:hover{background:var(--surface-2);color:var(--ink)}\n.archlab .btn.sm{min-height:34px;padding:0 12px;font-size:13px}\n.archlab .btn:disabled{opacity:.42;cursor:not-allowed}\n.archlab .btn.danger{color:var(--bad);border-color:var(--bad);background:transparent}\n.archlab .btn.danger:hover{background:var(--bad-wash)}\n.archlab .row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}\n.archlab .spacer{flex:1 1 auto}\n.archlab .muted{color:var(--ink-2)}\n.archlab .dim{color:var(--ink-3)}\n.archlab .small{font-size:12.5px}\n.archlab .note{border-left:3px solid var(--warn);background:var(--warn-wash);padding:9px 13px;border-radius:0 var(--r) var(--r) 0;font-size:13px}\n.archlab .note.trap{border-left-color:var(--bad);background:var(--bad-wash)}\n.archlab .note.tip{border-left-color:var(--ok);background:var(--ok-wash)}\n.archlab .note>.note-label{display:block;font-size:12px;margin-bottom:3px;font-weight:700}\n.archlab .nextup{display:flex;align-items:center;gap:14px;flex-wrap:wrap;border-color:var(--acc-line);background:var(--acc-wash)}\n.archlab .nextup .what{flex:1 1 260px}\n.archlab .nextup .what b{display:block;font-size:15px}\n.archlab .ldom{margin-top:22px}\n.archlab .ldom-h{display:flex;align-items:baseline;gap:10px;margin-bottom:8px}\n.archlab .ldom-h .tag{font-size:12px;font-weight:700}\n.archlab .ldom-h h2{font-size:19px}\n.archlab .lrow{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:12px;align-items:center;padding:11px 14px;text-decoration:none;color:inherit;border-top:1px solid var(--line-soft)}\n.archlab .lrow:first-child{border-top:0}\n.archlab .lrow:hover{background:var(--surface-2)}\n.archlab .lrow .tk{font-size:12.5px;font-weight:600;color:var(--ink-3)}\n.archlab .lrow .tt{font-size:14px;font-weight:600}\n.archlab .lrow .gd{font-size:12px;color:var(--ink-3);margin-top:1px}\n.archlab .al-crumb{font-size:12.5px;color:var(--ink-3);margin-bottom:8px}\n.archlab .al-crumb a{color:var(--ink-2);text-decoration:none}\n.archlab .al-crumb a:hover{color:var(--acc-ink);text-decoration:underline}\n.archlab .empty{text-align:center;padding:46px 20px;color:var(--ink-3)}\n.archlab .empty .big{font-size:15px;color:var(--ink-2);margin-bottom:6px}\n.archlab .lpractice{border-color:var(--acc-line)}\n@media (max-width:720px){\n  .archlab .lrow{grid-template-columns:36px minmax(0,1fr)}\n  .archlab .lrow .lb-lchips{grid-column:2;justify-content:flex-start}\n}\n\n/* Nhóm khối của Terraform */\n.lb-cat-code{--lb-cat:var(--d2);--lb-cat-wash:var(--d2-wash)}\n.lb-cat-provider{--lb-cat:var(--d3);--lb-cat-wash:var(--d3-wash)}\n.lb-cat-state{--lb-cat:var(--d4);--lb-cat-wash:var(--d4-wash)}\n.lb-cat-run{--lb-cat:var(--d6);--lb-cat-wash:var(--d6-wash)}\n.lb-cat-module{--lb-cat:var(--d1);--lb-cat-wash:var(--d1-wash)}\n.lb-cat-hcp{--lb-cat:var(--d5);--lb-cat-wash:var(--d5-wash)}\n\n/* Màn làm lab: điện thoại nhường thanh dưới cho nút Kiểm tra của lab */\n@media (max-width:760px){\n  body.al-bench .tabs{display:none}\n  body.al-bench{padding-bottom:0}\n}\n.al-toast{position:fixed;bottom:84px;left:50%;transform:translateX(-50%) translateY(12px);background:var(--ink);color:var(--page);padding:9px 17px;border-radius:999px;font-size:13px;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;z-index:100}\n.al-toast.on{opacity:1;transform:translateX(-50%) translateY(0)}\n"+'</style>');
