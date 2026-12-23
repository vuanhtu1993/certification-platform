/* Bảng khớp cho "Ôn theo bảng điểm" (review.js).
 *
 * THEMES  — chủ đề chung của 4 đề. Mục yếu ở đề A gợi ý bài của đề B khi cùng chủ đề.
 * LAB     — mỗi bài Labs (slug) → 1–3 chủ đề. Bài Labs khớp 1–1 với objective của đề.
 * ROWS    — dòng trên score report viết khác objective trong Labs → khớp tay về slug.
 *           Chỉ cần cho CCAR-F (báo cáo diễn đạt lại theo kỹ năng) và CCDV-F (tên skill viết tắt).
 *           CCAO-F và CCAR-P in đúng câu objective nên khớp tự động theo guideQuote.
 *           `x` = chủ đề thêm cho riêng dòng đó (ngoài chủ đề của bài). `l` = nhãn ngắn [en, vi] khi hiện ra
 *           (nhiều dòng CCAR-F cùng khớp một bài nên không dùng tên bài được).
 * Dòng report chép nguyên văn từ 3 score report thật trong claude-certs-score-report/ (22–25/09/2026).
 */
window.REVIEW_MAP = {
  THEMES: {
    loop:    { en: "Agent loop & stop conditions",        vi: "Vòng lặp agent và điều kiện dừng" },
    orch:    { en: "Multi-agent orchestration & handoff", vi: "Điều phối nhiều agent và bàn giao" },
    decomp:  { en: "Task decomposition",                  vi: "Chia nhỏ tác vụ" },
    arch:    { en: "Architecture & app design",           vi: "Kiến trúc và thiết kế ứng dụng" },
    req:     { en: "Requirements & discovery",            vi: "Yêu cầu và khảo sát" },
    prompt:  { en: "Prompt design & iteration",           vi: "Viết và tinh chỉnh prompt" },
    context: { en: "Context, memory & session state",     vi: "Ngữ cảnh, bộ nhớ và trạng thái phiên" },
    cost:    { en: "Cost, latency & caching",             vi: "Chi phí, độ trễ và cache" },
    model:   { en: "Model selection",                     vi: "Chọn model" },
    tools:   { en: "Tool design & selection",             vi: "Thiết kế và chọn tool" },
    mcp:     { en: "MCP, connectors & integration",       vi: "MCP, connector và tích hợp" },
    output:  { en: "Structured output & extraction",      vi: "Đầu ra có cấu trúc" },
    rag:     { en: "Retrieval & knowledge sources",       vi: "Truy hồi và nguồn tri thức" },
    eval:    { en: "Evaluation & output checking",        vi: "Đánh giá và kiểm chứng đầu ra" },
    debug:   { en: "Diagnosis, errors & observability",   vi: "Chẩn đoán, lỗi và giám sát" },
    safety:  { en: "Guardrails, security & enforcement",  vi: "Guardrail, bảo mật và thực thi" },
    human:   { en: "Human review & escalation",           vi: "Người duyệt và chuyển cho người" },
    ethics:  { en: "Ethics, privacy & compliance",        vi: "Đạo đức, quyền riêng tư và tuân thủ" },
    ccode:   { en: "Claude Code configuration",           vi: "Cấu hình Claude Code" },
    comm:    { en: "Stakeholders, lifecycle & workflows", vi: "Bên liên quan, vòng đời và quy trình" },
    product: { en: "Claude product features",             vi: "Tính năng sản phẩm Claude" },
  },

  LAB: {
    /* CCDV-F */
    "workflow-vs-agent": ["arch", "loop"],
    "agent-construction-methods": ["loop", "arch", "safety"],
    "agent-patterns-frameworks": ["orch", "arch", "context"],
    "requirements-functional-infra": ["req"],
    "systems-life-cycle": ["comm"],
    "messages-api-tool-use": ["loop", "context", "tools"],
    "software-engineering-foundations": ["arch"],
    "claude-application-design": ["arch", "context", "output"],
    "configuration-management": ["ccode"],
    "claude-code-operation": ["ccode"],
    "debugging-error-handling": ["debug"],
    "next-token-generation-basics": ["prompt", "model"],
    "realtime-vs-batch-mechanics": ["cost"],
    "model-tier-tradeoffs": ["model", "cost"],
    "prompt-caching-and-token-budget": ["cost", "context"],
    "context-window-management": ["context"],
    "prompt-structure-and-constraints": ["prompt"],
    "structured-output-and-validation": ["output"],
    "untrusted-input-defense": ["safety"],
    "guardrail-layering": ["safety", "human", "ethics"],
    "hook-safety-controls": ["safety", "ccode"],
    "secrets-and-key-management": ["safety", "mcp"],
    "integration-resilience": ["debug", "arch"],
    "claude-code-customization": ["ccode"],
    "evaluation-design": ["eval"],
    "grounding-and-source-citation": ["rag", "prompt", "eval"],
    "tool-schema-and-errors": ["tools", "debug"],
    "mcp": ["mcp"],
    "tool-skill-mcp-tradeoffs": ["mcp", "tools", "ccode"],

    /* CCAO-F */
    "prompt-structure": ["prompt"],
    "task-decomposition": ["decomp", "prompt"],
    "iterating-prompts": ["prompt", "eval"],
    "match-strategy-to-task-type": ["prompt"],
    "checking-output": ["eval"],
    "hallucination-and-bias": ["eval", "ethics"],
    "fact-checking-technique": ["eval"],
    "when-human-review-needed": ["human"],
    "adapting-for-audience": ["prompt", "comm"],
    "choosing-output-format": ["output", "product"],
    "choosing-the-right-feature": ["product"],
    "haiku-sonnet-opus": ["model"],
    "matching-model-to-task": ["model", "cost"],
    "managing-context": ["context"],
    "requirements-and-use-cases": ["req"],
    "research-planning-optimization": ["req", "comm"],
    "solution-design-iteration": ["arch", "eval"],
    "integrate-and-redesign-workflows": ["comm", "arch"],
    "communicate-value-and-limits": ["comm"],
    "project-instructions-and-knowledge": ["product", "rag"],
    "connectors-vs-static-uploads": ["mcp", "rag"],
    "specific-not-vague-instructions": ["prompt"],
    "keeping-configuration-current": ["product", "comm"],
    "when-not-to-use": ["ethics", "human"],
    "data-sensitivity-before-sharing": ["ethics"],
    "following-ai-governance": ["ethics"],
    "ethics-of-ai-use": ["ethics"],
    "diagnosing-poor-output": ["debug", "prompt"],
    "adjusting-from-feedback": ["prompt", "eval"],
    "optimizing-workflows": ["cost", "comm"],

    /* CCAR-F */
    "agentic-loop-lifecycle": ["loop"],
    "agentic-architecture": ["orch"],
    "subagent-spawning-context": ["orch", "context"],
    "workflow-enforcement-handoff": ["safety", "orch", "human"],
    "hooks-tool-interception": ["safety", "ccode"],
    "task-decomposition-strategies": ["decomp"],
    "session-state-resumption": ["context"],
    "tool-design-mcp": ["tools"],
    "mcp-error-responses": ["tools", "debug"],
    "scoped-tool-choice": ["tools"],
    "mcp-server-scoping": ["mcp", "ccode"],
    "builtin-tool-selection": ["tools", "ccode"],
    "claude-md-hierarchy": ["ccode"],
    "slash-commands-skills": ["ccode"],
    "path-specific-rules": ["ccode"],
    "plan-mode-vs-direct": ["ccode", "decomp"],
    "iterative-refinement": ["prompt", "eval"],
    "cicd-integration": ["ccode"],
    "explicit-criteria-precision": ["prompt"],
    "few-shot-consistency": ["prompt", "output"],
    "prompt-structured-output": ["output"],
    "validation-retry-feedback": ["output", "eval"],
    "batch-processing-strategy": ["cost"],
    "multi-instance-review": ["eval"],
    "case-facts-context": ["context"],
    "escalation-ambiguity": ["human"],
    "error-propagation-recovery": ["debug", "orch"],
    "codebase-exploration-context": ["context", "ccode"],
    "confidence-calibration-review": ["human", "eval"],
    "provenance-multi-source-synthesis": ["rag", "eval"],

    /* CCAR-P */
    "business-problem-translation": ["req"],
    "end-to-end-feedback-loops": ["arch"],
    "solution-architecture": ["arch", "loop"],
    "multi-agent-orchestration": ["orch", "loop"],
    "decomposition-boundaries": ["decomp"],
    "business-value-pillars": ["req", "comm"],
    "model-selection-by-workload": ["model"],
    "system-prompt-guardrail-design": ["prompt", "safety"],
    "prompt-technique-selection": ["prompt"],
    "context-window-budgeting": ["context", "cost"],
    "prompt-reuse-caching-skills": ["cost", "prompt"],
    "capability-bloat": ["tools", "safety"],
    "auth-authz-gaps": ["safety", "mcp"],
    "accuracy-latency-tradeoff": ["cost", "model"],
    "observability-at-scale": ["debug"],
    "rag-retrieval": ["rag"],
    "retrieval-strategy-fit": ["rag"],
    "connection-protocols": ["mcp"],
    "progressive-discovery": ["context", "tools"],
    "eval-metrics-definition": ["eval"],
    "eval-harness": ["eval"],
    "ab-testing-and-iteration": ["eval"],
    "diagnosing-system-issues": ["debug"],
    "cost-latency-optimization": ["cost"],
    "observability-and-monitoring": ["debug"],
    "guardrails-safety-controls": ["safety"],
    "llm-failure-modes": ["safety", "debug"],
    "human-in-the-loop-validation": ["human"],
    "regulatory-compliance": ["ethics"],
    "ethical-ai-considerations": ["ethics"],
    "structured-discovery": ["req"],
    "trade-off-communication": ["comm"],
    "feedback-loops-sla": ["comm"],
    "architecture-documentation": ["comm"],
    "lifecycle-phases": ["comm"],
    "team-tooling-configuration": ["ccode"],
    "ai-assisted-dev-workflow": ["ccode"],
    "debugging-operational-support": ["debug", "ccode"],
  },

  ROWS: {
    ccarf: [
      { l: ["Session-end safeguards", "Chốt chặn kết thúc phiên"], t: "Design orchestration-layer safeguards ensuring every agent session ends with a completed resolution or human escalation, regardless of how the agentic loop terminates.", s: "workflow-enforcement-handoff", x: ["loop", "human"] },
      { l: ["Handoff packages", "Gói bàn giao"], t: "Design structured handoff packages that preserve accumulated context, findings, and authorization state when transferring control between agent steps or to a human operator.", s: "workflow-enforcement-handoff", x: ["context"] },
      { l: ["Session resumption", "Tiếp tục phiên cũ"], t: "Apply session resumption techniques—including targeted re-analysis of changed files and context injection—to restore agent state accurately without repeating prior work.", s: "session-state-resumption" },
      { l: ["Dynamic decomposition", "Chia nhỏ việc linh hoạt"], t: "Decompose complex tasks into dynamically generated subtasks that adapt as new information is discovered, rather than executing a fixed sequence regardless of intermediate findings.", s: "task-decomposition-strategies" },
      { l: ["Hooks for business rules", "Hook cho luật nghiệp vụ"], t: "Apply PreToolUse and PostToolUse hook patterns to enforce business rules and policy constraints not delegated to model discretion.", s: "hooks-tool-interception" },
      { l: ["Agent loop & stop_reason", "Vòng lặp agent và stop_reason"], t: "Explain how the agentic loop uses model responses and stop_reason signals to decide whether to continue tool execution or terminate and return a final response.", s: "agentic-loop-lifecycle" },
      { l: ["Custom slash commands", "Slash command tự tạo"], t: "Create and deploy custom slash commands in the correct project or user directory so they are available to intended users and invoked on demand for task-specific workflows.", s: "slash-commands-skills" },
      { l: ["Iterative refinement", "Tinh chỉnh qua nhiều vòng"], t: "Structure iterative refinement workflows by providing concrete input-output examples, targeted feedback on specific failures, and batched issue descriptions for consolidated evaluation.", s: "iterative-refinement" },
      { l: ["Plan mode vs direct", "Plan mode hay làm thẳng"], t: "Determine when to use plan mode versus direct execution based on task scope, reversibility, architectural uncertainty, and the need for stakeholder review before implementation.", s: "plan-mode-vs-direct" },
      { l: ["Hooks/settings vs CLAUDE.md", "Hook, settings hay CLAUDE.md"], t: "Distinguish instructions that must be enforced through settings permissions or hooks from those appropriately placed in CLAUDE.md, and restructure configurations accordingly.", s: "claude-md-hierarchy", x: ["safety"] },
      { l: ["Choosing a config mechanism", "Chọn cơ chế cấu hình"], t: "Select the correct Claude Code configuration mechanism—CLAUDE.md, .claude/rules/ with glob patterns, Skills, hooks, or settings permissions—based on guidance type and when it should apply.", s: "path-specific-rules" },
      { l: ["PostToolUse quality hooks", "Hook kiểm chất lượng sau khi sửa file"], t: "Implement PostToolUse hooks that automatically enforce code quality constraints—such as formatting, linting, or test execution—after every file edit, independent of model instruction-following.", s: "hooks-tool-interception" },
      { l: ["Codebase exploration", "Khám phá codebase"], t: "Apply systematic codebase exploration strategies using Grep, Glob, and Read tools that build incremental understanding while managing context window constraints.", s: "builtin-tool-selection", x: ["context"] },
      { l: ["MCP & settings scope", "Phạm vi MCP và settings"], t: "Configure MCP servers and project settings at the correct scope—project-level for shared team tooling and user-level for personal or experimental configurations.", s: "mcp-server-scoping" },
      { l: ["Context across long sessions", "Giữ ngữ cảnh qua phiên dài"], t: "Apply context management strategies—subagent isolation, scratchpad files, and targeted file reading—to sustain coherent codebase exploration across sessions exceeding context limits.", s: "codebase-exploration-context" },
      { l: ["@ refs, CLAUDE.md or inline", "@, CLAUDE.md hay gõ trực tiếp"], t: "Select the appropriate method for providing project context to Claude Code—@ references, CLAUDE.md, or inline description—based on reusability, specificity, and cross-session need.", s: "claude-md-hierarchy", x: ["context"] },
      { l: ["Stateless API & history", "API không nhớ, phải gửi lại lịch sử"], t: "Explain why conversation history must be explicitly included in each API request and identify the correct mechanism for maintaining state across multiple turns in a stateless API.", s: "agentic-loop-lifecycle", x: ["context"] },
      { l: ["Escalation criteria", "Tiêu chí chuyển cho người"], t: "Apply escalation decision criteria to determine when an agent should immediately honor a human escalation request versus attempt autonomous resolution using available tools.", s: "escalation-ambiguity" },
      { l: ["Review routing by confidence", "Chia việc duyệt theo độ tự tin"], t: "Design human review routing strategies that direct extractions to reviewers based on confidence scores, document characteristics, and field-level ambiguity rather than random sampling.", s: "confidence-calibration-review" },
      { l: ["Sync vs Batch API", "API đồng bộ hay Batch"], t: "Select the appropriate API processing mode—synchronous Messages API or asynchronous Message Batches API—based on latency requirements, workflow blocking behavior, and acceptable processing windows.", s: "batch-processing-strategy" },
      { l: ["Structured output method", "Chọn cách ra đầu ra có cấu trúc"], t: "Select and implement the most reliable structured output method—tool use with JSON schema, prompt-based formatting, or prefilled responses—based on required schema compliance strictness.", s: "prompt-structured-output" },
      { l: ["Extraction schema design", "Thiết kế schema trích xuất"], t: "Design extraction schemas with optional fields, nullable values, and appropriate enum definitions that allow the model to accurately represent missing or ambiguous information without fabricating values.", s: "prompt-structured-output" },
      { l: ["Tool use + tool_choice", "Tool use và tool_choice"], t: "Implement tool use with defined JSON schemas to enforce structured output compliance, and configure tool_choice to guarantee tool invocation when conversational responses would cause downstream failures.", s: "prompt-structured-output", x: ["tools"] },
      { l: ["Extraction accuracy", "Độ chính xác trích xuất"], t: "Apply extraction accuracy patterns—structured schemas with optional fields, format normalization instructions, and few-shot examples—to reduce hallucination and improve consistency across varied document formats.", s: "few-shot-consistency" },
      { l: ["Error feedback loops", "Vòng phản hồi lỗi"], t: "Design feedback loop mechanisms that capture structured metadata about model errors and use those patterns to improve prompts, schemas, or few-shot examples in future iterations.", s: "validation-retry-feedback" },
      { l: ["MCP error handling", "Xử lý lỗi MCP"], t: "Implement MCP tool error handling that surfaces structured, type-specific error information to the agent—including recoverability status and suggested next actions—rather than generic failure messages.", s: "mcp-error-responses" },
      { l: ["Tool descriptions", "Mô tả tool"], t: "Improve tool selection reliability by expanding tool descriptions with use-case examples, input format specifications, and explicit disambiguation guidance for semantically similar tools.", s: "tool-design-mcp" },
      { l: ["MCP integration & auth", "Tích hợp MCP và xác thực"], t: "Integrate MCP servers into Claude Code and agent applications by selecting the correct server scope, configuring authentication via environment variable expansion, and verifying tool discovery.", s: "mcp-server-scoping", x: ["safety"] },
      { l: ["tool_choice & tool order", "tool_choice và thứ tự gọi tool"], t: "Configure the tool_choice parameter to guarantee tool invocation when structured output is required, and sequence multi-tool workflows so prerequisite data is obtained before dependent tools are called.", s: "scoped-tool-choice" },
    ],
    ccdv: [
      { t: "Agent Architecture", s: "workflow-vs-agent" },
      { t: "Agent Construction", s: "agent-construction-methods" },
      { t: "Agent Patterns", s: "agent-patterns-frameworks" },
      { t: "Understanding Reqs", s: "requirements-functional-infra" },
      { t: "Systems Life Cycle", s: "systems-life-cycle" },
      { t: "Claude API Mechanics", s: "messages-api-tool-use" },
      { t: "SW Eng Foundations", s: "software-engineering-foundations" },
      { t: "Claude App Design", s: "claude-application-design" },
      { t: "Config Management", s: "configuration-management" },
      { t: "Claude Code Operation", s: "claude-code-operation" },
      { t: "Debugging", s: "debugging-error-handling" },
      { t: "LLM Fundamentals", s: "next-token-generation-basics" },
      { t: "Tech Fundamentals", s: "realtime-vs-batch-mechanics" },
      { t: "Model Selection", s: "model-tier-tradeoffs" },
      { t: "Cost/Token Management", s: "prompt-caching-and-token-budget" },
      { t: "Context Engineering", s: "context-window-management" },
      { t: "Prompt Engineering", s: "prompt-structure-and-constraints" },
      { t: "Output Handling", s: "structured-output-and-validation" },
      { t: "AI App Security", s: "untrusted-input-defense" },
      { t: "Guardrails", s: "guardrail-layering" },
      { t: "Hooks", s: "hook-safety-controls" },
      { t: "Indentity/Secrets", s: "secrets-and-key-management" },
      { t: "Identity/Secrets", s: "secrets-and-key-management" },
      { t: "Tool Implementation", s: "tool-schema-and-errors" },
      { t: "MCP Dev", s: "mcp" },
      { t: "Agentic Customization", s: "tool-skill-mcp-tradeoffs" },
      { t: "Integration Resilience", s: "integration-resilience" },
      { t: "Claude Code Customization", s: "claude-code-customization" },
      { t: "Evaluation Design", s: "evaluation-design" },
      { t: "Grounding and Source Citation", s: "grounding-and-source-citation" },
    ],
  },

  /* mã đề trên report → thư mục đề trong Labs */
  CODES: { "CCAO-F": "ccao", "CCDV-F": "ccdv", "CCAR-F": "ccarf", "CCAR-P": "ccarp" },
};

