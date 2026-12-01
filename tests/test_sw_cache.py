import json
import os
import subprocess
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SW_PATH = os.path.join(ROOT, "sw.js")

NODE_HARNESS = r"""
const fs = require('fs');
const vm = require('vm');

const swCode = fs.readFileSync(process.env.SW_PATH, 'utf8');
const scenario = JSON.parse(process.argv[1]);
const scope = scenario.scope || 'https://example.com/certification/';

class MockRequest {
  constructor(input, init = {}) {
    if (typeof input === 'string') {
      this.url = new URL(input, scope).href;
      this.method = 'GET';
      this.mode = 'cors';
      this.cache = 'default';
      this.credentials = 'same-origin';
    } else {
      this.url = input.url;
      this.method = input.method || 'GET';
      this.mode = input.mode || 'cors';
      this.cache = input.cache || 'default';
      this.credentials = input.credentials || 'same-origin';
    }
    if (init.cache) this.cache = init.cache;
    if (init.credentials) this.credentials = init.credentials;
    if (init.method) this.method = init.method;
    if (init.mode) this.mode = init.mode;
  }
}

function makeRes(body, { status = 200, ok = true, type = 'basic', redirected = false } = {}) {
  return {
    status,
    ok,
    type,
    redirected,
    body,
    clone() {
      return makeRes(this.body, { status: this.status, ok: this.ok, type: this.type, redirected: this.redirected });
    },
  };
}

const cacheStore = new Map();

const caches = {
  async open(name) {
    if (!cacheStore.has(name)) cacheStore.set(name, new Map());
    const m = cacheStore.get(name);
    return {
      async put(req, res) {
        const key = typeof req === 'string'
          ? new URL(req, scope).href
          : req.url;
        if (scenario.cacheWriteDelay) {
          await new Promise(resolve => setTimeout(resolve, scenario.cacheWriteDelay));
        }
        m.set(key, res);
      },
      async keys() { return Array.from(m.keys(), url => new MockRequest(url)); },
      async match(req) { return m.get(req.url); },
    };
  },
  async match(req, opts = {}) {
    const rawUrl = typeof req === 'string'
      ? new URL(req, scope).href
      : req.url;
    const target = opts.ignoreSearch ? rawUrl.split('?')[0] : rawUrl;
    for (const [name, m] of cacheStore) {
      if (opts.cacheName !== undefined && name !== opts.cacheName) continue;
      for (const [k, v] of m.entries()) {
        const cmp = opts.ignoreSearch ? k.split('?')[0] : k;
        if (cmp === target) return v;
      }
    }
    return undefined;
  },
  async keys() { return Array.from(cacheStore.keys()); },
  async delete(k) { return cacheStore.delete(k); },
};

const fetchCalls = [];
const ctx = {
  URL,
  Promise,
  setTimeout,
  clearTimeout,
  Request: MockRequest,
  Response,
  location: { origin: 'https://example.com' },
  caches,
  fetch: async (req) => {
    const r = typeof req === 'string' ? new MockRequest(req) : req;
    fetchCalls.push({ url: r.url, cache: r.cache, credentials: r.credentials });
    if (scenario.fetchMode === 'reject') {
      throw new Error('NetworkError');
    }
    if (scenario.fetchMode === 'status503') {
      return makeRes('Service Unavailable', { status: 503, ok: false });
    }
    return makeRes(scenario.networkBody || '{"v":"new"}', { status: 200, ok: true });
  },
  self: null,
};
function registerWorker(workerScope, code = swCode) {
  const listeners = {};
  const self = {
    addEventListener: (ev, fn) => { listeners[ev] = fn; },
    skipWaiting: () => Promise.resolve(),
    clients: { claim: () => Promise.resolve() },
    registration: { scope: workerScope, unregister: () => Promise.resolve() },
  };
  const cacheName = vm.runInNewContext(code + '\nCACHE;', { ...ctx, self });
  return { cacheName, listeners };
}

const { cacheName, listeners } = registerWorker(scope);
const oldCode = swCode.replace(/luyende-cf-local-v\d+/, 'luyende-cf-local-v0');
const oldCacheName = registerWorker(scope, oldCode).cacheName;
const otherCacheName = registerWorker(
  scenario.otherScope || 'https://example.com/another-project/',
).cacheName;
const cacheNames = { active: cacheName, old: oldCacheName, other: otherCacheName };
cacheNames.data = cacheName.replace(/luyende-cf-local-v\d+$/, 'learning-data-v1');
cacheNames.otherData = otherCacheName.replace(/luyende-cf-local-v\d+$/, 'learning-data-v1');
for (const [name, entries] of Object.entries(scenario.seedCache || {})) {
  cacheStore.set(
    Object.hasOwn(cacheNames, name) ? cacheNames[name] : name,
    new Map(Object.entries(entries).map(([url, body]) => [url, makeRes(body)])),
  );
}

(async () => {
  if (scenario.activate) {
    let activation;
    listeners.activate({ waitUntil(p) { activation = p; } });
    await activation;
  }

  const req = new MockRequest(scenario.requestUrl, { mode: scenario.mode || 'cors' });
  let responded = null;
  const lifetime = [];
  const event = {
    request: req,
    respondWith(p) { responded = p; },
    waitUntil(p) { lifetime.push(p); },
  };
  listeners.fetch(event);
  const res = await responded;
  await Promise.all(lifetime);
  const cachedAfter = {};
  for (const [cname, m] of cacheStore.entries()) {
    cachedAfter[cname] = {};
    for (const [u, r] of m.entries()) cachedAfter[cname][u] = r.body;
  }
  console.log(JSON.stringify({
    body: res ? res.body : null,
    status: res ? res.status : null,
    cacheNames,
    fetchCalls,
    cachedAfter,
  }));
})();
"""


