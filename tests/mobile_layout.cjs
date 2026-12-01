const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { mkdtemp, readFile, rm } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { setTimeout: pause } = require("node:timers/promises");

async function until(check, label) {
  for (let attempt = 0; attempt < 80; attempt++) {
    const result = await check();
    if (result) return result;
    await pause(125);
  }
  throw new Error("Timed out waiting for " + label);
}

async function connect(url) {
  const socket = new WebSocket(url);
  await Promise.race([once(socket, "open"), pause(5000).then(() => { throw new Error("Chrome connection timed out"); })]);
  let nextId = 0;
  const pending = new Map();

  socket.onmessage = ({ data }) => {
    const response = JSON.parse(data);
    const request = pending.get(response.id);
    if (!request) return;
    pending.delete(response.id);
    clearTimeout(request.timer);
    if (response.error) request.reject(new Error(response.error.message));
    else request.resolve(response.result);
  };

  return {
    close: () => socket.close(),
    send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = ++nextId;
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(new Error("Chrome did not respond to " + method));
        }, 7000);
        pending.set(id, { resolve, reject, timer });
        socket.send(JSON.stringify({ id, method, params }));
      });
    },
  };
}

async function run(base, chromePath) {
  const profile = await mkdtemp(join(tmpdir(), "cert-layout-"));
  const chrome = spawn(chromePath, [
    "--headless", "--no-first-run", "--no-proxy-server", "--remote-debugging-port=0",
    "--user-data-dir=" + profile, "about:blank",
  ], { stdio: "ignore" });
  let launchError;
  chrome.on("error", error => { launchError = error; });
  let chromeTab;
  try {
    const port = await until(async () => {
      if (launchError) throw launchError;
      const address = await readFile(join(profile, "DevToolsActivePort"), "utf8").catch(() => "");
      return address.split("\n")[0];
    }, "Chrome");
    const tab = await (await fetch("http://127.0.0.1:" + port + "/json/new?about:blank", { method: "PUT" })).json();
    chromeTab = await connect(tab.webSocketDebuggerUrl);
    const { send } = chromeTab;
    async function evaluate(expression) {
      const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, returnByValue: true });
      if (exceptionDetails) throw new Error(result.description || expression);
      return result.value;
    }
    async function open(path, marker) {
      const url = new URL(path, base).href;
      const navigation = await send("Page.navigate", { url });
      assert.equal(navigation.errorText, undefined, url);
      await until(() => evaluate(`location.href === ${JSON.stringify(url)} && document.readyState === "complete" && !!document.querySelector(${JSON.stringify(marker)})`), url);
      await evaluate("window.scrollTo(0,0)");
    }
    async function checkWidth(label, width) {
      const size = await evaluate("({ viewport: document.documentElement.clientWidth, page: document.documentElement.scrollWidth })");
      assert.equal(size.viewport, width, label + " viewport");
      assert.equal(size.page, width, label + " page width");
    }
    async function checkHeader(label, width) {
      const offscreen = await evaluate(`[...document.querySelectorAll("header a, header button")].some(control => {
        const box = control.getBoundingClientRect();
        return box.width && box.height && (box.left < -1 || box.right > ${width} + 1);
      })`);
      assert.equal(offscreen, false, label + " header has an offscreen control");
    }
    await send("Page.enable");
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
    for (const width of [320, 360, 390, 430]) {
      await send("Emulation.setDeviceMetricsOverride", {
        mobile: true, width, height: width === 320 ? 568 : 844, deviceScaleFactor: 1,
      });
      for (const language of ["vi", "en"]) {
        await open("", "[data-learn]");
        await evaluate(`localStorage.setItem("learn-console-v1", JSON.stringify({lang: ${JSON.stringify(language)}}))`);
        await open("", "[data-learn]");
        await checkWidth("Home " + language, width);
        await checkHeader("Home " + language, width);
        await open("aws/index.html", ".cert");
        await checkWidth("AWS hub", width);
        await checkHeader("AWS hub", width);
        await open("", "[data-learn]");
        await evaluate("document.querySelector('[data-learn=\"labs|ccarf\"]').click()");
        await until(() => evaluate("location.pathname.endsWith('/learn.html') && !!document.querySelector('.guide h1')"), "CCAR-F lesson");
        const tabHit = await evaluate(`(() => {
          const tab = document.querySelector('[data-view="review"]');
          const box = tab.getBoundingClientRect();
          const x = box.x + box.width / 2;
          const y = box.y + box.height / 2;
          const target = document.elementFromPoint(x, y);
          if (!tab.contains(target)) return false;
          tab.click();
          return true;
        })()`);
        assert.ok(tabHit, "Review tab is covered at " + width + " px in " + language);
        await checkWidth("CCAR-F " + language, width);
        await until(() => evaluate('document.querySelector(\'[data-view="review"]\').classList.contains("on")'), "Review tab activation");
        console.log("Mobile layout passed", width, language);
      }
      if (width === 320) {
        await open("pmp/index.html", "header nav a");
        await checkWidth("PMP", width);
        const height = await evaluate("document.querySelector('header').getBoundingClientRect().height");
        assert.ok(height <= 88, "PMP header exceeds 88 CSS px: " + height);
        console.log("PMP header", Math.round(height) + " px");
      }
    }
  } finally {
    chromeTab?.close();
    if (chrome.exitCode === null && chrome.pid) {
      const closed = once(chrome, "close");
      chrome.kill();
      await closed;
    }
    await rm(profile, { recursive: true, force: true });
  }
}

const [, , base, chromePath] = process.argv;
if (!base || !chromePath) {
  console.error("Usage: node tests/mobile_layout.cjs <preview URL ending in /> <Chrome executable>");
  process.exitCode = 2;
} else {
  run(base, chromePath).catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