/* "Ôn theo bảng điểm" — tab Review của Labs.
 * Người dùng nộp score report (PDF) → đọc ngay trong trình duyệt → các mục chưa đạt 100%
 * → bài Labs + câu hỏi nên ôn, cho chính đề đó hoặc cho đề khác (qua chủ đề chung, xem data/review-map.js).
 * Chỉ lưu mã đề, ngày, điểm, các dòng mục + %; không lưu tên, mã thí sinh, ảnh.
 * app.html gọi REVIEW.render(ctx) rồi REVIEW.mount(el, ctx). Phần đọc report (REVIEW.parse*) không cần DOM,
 * chạy được cả trong node để kiểm thử. */
(function(root){
  "use strict";
  var M = root.REVIEW_MAP || { THEMES:{}, LAB:{}, ROWS:{}, CODES:{} };
  var RLS = "learn-review-v1";
  // pdf.js bản cố định; chỉ chạy khi mã băm SHA-256 khớp (audit F-03). Đổi bản thì tải file về và tính lại mã băm.
  var PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/";
  var PDFJS_SHA256 = {
    "pdf.min.mjs": "27fc2a057a00f92a4334ad06e17dbd7259912954e9fb7f76400bcca5fd190a9c",
    "pdf.worker.min.mjs": "1baa1844c89c80a5b2797c916e75ab29254be46d8e9cb53cb6364d7aad84be36"
  };
  var PCTS = [0, 25, 33, 50, 67, 75, 100];

  // ── khớp chữ: dòng report ↔ objective của bài Labs ──
  var STOP = {}; "the and for with that from into when based than such are its their using used use this each own not rather between across".split(" ").forEach(function(w){ STOP[w]=1; });
  function norm(s){ return String(s||"").toLowerCase().replace(/[—–\-/]/g," ").replace(/[^a-z0-9_ ]+/g," ").replace(/\s+/g," ").trim(); }
  function toks(s){ var o={}; norm(s).split(" ").forEach(function(w){ if(w.length>2 && !STOP[w]) o[w]=1; }); return o; }
  function sim(a,b){
    var A=toks(a), B=toks(b), na=0, nb=0, both=0, k;
    for(k in A){ na++; if(B[k]) both++; } for(k in B) nb++;
    return na&&nb ? 2*both/(na+nb) : 0;
  }
  function T(o,lang){ if(o==null) return ""; if(typeof o==="string") return o; return o[lang]||o.en||o.vi||""; }

  // ── đọc report ──
  function header(text){
    var g=function(re){ var m=text.match(re); return m?m[1].trim():null; };
    return {
      code: g(/EXAM CODE:\s*([A-Z]{2,6}-[A-Z])/),
      score: +g(/YOUR SCORE:\s*(\d{2,4})/)||null,
      pass: +g(/PASSING SCORE:\s*(\d{2,4})/)||null,
      grade: g(/GRADE:\s*(Pass|Fail)/i),
      date: g(/DATE:\s*(?:[A-Za-z]+,\s*)?([A-Za-z]+ \d{1,2}, \d{4})/),
    };
  }
  function joinLines(lines){
    return lines.reduce(function(acc,l){
      l=l.trim(); if(!acc) return l;
      return /[A-Za-z]-$/.test(acc) ? acc+l : acc+" "+l;   // "input-" + "output" → "input-output"
    },"").replace(/\s+/g," ").trim();
  }
  // items: [{str, x, y, page}] (y tính từ đáy trang, như pdf.js). Mỗi dòng chữ thuộc về ô % gần nhất theo chiều dọc.
  function parseItems(items){
    var all=items.filter(function(it){ return it.str && it.str.trim(); });
    var head=header(all.map(function(it){ return it.str; }).join("\n"));
    var hdr=all.filter(function(it){ return /TEST OBJECTIVES|PERCENT CORRECT/.test(it.str); })[0];
    var rows=[], pages={};
    all.forEach(function(it){ (pages[it.page]=pages[it.page]||[]).push(it); });
    Object.keys(pages).map(Number).sort(function(a,b){ return a-b; }).forEach(function(p){
      var its=pages[p].filter(function(it){ return !(hdr && it.page===hdr.page && it.y>=hdr.y-1); });
      var pct=its.filter(function(it){ return /^\d{1,3}%$/.test(it.str.trim()); }).sort(function(a,b){ return b.y-a.y; });
      if(!pct.length) return;
      var minX=Math.min.apply(null,pct.map(function(it){ return it.x; }));
      var buckets=pct.map(function(){ return []; });
      its.forEach(function(it){
        if(/^\d{1,3}%$/.test(it.str.trim()) || it.x>=minX-4) return;
        var best=0, bd=1e9;
        pct.forEach(function(q,i){ var d=Math.abs(q.y-it.y); if(d<bd){ bd=d; best=i; } });
        if(bd<40) buckets[best].push(it);
      });
      pct.forEach(function(q,i){
        var lines=buckets[i].sort(function(a,b){ return (b.y-a.y)||(a.x-b.x); }).map(function(it){ return it.str; });
        var t=joinLines(lines);
        if(t) rows.push({ t:t, p:parseInt(q.str,10) });
      });
    });
    return { head:head, rows:rows };
  }
  function matchRows(cert, rows, labs){
    var cands=[];
    (M.ROWS[cert]||[]).forEach(function(r){ cands.push({ t:r.t, s:r.s, x:r.x||[] }); });
    labs.filter(function(l){ return l.cert===cert; }).forEach(function(l){
      [l.guideQuote, T(l.objective,"en"), T(l.title,"en")].forEach(function(t){ if(t) cands.push({ t:typeof t==="string"?t:T(t,"en"), s:l.slug, x:[] }); });
    });
    var total=0;
    var out=rows.map(function(r){
      var best=null, bs=0;
      cands.forEach(function(c){ var v=norm(c.t)===norm(r.t)?1:sim(r.t,c.t); if(v>bs){ bs=v; best=c; } });
      total+=bs;
      return bs>=0.45 ? { t:r.t, p:r.p, s:best.s, x:best.x } : { t:r.t, p:r.p, s:null, x:[] };
    });
    return { rows:out, fit: rows.length ? total/rows.length : 0 };
  }
  // report → {code, cert, date, score, pass, rows:[{t,p,s,x}]} — đoán đề theo mã, không có mã thì chọn đề khớp nhất
  function buildReport(parsed, labs){
    var code=parsed.head.code, cert=code && M.CODES[code];
    var m;
    if(cert) m=matchRows(cert, parsed.rows, labs);
    else {
      Object.keys(M.CODES).forEach(function(c){ var k=M.CODES[c], r=matchRows(k, parsed.rows, labs); if(!m || r.fit>m.fit){ m=r; cert=k; code=c; } });
    }
    return { code:code, cert:cert, date:parsed.head.date, score:parsed.head.score, pass:parsed.head.pass, rows:m?m.rows:[] };
  }

  // ── lưu trữ (chỉ trong trình duyệt này) ──
  // bảng điểm trong bộ nhớ có thể đến từ site cũ hay mã tiến độ: đọc vào chỉ giữ đúng kiểu, số qua Number() (audit F-01)
  function cleanRep(r){
    if(!r || typeof r!=="object" || Array.isArray(r)) return null;
    var n=function(v){ return v==null || v==="" || !isFinite(+v) ? null : +v; };
    var id=function(v){ return v!=null && /^[\w.:-]{1,80}$/.test(String(v)) ? String(v) : null; };
    var str=function(v,max){ return v==null ? null : String(v).slice(0,max); };
    return { code:str(r.code,20), cert:id(r.cert), date:str(r.date,40), score:n(r.score), pass:n(r.pass), manual:r.manual===true,
      rows:Array.isArray(r.rows) ? r.rows.filter(function(x){ return x && typeof x==="object"; }).map(function(x){
        return { t:str(x.t,300)||"", p:n(x.p)||0, s:id(x.s), x:Array.isArray(x.x) ? x.x.map(id).filter(Boolean) : [] };
      }) : [] };
  }
  function loadStore(){ try{ var s=JSON.parse(localStorage.getItem(RLS)); if(!s || typeof s!=="object" || !Array.isArray(s.reports)) return { reports:[] }; s.reports=s.reports.map(cleanRep).filter(Boolean); return s; }catch(e){ return { reports:[] }; } }
  function saveStore(s){ try{ localStorage.setItem(RLS, JSON.stringify(s)); }catch(e){} }
  function answersStore(){ try{ return JSON.parse(localStorage.getItem("learn-answers-v1"))||{}; }catch(e){ return {}; } }
  function addReport(rep){
    var s=loadStore();
    s.reports=s.reports.filter(function(r){ return r.code!==rep.code; });   // một đề giữ bảng điểm mới nhất
    rep.id=rep.code+"-"+Date.now();
    s.reports.push(rep); saveStore(s); return s;
  }

  // ── chấm ưu tiên ──
  function themesOf(row){
    var t=(M.LAB[row.s]||[]).slice();
    (row.x||[]).forEach(function(x){ if(t.indexOf(x)<0) t.push(x); });
    return t;
  }
  function plan(target, reports, D){
    var W={}, src={}, direct={};
    reports.forEach(function(rep){
      rep.rows.forEach(function(row){
        if(row.p>=100 || !row.s) return;
        var miss=(100-row.p)/100, ref={ rep:rep, row:row };
        if(rep.cert===target){ (direct[row.s]=direct[row.s]||[]).push(ref); }
        themesOf(row).forEach(function(t){ W[t]=(W[t]||0)+miss; (src[t]=src[t]||[]).push(ref); });
      });
    });
    var doms=(D.certs[target]||{}).domains||{}, maxW=0;
    Object.keys(doms).forEach(function(k){ maxW=Math.max(maxW, +doms[k].w||0); });
    var items=[];
    D.labs.filter(function(l){ return l.cert===target && l.status==="ready"; }).forEach(function(l){
      var th=M.LAB[l.slug]||[], score=0, refs=[], seen={};
      th.forEach(function(t){ if(W[t]){ score+=W[t]; (src[t]||[]).forEach(function(r){ var k=r.rep.code+"|"+r.row.t; if(!seen[k]){ seen[k]=1; refs.push({ rep:r.rep, row:r.row }); } }); } });
      score=th.length ? score/Math.sqrt(th.length) : 0;
      (direct[l.slug]||[]).forEach(function(r){
        score+=3*(100-r.row.p)/100;
        var k=r.rep.code+"|"+r.row.t; if(!seen[k]){ seen[k]=1; refs.push({ rep:r.rep, row:r.row }); }
      });
      if(score<=0) return;
      var dw=doms[l.domain]?+doms[l.domain].w:0;
      score*=0.6+0.4*(maxW?dw/maxW:1);
      var dk={}; (direct[l.slug]||[]).forEach(function(r){ dk[r.rep.code+"|"+r.row.t]=1; });
      refs.forEach(function(r){ r.d=!!dk[r.rep.code+"|"+r.row.t]; });
      refs.sort(function(a,b){ return (b.d-a.d)||(a.row.p-b.row.p); });   // mục sai trực tiếp của bài này đứng trước
      items.push({ lab:l, score:score, refs:refs, isDirect:!!direct[l.slug], themes:th, dw:dw });
    });
    items.sort(function(a,b){ return b.score-a.score; });
    // 3 mức. Có bảng điểm của chính đề đích: mục sai trực tiếp = ưu tiên cao, thêm tối đa 6 bài liên quan.
    // Chưa có: tối đa 8 bài ưu tiên cao (≥60% điểm bài đầu) + tới 18 bài nên ôn (≥35%). Còn lại ẩn mặc định.
    var dir=items.filter(function(it){ return it.isDirect; }), ind=items.filter(function(it){ return !it.isDirect; });
    var top=ind.length?ind[0].score:0;
    if(dir.length){
      dir.forEach(function(it){ it.tier=1; });
      ind.forEach(function(it,i){ it.tier = i<6 && it.score>=0.35*top ? 2 : 3; });
    } else {
      ind.forEach(function(it,i){ it.tier = i<8 && it.score>=0.6*top ? 1 : i<18 && it.score>=0.35*top ? 2 : 3; });
    }
    items=dir.concat(ind).sort(function(a,b){ return (a.tier-b.tier)||(b.score-a.score); });
    return items;
  }

  // ── giao diện ──
  var ui={ showAll:false, open:{}, err:null, busy:false, manual:null, manualVals:{} };

  // đề đích = đề đang mở trong app (UAT 26/09: mỗi đề 1 vùng riêng, tab Điểm yếu nằm trong đề).
  // Phần dưới chỉ là dự phòng khi app chưa có đề hợp lệ, để render không vỡ.
  function defaultTarget(ctx, store){
    if(ctx.state.cert && ctx.D.certs[ctx.state.cert]) return ctx.state.cert;
    var have={}; store.reports.forEach(function(r){ have[r.cert]=1; });
    var free=ctx.order.filter(function(c){ return ctx.D.certs[c] && !have[c]; });
    if(store.reports.length && free.length) return free[0];
    var last=store.reports[store.reports.length-1];
    return last ? last.cert : ctx.state.cert;
  }
  // nhãn ngắn cho một dòng report: nhãn riêng trong ROWS (CCAR-F) → tên bài Labs → chữ gốc
  function rowLabel(ctx, rep, row, useTitle){
    var lang=ctx.state.lang, n=norm(row.t);
    var r=(M.ROWS[rep.cert]||[]).filter(function(x){ return x.l && norm(x.t)===n; })[0];
    if(r) return r.l[lang==="en"?0:1];
    var lab=row.s && ctx.D.labs.filter(function(l){ return l.slug===row.s; })[0];
    return lab ? T(useTitle?lab.title:lab.objective, lang) : row.t;
  }
  var MONTHS="January February March April May June July August September October November December".split(" ");
  function fmtDate(d, lang){
    var m=d && String(d).match(/([A-Za-z]+) (\d{1,2}), (\d{4})/), mi=m?MONTHS.indexOf(m[1]):-1;
    if(mi<0 || lang==="en") return d||"";
    return ("0"+m[2]).slice(-2)+"/"+("0"+(mi+1)).slice(-2)+"/"+m[3];
  }
  function pctClass(p){ return p>=100?"ok":p>=67?"mid":"low"; }

  function render(ctx){
    var L=ctx.L, esc=ctx.esc, lang=ctx.state.lang, store=loadStore(), reps=store.reports;
    var target=defaultTarget(ctx, store), tCode=ctx.D.certs[target].code;
    var items=reps.length ? plan(target, reps, ctx.D) : [];
    var ans=answersStore();
    var main=items.filter(function(it){ return it.tier<3; });
    var nQ=0, nDone=0;
    main.forEach(function(it){ (it.lab.questionIds||[]).forEach(function(id){ nQ++; if(ans[id]) nDone++; }); });

    var h='<div class="rv'+(reps.length?' has-reps':'')+'">';
    // cột trái: bảng điểm đã nộp + chọn đề cần ôn
    h+='<aside class="rv-side">';
    h+='<p class="rv-kick">'+L("Score report review","Ôn theo bảng điểm")+'</p>';
    h+='<h1 class="rv-h1">'+(reps.length ? L("Your score reports","Bảng điểm của bạn") : L("Upload a score report","Nộp bảng điểm"))+'</h1>';
    h+='<p class="rv-lede">'+L("Drop the PDF score report from a Claude exam. Every section below 100% becomes a lesson and a set of questions to practise — for the same exam, or for the next one you are taking.",
       "Thả file PDF bảng điểm của kỳ thi Claude vào đây. Mỗi mục chưa đạt 100% sẽ thành bài học và bộ câu hỏi để luyện — cho chính đề đó, hoặc cho đề bạn sắp thi.")+'</p>';
    h+='<label class="rv-drop'+(ui.busy?" busy":"")+'" id="rv-drop"><input type="file" accept="application/pdf,.pdf" id="rv-file" multiple class="rv-sr">'
      +'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 17v-6"/><path d="M9.5 13.5 12 11l2.5 2.5"/><\/svg>'
      +'<span><b>'+(ui.busy?L("Reading the report…","Đang đọc bảng điểm…"):L("Choose or drop PDF","Chọn hoặc thả file PDF"))+'</b>'
      +'<small>'+L("Read on this device only. Name, candidate ID and photo are not kept.","Đọc ngay trên máy này. Không lưu tên, mã thí sinh, ảnh.")+'</small></span></label>';
    if(ui.err) h+='<p class="rv-err" role="alert">'+esc(ui.err)+'</p>';
    h+='<button type="button" class="btn link rv-manual-btn" data-rv="manual">'+L("No PDF or offline? Enter the percentages by hand","Không có PDF hoặc mất mạng? Nhập tay phần trăm")+'</button>';
    if(ui.manual) h+=renderManual(ctx);

    if(reps.length){
      h+='<ul class="rv-reps">';
      reps.slice().sort(function(a,b){ return ctx.order.indexOf(a.cert)-ctx.order.indexOf(b.cert); }).forEach(function(r){
        var weak=r.rows.filter(function(x){ return x.p<100; }).sort(function(a,b){ return a.p-b.p; });
        var open=ui.open["rep-"+r.code];
        h+='<li class="rv-rep" style="--c:'+ctx.color[r.cert]+'"><div class="rv-rep-top"><span class="dot"></span><b>'+esc(r.code)+'</b>'
          +(r.score?'<span class="rv-score">'+r.score+(r.pass?'<small>/'+L("pass ","đỗ ")+r.pass+'</small>':'')+'</span>':'<span class="rv-score"><small>'+L("entered by hand","nhập tay")+'</small></span>')
          +'<button type="button" class="rv-x" data-rv="del" data-arg="'+esc(r.code)+'" aria-label="'+L("Remove","Xoá")+' '+esc(r.code)+'">×</button></div>'
          +'<button type="button" class="rv-rep-sum" data-rv="toggle" data-arg="rep-'+esc(r.code)+'" aria-expanded="'+(open?"true":"false")+'">'
          +(weak.length ? L(weak.length+" of "+r.rows.length+" sections below 100%", weak.length+"/"+r.rows.length+" mục chưa đạt 100%") : L("All sections at 100%","Mọi mục đều 100%"))
          +(r.date?' · '+esc(fmtDate(r.date,lang)):'')+' <span aria-hidden="true">'+(open?"▾":"▸")+'</span></button>';
        if(open){
          h+='<ol class="rv-rows">'+weak.map(function(x){
            return '<li title="'+esc(x.t)+'"><span class="rv-pct '+pctClass(x.p)+'">'+x.p+'%</span><span class="rv-rowt">'+esc(rowLabel(ctx,r,x,true))
              +(x.s?'':'<em> · '+L("no matching lesson","chưa khớp bài nào")+'</em>')+'</span></li>';
          }).join("")+'</ol>';
        }
        h+='</li>';
      });
      h+='</ul>';
    }
    h+='</aside>';

    // cột phải: kế hoạch ôn cho đề đã chọn
    h+='<section class="rv-main" aria-labelledby="rv-plan-h">';
    if(!reps.length){
      h+='<div class="rv-empty"><h2 id="rv-plan-h">'+L("No score report yet","Chưa có bảng điểm nào")+'</h2>'
        +'<p>'+L("After you upload one, this list shows the "+tCode+" lessons to review first, why each one was picked, and the questions to practise. A report from any Claude exam works — topics you missed there carry over to "+tCode+".",
                 "Khi bạn nộp bảng điểm, danh sách này sẽ hiện các bài "+tCode+" cần ôn trước, lý do chọn từng bài, và các câu hỏi để luyện. Bảng điểm của đề Claude nào cũng dùng được — chủ đề bạn làm sai ở đề đó sẽ được tính sang "+tCode+".")+'</p>'
        +'<ol class="rv-steps"><li>'+L("Download the score report PDF from Pearson VUE.","Tải file PDF bảng điểm từ Pearson VUE.")+'</li><li>'+L("Drop it in the upload box, or enter the percentages by hand.","Thả vào ô nộp bảng điểm, hoặc nhập tay phần trăm.")+'</li><li>'+L("The lessons to review for "+tCode+" appear here.","Bài cần ôn cho "+tCode+" sẽ hiện ở đây.")+'</li></ol></div>';
      h+='</section></div>';
      return h;
    }

    var sameExam=reps.some(function(r){ return r.cert===target; });
    var shown=ui.showAll?items:main;
    h+='<header class="rv-plan-head"><h2 id="rv-plan-h">'+(items.length
        ? L(main.length+" lessons to review for "+tCode, "Cần ôn "+main.length+" bài cho "+tCode)
        : L("Nothing to review for "+tCode, "Không có gì cần ôn cho "+tCode))+'</h2>';
    if(items.length){
      h+='<p class="rv-meta"><b>'+nQ+'</b> '+L("questions","câu hỏi")+' · '+L("about ","khoảng ")+'<b>'+Math.max(5,Math.round(nQ*1.5/5)*5)+'</b> '+L("minutes","phút")
        +' · '+L("done ","đã làm ")+'<b>'+nDone+'/'+nQ+'</b></p>'
        +'<div class="rv-bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+nQ+'" aria-valuenow="'+nDone+'"><i style="width:'+(nQ?Math.round(nDone*100/nQ):0)+'%"></i></div>'
        +'<p class="rv-how">'+(sameExam
          ? L("Sections you missed on this exam come first; related topics from your other reports follow.","Mục bạn làm sai ở chính đề này đứng đầu; sau đó là chủ đề liên quan từ các bảng điểm khác.")
          : L("You have no report for "+tCode+" yet, so lessons are picked by topics you missed on your other exams, weighted by how heavily "+tCode+" tests that domain.",
              "Bạn chưa có bảng điểm "+tCode+", nên bài được chọn theo chủ đề bạn làm sai ở các đề khác, nhân với trọng số domain đó trong "+tCode+"."))+'</p>';
    } else {
      h+='<p class="rv-how">'+L("None of the sections you missed relate to a lesson in this exam.","Các mục bạn chưa đạt không liên quan tới bài nào của đề này.")+'</p>';
    }
    h+='</header>';

    if(items.length){
      var TIER={1:L("Top priority","Ưu tiên cao"),2:L("Worth reviewing","Nên ôn"),3:L("Less related","Liên quan ít hơn")}, lastTier=0;
      h+='<ol class="rv-list">';
      shown.forEach(function(it,i){
        if(it.tier!==lastTier){ lastTier=it.tier; h+='<li class="rv-tier t'+it.tier+'"><span>'+TIER[it.tier]+'</span></li>'; }
        var l=it.lab, ids=l.questionIds||[], done=0, ok=0;
        ids.forEach(function(id){ if(ans[id]){ done++; if(ans[id].ok) ok++; } });
        var dom=ctx.D.certs[target].domains[l.domain]||{};
        var key="lab-"+l.slug, open=ui.open[key];
        var first=ids.filter(function(id){ return !ans[id]; })[0]||ids[0];
        h+='<li class="rv-item'+(done===ids.length&&ids.length?' done':'')+'"><span class="rv-n">'+(i+1)+'</span><div class="rv-body">'
          +'<p class="rv-dom">'+esc(tCode)+' · D'+l.domain+' '+esc(T(dom,lang))+' · '+it.dw+'%</p>'
          +'<h3>'+esc(T(l.title,lang))+'</h3>'
          +'<p class="rv-lead">'+esc(T(l.lead,lang))+'</p>'
          +'<p class="rv-why"><span class="rv-k">'+L("Why","Vì sao")+'</span>'
          +it.refs.slice(0,3).map(function(r){
            return '<span class="rv-chip" title="'+esc(r.row.t)+'"><span class="rv-pct '+pctClass(r.row.p)+'">'+r.row.p+'%</span>'+esc(r.rep.code)+' · '+esc(rowLabel(ctx,r.rep,r.row,false))+'</span>';
          }).join("")+(it.refs.length>3?'<span class="rv-more">+'+(it.refs.length-3)+'</span>':'')+'</p>'
          +'<div class="rv-acts"><button type="button" class="btn primary sm" data-rv="go" data-arg="'+l.slug+'|'+(first||"")+'">'
          +(done&&done<ids.length ? L("Continue · question "+(done+1)+"/"+ids.length,"Làm tiếp · câu "+(done+1)+"/"+ids.length)
            : done===ids.length&&ids.length ? L("Redo "+ids.length+" questions","Làm lại "+ids.length+" câu") : L("Do "+ids.length+" questions","Làm "+ids.length+" câu"))+'</button>'
          +'<button type="button" class="btn sm" data-rv="go" data-arg="'+l.slug+'|">'+L("Read the lesson","Đọc bài")+'</button>'
          +'<span class="rv-prog">'+(done?L(ok+"/"+done+" correct",ok+"/"+done+" đúng"):L("not started","chưa làm"))+'</span>'
          +'<button type="button" class="rv-qtog" data-rv="toggle" data-arg="'+key+'" aria-expanded="'+(open?"true":"false")+'">'+L("Questions","Danh sách câu")+' '+(open?"▾":"▸")+'</button></div>';
        if(open){
          h+='<ul class="rv-qs">'+ids.map(function(id){
            var q=ctx.D.questions.filter(function(x){ return x.id===id; })[0]; if(!q) return "";
            var r=ans[id], st=r?(r.ok?"ok":"bad"):"todo";
            var stem=(lang==="vi"&&q.q_vi?q.q_vi:q.q).replace(/\s+/g," ");
            return '<li><button type="button" data-rv="go" data-arg="'+l.slug+'|'+id+'"><span class="rv-st '+st+'" aria-label="'+(st==="ok"?L("correct","đúng"):st==="bad"?L("wrong","sai"):L("not done","chưa làm"))+'">'+(st==="ok"?"✓":st==="bad"?"✗":"")+'</span>'
              +'<span class="rv-qn">'+L("Q","Câu")+' '+q.n+'</span><span class="rv-qt">'+esc(stem.length>150?stem.slice(0,147)+"…":stem)+'</span></button></li>';
          }).join("")+'</ul>';
        }
        h+='</div></li>';
      });
      h+='</ol>';
      var rest=items.length-main.length;
      if(rest) h+='<button type="button" class="btn rv-all" data-rv="all">'+(ui.showAll?L("Hide less related lessons","Ẩn bài liên quan ít hơn"):L("Show "+rest+" less related lessons","Hiện thêm "+rest+" bài liên quan ít hơn"))+'</button>';
    }
    h+='</section></div>';
    return h;
  }

  function renderManual(ctx){
    var L=ctx.L, esc=ctx.esc, lang=ctx.state.lang, c=ui.manual;
    var h='<div class="rv-man"><div class="seg" role="group">'+ctx.order.filter(function(k){ return ctx.D.certs[k]; }).map(function(k){
      return '<button type="button" data-rv="mcert" data-arg="'+k+'"'+(k===c?' class="on"':'')+' style="--c:'+ctx.color[k]+'"><span class="dot"></span>'+esc(ctx.short[k])+'</button>';
    }).join("")+'</div>';
    var rows=manualRows(ctx, c);
    h+='<p class="rv-note">'+L("Set the percent shown on your report for each section. Leave “—” for sections not on it.","Chọn đúng % in trên bảng điểm cho từng mục. Mục không có trên bảng điểm thì để “—”.")+'</p><ol class="rv-mrows">';
    rows.forEach(function(r,i){
      var v=ui.manualVals[c+"|"+i];
      h+='<li><span>'+esc(r.label(lang))+'</span><select data-rvsel="'+i+'" aria-label="%"><option value="">—</option>'
        +PCTS.map(function(p){ return '<option value="'+p+'"'+(String(v)===String(p)?' selected':'')+'>'+p+'%</option>'; }).join("")+'</select></li>';
    });
    h+='</ol><div class="rv-acts"><button type="button" class="btn primary sm" data-rv="msave">'+L("Save","Lưu")+'</button><button type="button" class="btn sm" data-rv="manual">'+L("Cancel","Huỷ")+'</button></div></div>';
    return h;
  }
  function manualRows(ctx, cert){
    var labs=ctx.D.labs.filter(function(l){ return l.cert===cert; });
    var bySlug={}; labs.forEach(function(l){ bySlug[l.slug]=l; });
    if(M.ROWS[cert]){
      var seen={};
      return M.ROWS[cert].filter(function(r){ if(seen[r.s+r.t.slice(0,12)]) return false; seen[r.s+r.t.slice(0,12)]=1; return !(cert==="ccdv" && r.t==="Identity/Secrets"); })
        .map(function(r){ return { t:r.t, s:r.s, x:r.x||[], label:function(){ return r.t; } }; });
    }
    return labs.map(function(l){ return { t:l.guideQuote||T(l.objective,"en"), s:l.slug, x:[], label:function(lang){ return T(l.title,lang)+" — "+(l.guideQuote||""); } }; });
  }

  // đọc chữ + toạ độ từ PDF bằng pdf.js (tải từ cdnjs lần đầu dùng, kiểm mã băm rồi mới chạy)
  var pdfLib = null;
  function hex(buf){ return Array.prototype.map.call(new Uint8Array(buf), function(b){ return ("0"+b.toString(16)).slice(-2); }).join(""); }
  function checkedUrl(name){
    return fetch(PDFJS+name, { credentials:"omit" })
      .then(function(r){ if(!r.ok) throw new Error("offline"); return r.arrayBuffer(); }, function(){ throw new Error("offline"); })
      .then(function(buf){ return crypto.subtle.digest("SHA-256", buf).then(function(d){
        if(hex(d)!==PDFJS_SHA256[name]) throw new Error("integrity");
        return URL.createObjectURL(new Blob([buf], { type:"text/javascript" }));
      }); });
  }
  function loadPdfJs(){
    if(pdfLib) return Promise.resolve(pdfLib);
    return Promise.all([checkedUrl("pdf.min.mjs"), checkedUrl("pdf.worker.min.mjs")]).then(function(u){
      return import(u[0]).then(function(lib){ lib.GlobalWorkerOptions.workerSrc=u[1]; pdfLib=lib; return lib; });
    });
  }
  function pdfItems(buf){
    return loadPdfJs().then(function(lib){ return lib.getDocument({ data:new Uint8Array(buf), isEvalSupported:false }).promise; }).then(function(doc){
      var out=[], chain=Promise.resolve();
      for(var p=1;p<=doc.numPages;p++) (function(p){
        chain=chain.then(function(){ return doc.getPage(p); }).then(function(pg){ return pg.getTextContent(); }).then(function(tc){
          tc.items.forEach(function(it){ out.push({ str:it.str, x:it.transform[4], y:it.transform[5], page:p }); });
        });
      })(p);
      return chain.then(function(){ return out; });
    });
  }

  function mount(el, ctx){
    var L=ctx.L;
    function rerender(){ var y=window.scrollY; ctx.rerender(); window.scrollTo(0,y); }
    function readFiles(files){
      files=Array.prototype.filter.call(files||[], function(f){ return /pdf$/i.test(f.type)||/\.pdf$/i.test(f.name); });
      if(!files.length){ ui.err=L("Please choose a PDF file.","Hãy chọn file PDF."); rerender(); return; }
      ui.busy=true; ui.err=null; rerender();
      var added=[], chain=Promise.resolve();
      files.forEach(function(f){
        chain=chain.then(function(){ return f.arrayBuffer(); }).then(pdfItems).then(function(items){
          var rep=buildReport(parseItems(items), ctx.D.labs);
          if(!rep.cert || !rep.rows.length) throw new Error("format");
          addReport(rep); added.push(rep);
        });
      });
      chain.then(function(){
        ui.busy=false;
        added.forEach(function(r){ ui.open["rep-"+r.code]=true; });
        rerender();
      }).catch(function(e){
        ui.busy=false;
        ui.err = e && e.message==="integrity"
          ? L("The PDF reader did not match the checked version, so it was not run. Enter the percentages by hand below.","Bộ đọc PDF tải về không khớp bản đã kiểm nên không chạy. Hãy nhập tay phần trăm ở dưới.")
          : e && e.message==="offline"
          ? L("Could not load the PDF reader (no internet?). Enter the percentages by hand below.","Không tải được bộ đọc PDF (mất mạng?). Hãy nhập tay phần trăm ở dưới.")
          : L("This file does not look like a Claude exam score report.","File này không giống bảng điểm kỳ thi Claude.");
        rerender();
      });
    }
    var file=el.querySelector("#rv-file");
    if(file) file.addEventListener("change", function(){ readFiles(file.files); });
    var drop=el.querySelector("#rv-drop");
    if(drop){
      ["dragenter","dragover"].forEach(function(t){ drop.addEventListener(t, function(e){ e.preventDefault(); drop.classList.add("over"); }); });
      ["dragleave","drop"].forEach(function(t){ drop.addEventListener(t, function(e){ e.preventDefault(); drop.classList.remove("over"); }); });
      drop.addEventListener("drop", function(e){ readFiles(e.dataTransfer && e.dataTransfer.files); });
    }
    Array.prototype.forEach.call(el.querySelectorAll("[data-rvsel]"), function(s){
      s.addEventListener("change", function(){ ui.manualVals[ui.manual+"|"+s.getAttribute("data-rvsel")]=s.value; });
    });
    el.addEventListener("click", function(e){
      var b=e.target.closest("[data-rv]"); if(!b || !el.contains(b)) return;
      var a=b.getAttribute("data-rv"), arg=b.getAttribute("data-arg")||"";
      if(a==="toggle"){ ui.open[arg]=!ui.open[arg]; rerender(); }
      else if(a==="all"){ ui.showAll=!ui.showAll; rerender(); }
      else if(a==="del"){ var s2=loadStore(); s2.reports=s2.reports.filter(function(r){ return r.code!==arg; }); saveStore(s2); rerender(); }
      else if(a==="manual"){ ui.manual=ui.manual?null:ctx.state.cert; rerender(); }
      else if(a==="mcert"){ ui.manual=arg; rerender(); }
      else if(a==="msave"){
        var c=ui.manual, code=ctx.D.certs[c].code, rows=[];
        manualRows(ctx,c).forEach(function(r,i){ var v=ui.manualVals[c+"|"+i]; if(v!==undefined && v!=="") rows.push({ t:r.t, p:+v, s:r.s, x:r.x }); });
        if(!rows.length){ ui.err=L("Set at least one percentage.","Hãy chọn ít nhất một mục."); rerender(); return; }
        addReport({ code:code, cert:c, date:null, score:null, pass:null, rows:rows, manual:true });
        ui.manual=null; ui.err=null; ui.open["rep-"+code]=true; rerender();
      }
      else if(a==="go"){
        var p=arg.split("|"), target=defaultTarget(ctx, loadStore());
        ctx.openLab(target, p[0]);
        if(p[1]){
          // cuộn tức thì (trang đặt scroll-behavior:smooth), chừa chỗ cho thanh trên đang dính
          var jump=function(){
            var t=document.getElementById("q-"+p[1]); if(!t) return;
            var bar=document.getElementById("top"), off=(bar?bar.getBoundingClientRect().height:0)+12;
            window.scrollTo({ top:t.getBoundingClientRect().top+window.scrollY-off, behavior:"instant" });
          };
          jump(); setTimeout(jump, 150);   // lần 2: sau khi sơ đồ/phông đã đổi kích thước trang
        }
      }
    });
  }

  // tóm tắt cho màn danh sách đề: null nếu chưa nộp bảng điểm nào; own = có bảng điểm của chính đề này
  function summary(ctx, cert){
    var reps=loadStore().reports; if(!reps.length || !ctx.D.certs[cert]) return null;
    var ans=answersStore(), main=plan(cert, reps, ctx.D).filter(function(it){ return it.tier<3; }), nQ=0, nDone=0;
    main.forEach(function(it){ (it.lab.questionIds||[]).forEach(function(id){ nQ++; if(ans[id]) nDone++; }); });
    return { lessons:main.length, q:nQ, done:nDone, own:reps.some(function(r){ return r.cert===cert; }) };
  }

  root.REVIEW = { render:render, mount:mount, summary:summary, parseItems:parseItems, buildReport:buildReport, plan:plan, sim:sim };
  if(typeof module!=="undefined" && module.exports) module.exports=root.REVIEW;
})(typeof window!=="undefined" ? window : globalThis);