def run_sw_scenario(scenario):
    env = os.environ.copy()
    env["SW_PATH"] = SW_PATH
    proc = subprocess.run(
        ["node", "-e", NODE_HARNESS, json.dumps(scenario)],
        capture_output=True,
        text=True,
        env=env,
        check=True,
    )
    return json.loads(proc.stdout)


class TestSwCache(unittest.TestCase):
    def test_data_json_uses_network_first_and_updates_cache(self):
        for path in ("/", "/certification/", "/certification-platform/"):
            scope = "https://example.com" + path
            url = scope + "data/manifest.json"
            out = run_sw_scenario({
                "scope": scope,
                "requestUrl": url,
                "seedCache": {"active": {url: '{"v":"old"}'}},
                "fetchMode": "ok",
                "networkBody": '{"v":"new"}',
            })
            self.assertEqual(out["body"], '{"v":"new"}')
            self.assertEqual(len(out["fetchCalls"]), 1)
            self.assertEqual(out["fetchCalls"][0]["cache"], "no-cache")
            self.assertEqual(out["cachedAfter"][out["cacheNames"]["active"]][url], '{"v":"new"}')

    def test_data_json_falls_back_to_cache_on_offline_and_503(self):
        url = "https://example.com/certification/data/ccarf/labs/workflow-enforcement-handoff.json"
        for mode in ("reject", "status503"):
            out = run_sw_scenario({
                "requestUrl": url,
                "seedCache": {"data": {url: '{"v":"cached"}'}},
                "fetchMode": mode,
            })
            self.assertEqual(out["body"], '{"v":"cached"}')

    def test_learning_data_is_written_before_fetch_event_finishes(self):
        url = "https://example.com/certification/data/ccdv/questions.json"
        out = run_sw_scenario({
            "requestUrl": url,
            "seedCache": {"data": {url: "old questions"}},
            "networkBody": "updated questions",
            "cacheWriteDelay": 35,
        })
        self.assertEqual(out["body"], "updated questions")
        self.assertEqual(out["cachedAfter"][out["cacheNames"]["data"]][url], "updated questions")

    def test_activate_migrates_its_own_learning_data_and_keeps_newer_data(self):
        scope = "https://example.com/certification-platform/"
        lesson = scope + "data/ccdv/labs/example.json"
        questions = scope + "data/ccdv/questions.json"
        manifest = scope + "data/manifest.json"
        another_site = "https://example.com/another-project/data/ccdv/questions.json"
        out = run_sw_scenario({
            "scope": scope,
            "requestUrl": lesson,
            "activate": True,
            "fetchMode": "reject",
            "seedCache": {
                "active": {manifest: "new manifest"},
                "old": {
                    lesson: "downloaded lesson",
                    questions: "old questions",
                    manifest: "old manifest",
                    another_site: "outside registration scope",
                },
                "data": {questions: "newer questions"},
                "otherData": {another_site: "unrelated learning data"},
            },
        })
        self.assertEqual(out["body"], "downloaded lesson")
        self.assertEqual(out["cachedAfter"], {
            out["cacheNames"]["active"]: {manifest: "new manifest"},
            out["cacheNames"]["data"]: {questions: "newer questions", lesson: "downloaded lesson"},
            out["cacheNames"]["otherData"]: {another_site: "unrelated learning data"},
        })

    def test_missing_offline_learning_data_returns_service_unavailable(self):
        url = "https://example.com/certification/data/ccdv/labs/example.json"
        out = run_sw_scenario({"requestUrl": url, "fetchMode": "reject"})
        self.assertEqual(out["status"], 503)

    def test_static_asset_stays_cache_first(self):
        url = "https://example.com/certification/assets/js/app.js"
        out = run_sw_scenario({
            "requestUrl": url,
            "seedCache": {"active": {url: "console.log('cached');"}},
            "fetchMode": "ok",
            "networkBody": "console.log('new');",
        })
        self.assertEqual(out["body"], "console.log('cached');")
        self.assertEqual(len(out["fetchCalls"]), 0)


    def test_session_requests_bypass_cache_at_each_registration_scope(self):
        for path in ("/", "/learning/", "/certification/", "/certification-platform/"):
            with self.subTest(scope=path):
                scope = "https://example.com" + path
                url = scope + "api/session"
                out = run_sw_scenario({
                    "scope": scope,
                    "requestUrl": url,
                    "seedCache": {"active": {url: "stale session"}},
                })
                self.assertIsNone(out["body"])
                self.assertEqual(out["fetchCalls"], [])

    def test_scope_excludes_other_projects_requests(self):
        url = "https://example.com/another-project/assets/js/app.js"
        out = run_sw_scenario({"requestUrl": url})
        self.assertIsNone(out["body"])
        self.assertEqual(out["fetchCalls"], [])

    def test_activate_cleans_only_older_caches_for_its_own_scope(self):
        scope = "https://example.com/certification-platform/"
        url = scope + "assets/js/app.js"
        sibling_url = "https://example.com/another-project/index.html"
        out = run_sw_scenario({
            "scope": scope,
            "requestUrl": url,
            "activate": True,
            "seedCache": {
                "active": {url: "current asset"},
                "old": {url: "old asset"},
                "other": {sibling_url: "sibling project page"},
                "unrelated": {sibling_url: "unrelated page"},
            },
        })
        self.assertNotEqual(out["cacheNames"]["active"], out["cacheNames"]["other"])
        self.assertEqual(out["cachedAfter"], {
            out["cacheNames"]["active"]: {url: "current asset"},
            out["cacheNames"]["other"]: {sibling_url: "sibling project page"},
            "unrelated": {sibling_url: "unrelated page"},
        })

    def test_offline_navigation_uses_only_the_active_cache(self):
        scope = "https://example.com/certification-platform/"
        index_url = scope + "index.html"
        out = run_sw_scenario({
            "scope": scope,
            "requestUrl": scope + "learn.html",
            "mode": "navigate",
            "fetchMode": "reject",
            "seedCache": {
                "unrelated": {index_url: "unrelated page"},
                "old": {index_url: "old site index"},
                "active": {index_url: "current site index"},
            },
        })
        self.assertEqual(out["body"], "current site index")


if __name__ == "__main__":
    unittest.main()

