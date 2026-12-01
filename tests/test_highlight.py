import json
import os
import re
import subprocess
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUNDLE_PATH = os.path.join(ROOT, "assets", "js", "hljs-bundle.min.js")
APP_JS_PATH = os.path.join(ROOT, "assets", "js", "app.js")
APP_CSS_PATH = os.path.join(ROOT, "assets", "css", "app.css")
LEARN_HTML_PATH = os.path.join(ROOT, "learn.html")
SW_JS_PATH = os.path.join(ROOT, "sw.js")


def run_hljs_vm(script_body: str) -> dict:
    """Execute a snippet inside Node vm with a browser-like context (no module/exports)."""
    driver = f"""
const fs = require("fs");
const vm = require("vm");
const bundle = fs.readFileSync({json.dumps(BUNDLE_PATH)}, "utf8");
const ctx = {{}};
ctx.window = ctx;
ctx.self = ctx;
ctx.globalThis = ctx;
vm.runInNewContext(bundle, ctx);
const hljs = ctx.window.hljs;
const result = (function() {{
{script_body}
}})();
process.stdout.write(JSON.stringify(result));
"""
    proc = subprocess.run(
        ["node", "-e", driver],
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(proc.stdout)


class TestSelfHostedHighlightBundle(unittest.TestCase):
    def test_six_languages_registered(self):
        res = run_hljs_vm(
            """
return {
  hasHighlight: typeof hljs.highlight === "function",
  hasGetLanguage: typeof hljs.getLanguage === "function",
  hasListLanguages: typeof hljs.listLanguages === "function",
  sameRef: ctx.hljs === ctx.window.hljs && ctx.hljs === ctx.self.hljs,
  langs: hljs.listLanguages(),
  aliases: {
    py: Boolean(hljs.getLanguage("py")),
    sh: Boolean(hljs.getLanguage("sh")),
    yml: Boolean(hljs.getLanguage("yml")),
    md: Boolean(hljs.getLanguage("md")),
    ts: Boolean(hljs.getLanguage("ts"))
  }
};
"""
        )
        self.assertTrue(res["hasHighlight"])
        self.assertTrue(res["hasGetLanguage"])
        self.assertTrue(res["hasListLanguages"])
        self.assertTrue(res["sameRef"])
        expected = {"python", "json", "bash", "yaml", "markdown", "typescript"}
        self.assertTrue(expected.issubset(set(res["langs"])), f"Missing languages: {expected - set(res['langs'])}")
        for alias, ok in res["aliases"].items():
            self.assertTrue(ok, f"Expected alias {alias} to resolve")

    def test_python_highlighting_and_hash_in_string(self):
        res = run_hljs_vm(
            """
const code = 'def f(x):\\n    msg = "Order #1234"  # real comment\\n    return msg';
return { html: hljs.highlight(code, { language: "python" }).value };
"""
        )
        html = res["html"]
        self.assertIn('<span class="hljs-keyword">def</span>', html)
        self.assertIn('<span class="hljs-keyword">return</span>', html)
        self.assertIn('<span class="hljs-string">&quot;Order #1234&quot;</span>', html)
        self.assertIn('<span class="hljs-comment"># real comment</span>', html)

    def test_json_bash_markdown_and_xss_escape(self):
        res = run_hljs_vm(
            """
return {
  json: hljs.highlight('{"name": "claude", "count": 3}', { language: "json" }).value,
  bash: hljs.highlight('export MODE="strict"\\nif [ -n "$MODE" ]; then\\n  echo "ok" # done\\nfi', { language: "bash" }).value,
  markdown: hljs.highlight('---\\ntitle: Guide\\n---\\n# Heading\\n**bold** `code`', { language: "markdown" }).value,
  yaml: hljs.highlight('name: skill-check\\nenabled: true', { language: "yaml" }).value,
  typescript: hljs.highlight('interface Config { ok: boolean }', { language: "typescript" }).value,
  xssPython: hljs.highlight('x = "<script>alert(1)</script>"', { language: "python" }).value,
  xssMarkdown: hljs.highlight('<script>alert(1)</script>', { language: "markdown" }).value
};
"""
        )
        self.assertIn('<span class="hljs-attr">&quot;name&quot;</span>', res["json"])
        self.assertIn('<span class="hljs-number">3</span>', res["json"])

        self.assertIn('<span class="hljs-built_in">export</span>', res["bash"])
        self.assertIn('<span class="hljs-keyword">if</span>', res["bash"])
        self.assertIn('<span class="hljs-built_in">echo</span>', res["bash"])
        self.assertIn('<span class="hljs-comment"># done</span>', res["bash"])

        self.assertIn('<span class="hljs-section"># Heading</span>', res["markdown"])
        self.assertIn('<span class="hljs-strong">**bold**</span>', res["markdown"])
        self.assertIn('<span class="hljs-code">`code`</span>', res["markdown"])

        self.assertIn('<span class="hljs-attr">name:</span>', res["yaml"])
        self.assertIn('<span class="hljs-keyword">interface</span>', res["typescript"])

        for key in ("xssPython", "xssMarkdown"):
            self.assertNotIn("<script>", res[key])
            self.assertIn("&lt;script&gt;", res[key])


def run_app_demo(
    prompts: list,
    lang: str = "en",
    click_copy_text: str = None,
    mechanism_steps: list = None,
    doc_figures: list = None,
    exam_scope: dict = None,
    coverage: list = None,
) -> dict:
    """Render a lab with given prompt blocks through real hljs-bundle.min.js + app.js in Node vm."""
    mech_en = mechanism_steps if mechanism_steps is not None else [{"h": "Step", "p": "Desc"}]
    mech_vi = mechanism_steps if mechanism_steps is not None else [{"h": "Buoc", "p": "Mo ta"}]
    lab = {
        "cert": "ccarf",
        "slug": "test-lab",
        "task": "1.1",
        "status": "ready",
        "domain": 1,
        "domainLabel": {"en": "Agentic Architecture", "vi": "Kien truc"},
        "title": {"en": "Test Lab", "vi": "Bai test"},
        "lead": {"en": "Lead", "vi": "Mo dau"},
        "guideQuote": "Fallback guide quote.",
        "mechanism": {"en": mech_en, "vi": mech_vi},
        "demo": {
            "caption": {"en": "Caption", "vi": "Chu thich"},
            "examples": [],
            "docFigures": doc_figures or [],
            "prompt": prompts[0],
            "extraPrompts": prompts[1:],
        },
        "questionIds": [],
    }
    if exam_scope is not None:
        lab["examScope"] = exam_scope
    if coverage is not None:
        lab["coverage"] = coverage
    driver = f"""
const fs = require("fs");
const vm = require("vm");
const bundle = fs.readFileSync({json.dumps(BUNDLE_PATH)}, "utf8");
const appJs = fs.readFileSync({json.dumps(APP_JS_PATH)}, "utf8");
const labData = {json.dumps(lab)};
const initState = {json.dumps({"cert": "ccarf", "slugs": {"ccarf": "test-lab"}, "lang": lang, "view": "labs"})};
const clickCopyText = {json.dumps(click_copy_text)};

function makeEl(id) {{
  const listeners = {{}};
  return {{
    id,
    innerHTML: "",
    textContent: "",
    title: "",
    hidden: false,
    style: {{ setProperty() {{}} }},
    classList: {{ toggle() {{}}, add() {{}}, remove() {{}} }},
    setAttribute() {{}},
    removeAttribute() {{}},
    getBoundingClientRect: () => ({{ height: 58 }}),
    querySelector: (sel) => sel === ".sep" ? makeEl("sep") : null,
    querySelectorAll: () => [],
    addEventListener: (ev, fn) => {{ listeners[ev] = fn; }},
    _listeners: listeners,
  }};
}}

const elements = {{}};
const getEl = (id) => (elements[id] = elements[id] || makeEl(id));
const copied = [];

const ctx = {{
  Promise,
  setTimeout: (fn) => {{ /* record without blocking */ }},
  clearTimeout: () => {{}},
  console,
  Math,
  Date,
  Object,
  Array,
  String,
  Number,
  RegExp,
  JSON,
  Error,
  encodeURIComponent,
  decodeURIComponent,
  localStorage: {{
    _d: {{ "learn-console-v1": JSON.stringify(initState) }},
    getItem(k) {{ return this._d[k] || null; }},
    setItem(k, v) {{ this._d[k] = String(v); }},
  }},
  navigator: {{
    clipboard: {{
      writeText(txt) {{
        copied.push(txt);
        return Promise.resolve();
      }},
    }},
  }},
  matchMedia: () => ({{ matches: false }}),
  getComputedStyle: () => ({{ getPropertyValue: () => "58px" }}),
  scrollTo: () => {{}},
  addEventListener: () => {{}},
  getSelection: () => ({{ toString: () => "" }}),
  fetch: async (url) => ({{
    ok: true,
    status: 200,
    json: async () => {{
      if (url === "data/manifest.json") {{
        return {{
          certs: {{ ccarf: {{ code: "CCAR-F", name: "Claude Cert", source: "Guide", domains: {{ "1": {{ w: 10 }} }} }} }},
          handson: {{}},
          labs: [Object.assign({{}}, labData, {{ demo: undefined }})],
        }};
      }}
      if (url === "data/ccarf/labs/test-lab.json") return labData;
      if (url === "data/ccarf/questions.json") return [];
      throw new Error("Unexpected fetch: " + url);
    }},
  }}),
  document: {{
    title: "",
    documentElement: makeEl("html"),
    body: makeEl("body"),
    getElementById: getEl,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => makeEl("tmp"),
  }},
}};
ctx.window = ctx;
ctx.self = ctx;
ctx.globalThis = ctx;
ctx.ARCHLAB = {{ available: () => false }};

vm.runInNewContext(bundle, ctx);
vm.runInNewContext(appJs, ctx);

(async () => {{
  await new Promise(r => require("timers").setTimeout(r, 30));
  const view = getEl("view");
  let btnTextAfterClick = null;
  if (clickCopyText !== null && view._listeners.click) {{
    const fakeBtn = {{
      textContent: {json.dumps("Copy" if lang == "en" else "Sao chép")},
      closest(sel) {{
        if (sel === "[data-ccopy]") return this;
        if (sel === ".code") return {{ querySelector: (s) => s === "pre" ? {{ textContent: clickCopyText }} : null }};
        return null;
      }},
    }};
    view._listeners.click({{ target: fakeBtn, preventDefault() {{}} }});
    await Promise.resolve();
    await Promise.resolve();
    btnTextAfterClick = fakeBtn.textContent;
  }}
  process.stdout.write(JSON.stringify({{
    viewHtml: view.innerHTML,
    copied,
    btnTextAfterClick,
  }}));
}})();
"""
    proc = subprocess.run(
        ["node", "-e", driver],
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(proc.stdout)


class TestHighlightIntegration(unittest.TestCase):
    def test_learn_html_and_sw_load_hljs_bundle(self):
        with open(LEARN_HTML_PATH, encoding="utf-8") as f:
            learn_html = f.read()
        bundle_tag = '<script src="assets/js/hljs-bundle.min.js"></script>'
        app_tag = '<script src="assets/js/app.js"></script>'
        self.assertIn(bundle_tag, learn_html)
        self.assertIn(app_tag, learn_html)
        self.assertLess(
            learn_html.index(bundle_tag),
            learn_html.index(app_tag),
            "hljs-bundle.min.js must load before app.js in learn.html",
        )
        for bad in ("cdn.jsdelivr.net", "unpkg.com", "cdnjs.cloudflare.com", "https://", "http://"):
            self.assertNotIn(bad, learn_html, f"External link {bad} forbidden in learn.html")

        with open(SW_JS_PATH, encoding="utf-8") as f:
            sw_js = f.read()
        self.assertRegex(sw_js, r"CACHE_TAG = 'luyende-cf-local-v\d+'")
        self.assertIn('"assets/js/hljs-bundle.min.js"', sw_js)

    def test_app_js_render_demo_highlighting_fallback_and_copy(self):
        py_code = 'def f(x):\n    msg = "Order #1234"  # real comment\n    return msg\n# <script>alert(1)</script>'
        prompts = [
            {"title": {"en": "Python Example", "vi": "Vi du Python"}, "syntax": "python", "code": py_code},
            {"title": {"en": "Text Prompt", "vi": "Prompt van ban"}, "syntax": "text", "code": "Step #1 <safe>"},
            {"title": {"en": "Legacy Block", "vi": "Khoi cu"}, "code": "echo ok\n# legacy note\n<b>xss</b>"},
        ]
        res = run_app_demo(prompts, lang="en", click_copy_text=py_code)
        html = res["viewHtml"]

        # Python block: badge, copy button, hljs language class, string with # preserved, XSS escaped
        self.assertIn('<span class="code-lang">PYTHON</span>', html)
        self.assertIn('<button class="code-copy" type="button" data-ccopy>Copy</button>', html)
        self.assertIn('<pre><code class="hljs language-python">', html)
        self.assertIn('<span class="hljs-keyword">def</span>', html)
        self.assertIn('<span class="hljs-string">&quot;Order #1234&quot;</span>', html)
        self.assertIn('<span class="hljs-comment"># real comment</span>', html)
        self.assertNotIn("<script>alert(1)</script>", html)
        self.assertIn("&lt;script&gt;alert(1)&lt;/script&gt;", html)

        # Text block: TEXT badge, plain escaped fallback (no hljs, no .cm on #1)
        self.assertIn('<span class="code-lang">TEXT</span>', html)
        self.assertIn('<pre><code class="hljs">Step #1 &lt;safe&gt;</code></pre>', html)

        # Legacy block without syntax: no language badge, .cm comment highlighting, XSS escaped
        self.assertIn('<span class="code-title">Legacy Block</span><span class="code-tools"><button class="code-copy" type="button" data-ccopy>Copy</button></span>', html)
        self.assertIn('<span class="cm"># legacy note</span>', html)
        self.assertIn("&lt;b&gt;xss&lt;/b&gt;", html)
        self.assertNotIn("<b>xss</b>", html)

        # Copy handler copies raw text and updates button label
        self.assertEqual(res["copied"], [py_code])
        self.assertEqual(res["btnTextAfterClick"], "Copied")

        # Vietnamese copy button labels
        vi_res = run_app_demo([prompts[0]], lang="vi", click_copy_text=py_code)
        self.assertIn('<button class="code-copy" type="button" data-ccopy>Sao chép</button>', vi_res["viewHtml"])
        self.assertEqual(vi_res["btnTextAfterClick"], "Đã sao chép")

    def test_app_css_syntax_theme_and_code_layout(self):
        with open(APP_CSS_PATH, encoding="utf-8") as f:
            css = f.read()

        tokens = ("--syn-kw", "--syn-str", "--syn-cm", "--syn-num", "--syn-fn", "--syn-attr", "--syn-meta")
        m_light = re.search(r":root\{([^}]+)\}", css)
        m_media = re.search(r"@media\s*\(prefers-color-scheme:dark\)\{\s*:root:not\(\[data-theme=\"light\"\]\)\{([^}]+)\}", css)
        m_dark = re.search(r":root\[data-theme=\"dark\"\]\{([^}]+)\}", css)
        self.assertIsNotNone(m_light)
        self.assertIsNotNone(m_media)
        self.assertIsNotNone(m_dark)
        for label, block in (("light", m_light.group(1)), ("media-dark", m_media.group(1)), ("attr-dark", m_dark.group(1))):
            for tok in tokens:
                self.assertIn(tok, block, f"Missing {tok} in {label} theme block")

        for cls in (
            ".hljs-keyword", ".hljs-built_in", ".hljs-type", ".hljs-string", ".hljs-regexp",
            ".hljs-comment", ".hljs-number", ".hljs-literal", ".hljs-title",
            ".hljs-title.function_", ".hljs-title.class_", ".hljs-attr", ".hljs-attribute",
            ".hljs-property", ".hljs-meta", ".hljs-section", ".hljs-variable",
            ".hljs-params", ".hljs-bullet", ".hljs-code",
        ):
            self.assertIn(cls, css, f"Missing CSS rule for {cls}")

        for selector in (".code .hd", ".code-title", ".code-tools", ".code-lang", ".code-copy"):
            self.assertIn(selector, css, f"Missing CSS rule for {selector}")

        m_pre = re.search(r"\.code pre\{([^}]+)\}", css)
        self.assertIsNotNone(m_pre)
        pre_rule = m_pre.group(1)
        self.assertIn("white-space:pre", pre_rule)
        self.assertIn("overflow-x:auto", pre_rule)
        self.assertIn("tab-size:4", pre_rule)
        self.assertNotIn("pre-wrap", pre_rule)
        self.assertNotIn("break-word", pre_rule)

    def test_mechanism_inline_code_and_doc_figures(self):
        steps = [{
            "h": "Check stop_reason",
            "p": "Inspect `stop_reason`.",
            "syntax": "python",
            "code": 'if resp.stop_reason == "tool_use":\n    pass',
        }]
        figs = [{
            "src": "https://res.cloudinary.com/example/hooks-lifecycle.svg",
            "alt": "Hook lifecycle diagram",
            "caption": {"en": "Observe `PreToolUse` in the loop.", "vi": "Quan sát `PreToolUse`."},
            "doc": "code.claude.com/docs/en/hooks.md#L17",
        }]
        res = run_app_demo(
            [{"title": {"en": "Full", "vi": "Full"}, "syntax": "python", "code": "x = 1"}],
            lang="en",
            mechanism_steps=steps,
            doc_figures=figs,
        )
        html = res["viewHtml"]
        self.assertIn('<div class="code inline">', html)
        self.assertIn('<span class="hljs-keyword">if</span>', html)
        self.assertIn('<div class="doc-figs">', html)
        self.assertIn('<figure class="doc-fig">', html)
        self.assertIn('<div class="doc-fig-img"><img src="https://res.cloudinary.com/example/hooks-lifecycle.svg" alt="Hook lifecycle diagram" loading="lazy"></div>', html)
        self.assertIn('<span class="doc-fig-tag">Official Anthropic Diagram</span>', html)
        self.assertIn('<code class="ic">PreToolUse</code>', html)
        self.assertIn('<span class="docpath">code.claude.com/docs/en/hooks.md#L17</span>', html)

        with open(APP_CSS_PATH, encoding="utf-8") as f:
            css = f.read()
        for sel in (".code.inline", ".doc-figs", ".doc-fig", ".doc-fig-img"):
            self.assertIn(sel, css, f"Missing CSS rule for {sel}")

    def test_exam_scope_panel_and_fallback(self):
        prompt = [{"title": {"en": "Full", "vi": "Full"}, "syntax": "python", "code": "x = 1"}]
        scope = {
            "knowledge": {"en": ["Know **/*.test.tsx globs"], "vi": ["Hieu glob **/*.test.tsx"]},
            "skills": {"en": ["Apply rules cleanly"], "vi": ["Ap dung rule gon gang"]},
        }
        cov = [
            {"id": "K1", "where": ["mechanism.0"]},
            {"id": "S1", "where": ["mechanism.0", "demo.examples.0", "demo.prompt"]},
        ]
        en_res = run_app_demo(prompt, lang="en", exam_scope=scope, coverage=cov)
        en_html = en_res["viewHtml"]
        self.assertIn('<details class="exam-scope" open>', en_html)
        self.assertIn("After this lesson, you will master", en_html)
        self.assertIn("Knowledge", en_html)
        self.assertIn("Skills", en_html)
        self.assertIn("Know **/*.test.tsx globs", en_html)
        self.assertIn('data-jump-step="0">Step 1</button>', en_html)
        self.assertIn('data-sec="g-demo">Examples</button>', en_html)
        self.assertIn('data-sec="g-demo">Demo</button>', en_html)
        self.assertIn('<span class="rtask">1.1</span>', en_html)
        self.assertNotIn('<blockquote class="quote">', en_html)

        vi_res = run_app_demo(prompt, lang="vi", exam_scope=scope, coverage=cov)
        vi_html = vi_res["viewHtml"]
        self.assertIn("Sau bài học này, bạn sẽ nắm vững", vi_html)
        self.assertIn("Kiến thức cần nắm", vi_html)
        self.assertIn("Kỹ năng thực hành", vi_html)
        self.assertIn('data-jump-step="0">Bước 1</button>', vi_html)

        fb_res = run_app_demo(prompt, lang="en")
        self.assertIn('<blockquote class="quote">', fb_res["viewHtml"])
        self.assertNotIn("exam-scope", fb_res["viewHtml"])

        with open(APP_CSS_PATH, encoding="utf-8") as f:
            css = f.read()
        for sel in (".exam-scope", ".es-grid", ".es-chip", ".rtask"):
            self.assertIn(sel, css, f"Missing CSS rule for {sel}")


if __name__ == "__main__":
    unittest.main()