;document.head.insertAdjacentHTML('beforeend','<style id="review-css">'+"/* Tab \"Điểm yếu\" (review.js). Dùng lại token màu/chữ của Labs, không định nghĩa màu mới. */\n.rv{display:grid;grid-template-columns:minmax(260px,330px) minmax(0,1fr);gap:24px 48px;align-items:start}\n.rv-side{display:flex;flex-direction:column;gap:14px;min-width:0}\n.rv-main{min-width:0;display:flex;flex-direction:column;gap:18px}\n.rv-kick{font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--acc-text)}\n.rv-h1{font-size:30px}\n.rv-lede{color:var(--ink-2);font-size:14.5px;line-height:1.6}\n.rv-k{font-size:12.5px;font-weight:600;color:var(--ink-3)}\n.rv-sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;padding:0}\n\n/* ô thả file */\n.rv-drop{position:relative;display:flex;gap:14px;align-items:center;padding:18px;border:1.5px dashed var(--line-strong);border-radius:var(--r-lg);background:var(--surface);cursor:pointer;transition:border-color var(--dur) var(--ease),background var(--dur) var(--ease)}\n.rv-drop:hover,.rv-drop.over{border-color:var(--acc);background:var(--acc-soft)}\n.rv-drop:focus-within{outline:2px solid var(--acc);outline-offset:2px}\n.rv-drop svg{width:34px;height:34px;flex:none;color:var(--acc)}\n.rv-drop b{display:block;font-size:15px}\n.rv-drop small{display:block;font-size:12.5px;color:var(--ink-3);line-height:1.45;margin-top:2px}\n.rv-drop.busy{pointer-events:none;opacity:.75}\n.rv-drop.busy svg{animation:rv-pulse 1s ease-in-out infinite alternate}\n@keyframes rv-pulse{to{opacity:.35}}\n.rv-err{padding:10px 12px;border-radius:var(--r-md);background:var(--bad-soft);color:var(--bad);font-size:13.5px}\n.rv .rv-manual-btn{align-self:flex-start;max-width:100%;height:auto;min-height:30px;font-size:13px;padding:0;white-space:normal;text-align:left}\n\n/* bảng điểm đã nộp */\n.rv-reps{list-style:none;margin:6px 0 0;padding:0;border-top:1px solid var(--line)}\n.rv-rep{padding:12px 0;border-bottom:1px solid var(--line)}\n.rv-rep-top{display:flex;align-items:center;gap:8px}\n.rv-rep-top b{font-family:var(--mono);font-size:14px}\n.rv-score{margin-left:auto;font-family:var(--mono);font-weight:600;font-size:15px}\n.rv-score small{font-weight:400;color:var(--ink-3);font-size:12px;margin-left:2px}\n.rv-x{border:0;background:none;width:30px;height:30px;border-radius:var(--r-sm);font-size:19px;line-height:1;color:var(--ink-3)}\n.rv-x:hover{background:var(--surface-2);color:var(--bad)}\n.rv-rep-sum{display:block;border:0;background:none;padding:4px 0 0 16px;font-size:13px;color:var(--ink-3);text-align:left}\n.rv-rep-sum:hover{color:var(--ink)}\n.rv-rows{list-style:none;margin:8px 0 0 16px;padding:0;display:flex;flex-direction:column;gap:6px}\n.rv-rows li{display:flex;gap:10px;align-items:baseline;font-size:13.5px;line-height:1.4}\n.rv-rows em{color:var(--ink-3)}\n.rv-pct{flex:none;display:inline-block;min-width:42px;text-align:center;font-family:var(--mono);font-size:12px;font-weight:600;padding:1px 6px;border-radius:var(--r-pill)}\n.rv-pct.low{background:var(--bad-soft);color:var(--bad)}\n.rv-pct.mid{background:var(--flag-soft);color:var(--flag)}\n.rv-pct.ok{background:var(--ok-soft);color:var(--ok)}\n\n/* nhập tay */\n.rv-man{display:flex;flex-direction:column;gap:10px;padding:14px;border:1px solid var(--line-2);border-radius:var(--r-lg);background:var(--surface)}\n.rv-man .seg{flex-wrap:wrap}\n.rv-note{font-size:13px;color:var(--ink-3)}\n.rv-mrows{list-style:none;margin:0;padding:0;max-height:420px;overflow:auto;border-top:1px solid var(--line)}\n.rv-mrows li{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line);font-size:13px;line-height:1.4}\n.rv-mrows select{flex:none;font:inherit;font-size:16px;padding:4px 6px;border-radius:var(--r-sm);border:1px solid var(--line-2);background:var(--ground);color:var(--ink)}\n\n/* kế hoạch ôn */\n.rv-plan-head{display:flex;flex-direction:column;gap:8px;padding-bottom:4px}\n.rv-plan-head h2{font-size:28px}\n.rv-meta{font-size:14px;color:var(--ink-2)}\n.rv-meta b{font-family:var(--mono);color:var(--ink)}\n.rv-bar{height:6px;border-radius:var(--r-pill);background:var(--surface-2);overflow:hidden;max-width:420px}\n.rv-bar i{display:block;height:100%;background:var(--ok);border-radius:inherit;transition:width var(--dur) var(--ease)}\n.rv-how{font-size:13.5px;color:var(--ink-3);max-width:70ch}\n\n.rv-list{list-style:none;margin:0;padding:0;border-top:1px solid var(--line-2)}\n.rv-tier{display:flex;align-items:center;gap:10px;padding:18px 0 6px;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3)}\n.rv-tier::after{content:\"\";flex:1;height:1px;background:var(--line)}\n.rv-tier.t1{color:var(--acc-text)}\n.rv-item{display:grid;grid-template-columns:40px minmax(0,1fr);gap:4px 14px;padding:16px 0 18px;border-bottom:1px solid var(--line)}\n.rv-n{font-family:var(--head);font-size:24px;line-height:1.2;color:var(--ink-3);font-variant-numeric:lining-nums tabular-nums}\n.rv-item.done .rv-n{color:var(--ok)}\n.rv-body{min-width:0;display:flex;flex-direction:column;gap:6px}\n.rv-dom{font-size:12px;color:var(--ink-3);font-family:var(--mono)}\n.rv-body h3{font-size:19.5px}\n.rv-lead{font-size:14px;color:var(--ink-2);line-height:1.55;max-width:72ch}\n.rv-why{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:2px}\n.rv-why .rv-k{margin-right:2px}\n.rv-chip{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:3px 10px 3px 3px;border:1px solid var(--line);border-radius:var(--r-pill);background:var(--surface);font-size:12.5px;color:var(--ink-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.rv-more{font-size:12.5px;color:var(--ink-3)}\n.rv-acts{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin-top:6px}\n.rv-prog{font-size:12.5px;color:var(--ink-3)}\n.rv-qtog{margin-left:auto;border:0;background:none;font-size:13px;font-weight:600;color:var(--acc-text);padding:6px 2px}\n.rv-qtog:hover{text-decoration:underline}\n.rv-qs{list-style:none;margin:6px 0 0;padding:0;border-top:1px solid var(--line)}\n.rv-qs button{display:grid;grid-template-columns:22px auto minmax(0,1fr);gap:10px;align-items:baseline;width:100%;padding:9px 6px;border:0;border-bottom:1px solid var(--line);background:none;text-align:left;font-size:13.5px;line-height:1.45;color:var(--ink-2)}\n.rv-qs button:hover{background:var(--surface-2);color:var(--ink)}\n.rv-st{width:18px;height:18px;border-radius:50%;border:1.5px solid var(--line-2);display:inline-grid;place-items:center;font-size:11px;font-weight:700;transform:translateY(3px)}\n.rv-st.ok{border-color:var(--ok);background:var(--ok-soft);color:var(--ok)}\n.rv-st.bad{border-color:var(--bad);background:var(--bad-soft);color:var(--bad)}\n.rv-qn{font-family:var(--mono);font-size:12px;color:var(--ink-3);white-space:nowrap}\n.rv-all{align-self:flex-start}\n\n/* chưa có bảng điểm */\n.rv-empty{padding:28px;border:1px dashed var(--line-strong);border-radius:var(--r-lg);background:var(--ground);display:flex;flex-direction:column;gap:10px}\n.rv-empty h2{font-size:24px}\n.rv-empty p{color:var(--ink-2);max-width:60ch}\n.rv-steps{margin:4px 0 0;padding-left:20px;color:var(--ink-2);display:flex;flex-direction:column;gap:4px}\n\n@media (max-width:900px){\n  .rv{grid-template-columns:minmax(0,1fr)}\n  /* đã có bảng điểm: danh sách bài cần ôn của đề đang mở lên đầu, ô nộp + các bảng điểm xuống dưới (đỡ cuộn) */\n  .rv.has-reps .rv-main{order:-1}\n  .rv.has-reps .rv-side{border-top:1px solid var(--line-2);padding-top:20px}\n}\n@media (max-width:760px){\n  .rv-h1{font-size:25px}\n  .rv-plan-head h2{font-size:23px}\n  .rv-item{grid-template-columns:28px minmax(0,1fr);gap:4px 10px}\n  .rv-n{font-size:20px}\n  .rv-qtog{margin-left:0}\n  .rv-empty{padding:20px}\n}\n"+'</style>');
