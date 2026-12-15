import { spawn } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe"
const PORT = 9333
const URL = process.env.APP_URL || "http://127.0.0.1:5173/"
const OUT = path.resolve("shots")
fs.mkdirSync(OUT, { recursive: true })
const profile = path.join(process.env.TEMP || "C:/Temp", "ft-cdp-" + Date.now())

const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--no-first-run",
    "--no-default-browser-check",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    "--window-size=520,1000",
    "about:blank",
  ],
  { stdio: "ignore" }
)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function waitForDevtools() {
  for (let i = 0; i < 50; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`)
      if (res.ok) return await res.json()
    } catch {}
    await sleep(200)
  }
  throw new Error("devtools not ready")
}

await waitForDevtools()
const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
const page = targets.find((t) => t.type === "page")
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((resolve, reject) => {
  ws.onopen = resolve
  ws.onerror = reject
})

let nextId = 1
const pending = new Map()
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data)
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id)
    pending.delete(msg.id)
    if (msg.error) reject(new Error(JSON.stringify(msg.error)))
    else resolve(msg.result)
  }
}
function cd(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = nextId++
    pending.set(id, { resolve, reject })
    ws.send(JSON.stringify({ id, method, params }))
  })
}
async function evaluate(expression) {
  const res = await cd("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  })
  if (res.exceptionDetails) throw new Error(JSON.stringify(res.exceptionDetails))
  return res.result.value
}
async function shot(name, full = false) {
  let params = { format: "png", fromSurface: true }
  if (full) {
    const metrics = await cd("Page.getLayoutMetrics")
    const h = Math.ceil(metrics.cssContentSize.height)
    params = {
      format: "png",
      fromSurface: true,
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: 430, height: h, scale: 1 },
    }
  }
  const res = await cd("Page.captureScreenshot", params)
  const buf = Buffer.from(res.data, "base64")
  fs.writeFileSync(path.join(OUT, name), buf)
  console.log("shot", name, buf.length)
}
async function clickByText(text) {
  const ok = await evaluate(`(() => {
    const els = [...document.querySelectorAll("button, a")]
    const el = els.reverse().find((e) => (e.textContent || "").replace(/\\s+/g, " ").includes(${JSON.stringify(text)}));
    if (!el) return false;
    el.click();
    return true;
  })()`)
  console.log("click", text, ok)
  return ok
}

await cd("Page.enable")
await cd("Runtime.enable")
await cd("Emulation.setDeviceMetricsOverride", {
  width: 430,
  height: 932,
  deviceScaleFactor: 2,
  mobile: true,
  screenWidth: 430,
  screenHeight: 932,
})
await cd("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 })
await cd("Page.navigate", { url: URL })
await sleep(2800)
await evaluate(`(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((img) => img.complete ? 1 : new Promise((r) => { img.onload = r; img.onerror = r; })));
  return { h: document.documentElement.scrollHeight, w: document.documentElement.scrollWidth, overflow: document.documentElement.scrollWidth > window.innerWidth };
})()`)
console.log("layout", await evaluate(`JSON.stringify({ w: window.innerWidth, h: window.innerHeight, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight })`))

await shot("01-fold.png", false)
await shot("02-full.png", true)

// rules dialog
await clickByText("查看规则")
await sleep(600)
await shot("03-rules-dialog.png", false)
await clickByText("知道了")
await sleep(500)

// stamp carousel page 2
await evaluate(`(() => { const b = document.querySelector('button[aria-label="第 2 页"]'); if (b) b.click(); return !!b; })()`)
await sleep(500)

// open dish drawer (拌川)
await evaluate(`(() => { const b = [...document.querySelectorAll('button')].find((e) => (e.getAttribute('aria-label') || '').includes('拌川')); if (b) b.click(); return !!b; })()`)
await sleep(900)
await shot("04-dish-drawer.png", false)

// add to cart
await clickByText("加入购物车")
await sleep(900)
await shot("05-added-toast-bar.png", false)

// open cart drawer
await clickByText("去结算")
await sleep(900)
await shot("06-cart-drawer.png", false)

// checkout
await clickByText("取餐号 A1")
await sleep(900)
await shot("07-checkout-success.png", false)

ws.close()
chrome.kill()
console.log("done")
process.exit(0)
