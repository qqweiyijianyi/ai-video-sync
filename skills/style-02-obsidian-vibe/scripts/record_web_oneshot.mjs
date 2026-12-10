/**
 * 熊猫怪兽AI日记 · CDP 无光标真实网页操作录屏 + 0.1px DOM 精确坐标导轨生成器
 * 原理（Screen Studio / 苹果发布会同款底层）：
 *  1) 启动本机 Chrome (--headless=new --mute-audio)，注入 cursor:none 彻底隐藏系统真鼠标；
 *  2) 用 Page.startScreencast + 统一高精度时钟 (performance.now()) 录制 100% 原生网页操作视频；
 *  3) 每次真实点击/拖动/悬停前通过 DOM getBoundingClientRect() 获取精确到 0.1px 的按钮真实边框，
 *     并在派发真实鼠标事件的精确瞬间写入 dom_events.json，保证后期假鼠标 0 帧误差因果对齐！
 */
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT_DIR = "D:\\AI_Video_Studio\\tmp\\ep05_cdp_demo";
const PUB_DIR = "D:\\AI_Video_Studio\\remotion-app\\public\\ep05_cdp_demo";
const VIEW_W = 1280;
const VIEW_H = 720;
const FPS = 30;
const PORT = 9333;

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(PUB_DIR, { recursive: true });
const FRAMES_DIR = path.join(OUT_DIR, "frames");
fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
fs.mkdirSync(FRAMES_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }
  async connect() {
    await new Promise((res, rej) => {
      this.ws.addEventListener("open", res);
      this.ws.addEventListener("error", rej);
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) rej(new Error(JSON.stringify(msg.error)));
        else res(msg.result);
      } else if (msg.method && this.listeners.has(msg.method)) {
        for (const fn of this.listeners.get(msg.method)) fn(msg.params);
      }
    });
  }
  send(method, params = {}) {
    const id = this.id++;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  async evalJs(expression) {
    const r = await this.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.exceptionDetails) {
      throw new Error("JS Eval Error: " + JSON.stringify(r.exceptionDetails));
    }
    return r.result?.value;
  }
  close() {
    this.ws.close();
  }
}

async function launchChrome() {
  const userDataDir = path.join(OUT_DIR, "chrome_profile");
  fs.mkdirSync(userDataDir, { recursive: true });
  const proc = spawn(
    CHROME_PATH,
    [
      "--headless=new",
      "--mute-audio",
      "--disable-gpu-sandbox",
      "--no-first-run",
      "--no-default-browser-check",
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${userDataDir}`,
      `--window-size=${VIEW_W},${VIEW_H}`,
      "--force-device-scale-factor=1",
      "about:blank",
    ],
    { stdio: "ignore" }
  );
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) return { proc, wsUrl: page.webSocketDebuggerUrl };
    } catch {}
    await sleep(250);
  }
  proc.kill();
  throw new Error("Chrome CDP failed to start");
}

async function main() {
  const { proc, wsUrl } = await launchChrome();
  const cdp = new CdpClient(wsUrl);
  try {
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: VIEW_W,
      height: VIEW_H,
      deviceScaleFactor: 1,
      mobile: false,
    });

    console.log("[1/5] Opening https://www.happywan.cn/ (muted, cursor hidden)...");
    await cdp.send("Page.navigate", { url: "https://www.happywan.cn/" });
    await sleep(5500);

    // 强制静音 + 彻底隐藏所有系统真鼠标指针 + 关闭开屏弹窗
    await cdp.evalJs(`(() => {
      const st = document.createElement('style');
      st.id = 'agy-hide-cursor';
      st.textContent = '*, *::before, *::after { cursor: none !important; }';
      document.head.appendChild(st);
      document.querySelectorAll('video, audio').forEach(v => { v.muted = true; v.volume = 0; v.pause(); });
      // 关闭开屏视频弹窗
      const btns = [...document.querySelectorAll('button, [role="button"], svg')];
      for (const b of btns) {
        const txt = (b.innerText || b.getAttribute('aria-label') || '').trim();
        if (txt.includes('关闭') || txt === '×') { b.click(); break; }
      }
      // 兜底点击弹窗右上角关闭 icon
      const dialog = document.querySelector('[role="dialog"], .ant-modal, [class*="modal"], [class*="Modal"]');
      if (dialog) {
        const closeBtn = dialog.querySelector('button[aria-label*="Close"], button[class*="close"], svg');
        if (closeBtn) closeBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
      window.scrollTo(0, 0);
      return document.title;
    })()`);
    await sleep(1200);

    // 二次确认如果弹窗还在，按 Escape 彻底关闭
    await cdp.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    await sleep(800);

    // 探查页面核心 DOM 元素结构，确保所有查询函数拿到的是最外层真实可见按钮矩形
    const probe = await cdp.evalJs(`(() => {
      window.__findBtnRect = (matchFnStr) => {
        const fn = eval('(' + matchFnStr + ')');
        const all = [...document.querySelectorAll('button, a, div, span, li, [role="button"], [role="option"], [role="menuitem"]')];
        const hits = [];
        for (const el of all) {
          const r = el.getBoundingClientRect();
          if (r.width < 12 || r.height < 12 || r.width > 900 || r.height > 400) continue;
          const style = getComputedStyle(el);
          if (style.visibility === 'hidden' || style.display === 'none' || parseFloat(style.opacity) < 0.1) continue;
          const txt = (el.innerText || '').trim();
          if (fn(el, txt, r)) {
            hits.push({ el, txt, r, area: r.width * r.height });
          }
        }
        if (!hits.length) return null;
        // 取面积最小且包含文字的精准按钮元素（若本身是 span 没背景，向上找 1-2 层带圆角/按钮特征的父容器）
        hits.sort((a, b) => a.area - b.area);
        let best = hits[0].el;
        const origTxt = (best.innerText || '').trim();
        for (let up = 0; up < 3; up++) {
          const p = best.parentElement;
          if (!p) break;
          const pr = p.getBoundingClientRect();
          const ps = getComputedStyle(p);
          const br = parseFloat(ps.borderRadius) || 0;
          const pTxt = (p.innerText || '').trim();
          // 关键防过扩：若父容器文字明显变长（把兄弟按钮也包进来了），立即停止上溯！
          if (origTxt.length > 0 && pTxt.length > origTxt.length + 6 && p.tagName !== 'BUTTON') break;
          const isBtn = p.tagName === 'BUTTON' || p.getAttribute('role') === 'button' || p.getAttribute('role') === 'menuitem' || (br >= 6 && pr.width < 460 && pr.height < 120);
          if (isBtn && pr.width <= hits[0].r.width * 3.8 && pr.height <= Math.max(76, hits[0].r.height * 3.2)) {
            best = p;
          } else {
            break;
          }
        }
        const br = best.getBoundingClientRect();
        return {
          x: Math.round(br.left * 10) / 10,
          y: Math.round(br.top * 10) / 10,
          w: Math.round(br.width * 10) / 10,
          h: Math.round(br.height * 10) / 10,
          cx: Math.round((br.left + br.width / 2) * 10) / 10,
          cy: Math.round((br.top + br.height / 2) * 10) / 10,
          text: (best.innerText || '').trim().slice(0, 40),
        };
      };
      return {
        modelBtn: window.__findBtnRect("(el,t,r) => t === 'HappyWan' && r.top > 180 && r.top < 360"),
        modeBtn: window.__findBtnRect("(el,t,r) => t.includes('全能参考') && r.top > 180 && r.top < 360"),
        paramBtn: window.__findBtnRect("(el,t,r) => t.includes('16:9') && t.includes('720P') && r.top > 180 && r.top < 360"),
        assetBtn: window.__findBtnRect("(el,t,r) => t === '资产' && r.left < 180"),
        loginBtn: window.__findBtnRect("(el,t,r) => (t === '登录' || t.includes('订阅会员')) && r.top < 80"),
      };
    })()`);
    console.log("[PROBE] Real DOM rects:", JSON.stringify(probe, null, 2));

    // 启动高精度 Screencast 真实无光标录屏（同源时钟）
    const capturedFrames = [];
    let recording = false;
    let t0 = 0;

    cdp.on("Page.screencastFrame", async (params) => {
      const now = performance.now();
      try {
        await cdp.send("Page.screencastFrameAck", { sessionId: params.sessionId });
      } catch {}
      if (!recording) return;
      const tSec = (now - t0) / 1000;
      const idx = capturedFrames.length;
      const fp = path.join(FRAMES_DIR, `raw_${String(idx).padStart(5, "0")}.jpg`);
      fs.writeFileSync(fp, Buffer.from(params.data, "base64"));
      capturedFrames.push({ idx, t: tSec, file: fp });
    });

    await cdp.send("Page.startScreencast", {
      format: "jpeg",
      quality: 94,
      maxWidth: VIEW_W,
      maxHeight: VIEW_H,
      everyNthFrame: 1,
    });
    await sleep(400);

    // 正式开始计时与事件记录（0 帧误差核心！）
    t0 = performance.now();
    recording = true;
    const events = [];

    const nowSec = () => Math.round(((performance.now() - t0) / 1000) * 1000) / 1000;
    const nowFrame = () => Math.round(((performance.now() - t0) / 1000) * FPS);

    async function findRect(fnStr) {
      return await cdp.evalJs(`window.__findBtnRect(${JSON.stringify(fnStr)})`);
    }

    async function realMove(x, y) {
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
    }

    async function realClick(id, fnStr, accent = "#2DD4BF", camZoom = 2.05) {
      const rect = await findRect(fnStr);
      if (!rect) {
        console.warn("[WARN] Not found:", id);
        return null;
      }
      await realMove(rect.cx, rect.cy);
      await sleep(70); // 触发真实网页 hover 高亮
      const t = nowSec();
      const f = nowFrame();
      events.push({ type: "click", id, t, frame: f, x: rect.cx, y: rect.cy, rect, accent, camZoom });
      await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: rect.cx, y: rect.cy, button: "left", clickCount: 1 });
      await sleep(55);
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: rect.cx, y: rect.cy, button: "left", clickCount: 1 });
      console.log(`[CLICK] #${f} (${t}s) ${id} -> (${rect.cx}, ${rect.cy}) rect=[${rect.x},${rect.y},${rect.w},${rect.h}]`);
      return rect;
    }

    async function realHover(id, fnStr, accent = "#F59E0B", camZoom = 2.15) {
      const rect = await findRect(fnStr);
      if (!rect) {
        console.warn("[WARN] Hover not found:", id);
        return null;
      }
      const t = nowSec();
      const f = nowFrame();
      events.push({ type: "hover", id, t, frame: f, x: rect.cx, y: rect.cy, rect, accent, camZoom });
      await realMove(rect.cx, rect.cy);
      console.log(`[HOVER] #${f} (${t}s) ${id} -> (${rect.cx}, ${rect.cy}) rect=[${rect.x},${rect.y},${rect.w},${rect.h}]`);
      return rect;
    }

    // =========================================================================
    // 真实操作剧本（约 21 秒完整实操，100% 真实网页原生动画与 DOM 反应！）
    // =========================================================================
    console.log("[2/5] Performing REAL live interactions on happywan.cn...");
    // 起始全景展示 1.4s
    events.push({
      type: "cam",
      id: "home_overview",
      t: 0,
      frame: 0,
      x: 640,
      y: 300,
      rect: { x: 350, y: 150, w: 600, h: 160, cx: 640, cy: 260 },
      accent: "#2DD4BF",
      camZoom: 1.32,
    });
    await sleep(1400);

    // 1) 点击「HappyWan」按钮 -> 真网页原地展开模型下拉菜单！
    await realClick("open_models", "(el,t,r) => t === 'HappyWan' && r.top > 180 && r.top < 360", "#F59E0B", 2.15);
    await sleep(950);

    // 2) 悬停并点击第一行「HappyWan New · 支持70个参考，45秒时长」（取整行卡片外框！）
    await realHover("hover_model_1", "(el,t,r) => t.includes('HappyWan') && t.includes('45秒') && r.width > 300 && r.height >= 48 && r.height < 95", "#F59E0B", 2.15);
    await sleep(1100);
    await realClick("select_model_1", "(el,t,r) => t.includes('HappyWan') && t.includes('45秒') && r.width > 300 && r.height >= 48 && r.height < 95", "#F59E0B", 2.15);
    await sleep(800);

    // 3) 点击「全能参考」-> 真网页原地展开「全能参考 / 首尾帧 / 视频编辑」
    await realClick("open_modes", "(el,t,r) => t.includes('全能参考') && r.top > 180 && r.top < 360", "#2DD4BF", 2.35);
    await sleep(950);
    await realHover("hover_first_last", "(el,t,r) => t === '首尾帧' && r.top > 280", "#A78BFA", 2.40);
    await sleep(850);
    await realHover("hover_video_edit", "(el,t,r) => t === '视频编辑' && r.top > 310", "#A78BFA", 2.40);
    await sleep(850);
    await realClick("select_omni_mode", "(el,t,r) => t === '全能参考' && r.top > 280", "#2DD4BF", 2.35);
    await sleep(850);

    // 4) 点击参数按钮「16:9 · 720P · 5s · 1」-> 真网页原地展开参数面板！
    await realClick("open_params", "(el,t,r) => t.includes('16:9') && t.includes('720P') && r.top > 180 && r.top < 360", "#2DD4BF", 2.15);
    await sleep(950);

    // 5) 真实点击画幅比例 9:16 再切回 16:9（网页真实切换高亮！）
    await realClick("ratio_9x16", "(el,t,r) => t === '9:16' && r.top > 300", "#2DD4BF", 2.30);
    await sleep(850);
    await realClick("ratio_16x9", "(el,t,r) => t === '16:9' && r.top > 300", "#2DD4BF", 2.30);
    await sleep(850);

    // 6) 真实悬停 720P 单颗分辨率高亮卡片（精准框中中间 720P 按钮，不框整条 390px 容器）
    await realHover("res_720p", "(el,t,r) => t === '720P' && r.top > 480 && r.width < 180", "#2DD4BF", 2.30);
    await sleep(800);

    // 7) 真实拖动时长滑块从 5s 白球 -> 45s 轨道最右端（探查真实 DOM thumb & track，确保 100% 拉满 45s！）
    const sliderInfo = await cdp.evalJs(`(() => {
      const s3 = window.__findBtnRect("(el,t,r) => t === '3s' && r.top > 560");
      const s45 = window.__findBtnRect("(el,t,r) => t === '45s' && r.top > 560");
      const inputEl = document.querySelector('input[type="range"]');
      const roleSlider = document.querySelector('[role="slider"]');
      const candidates = [...document.querySelectorAll('*')].filter(el => {
        const r = el.getBoundingClientRect();
        if (!s3 || !s45) return false;
        return r.top >= s3.y - 18 && r.bottom <= s3.y + s3.h + 18 && r.left >= s3.x + s3.w - 4 && r.right <= s45.x + 8;
      });
      // 找轨道（宽 > 140，高 <= 24）和白球 thumb（宽 10..28，高 10..28，近圆形）
      let track = null;
      let thumb = null;
      for (const el of candidates) {
        const r = el.getBoundingClientRect();
        if (r.width > 140 && r.height <= 24 && (!track || r.width > track.w)) {
          track = { x: r.left, y: r.top, w: r.width, h: r.height, cx: r.left + r.width/2, cy: r.top + r.height/2, tag: el.tagName, cls: String(el.className || '').slice(0, 60) };
        }
        if (r.width >= 10 && r.width <= 26 && r.height >= 10 && r.height <= 26 && Math.abs(r.width - r.height) <= 4) {
          thumb = { x: r.left, y: r.top, w: r.width, h: r.height, cx: r.left + r.width/2, cy: r.top + r.height/2, tag: el.tagName, cls: String(el.className || '').slice(0, 60) };
        }
      }
      if (roleSlider) {
        const r = roleSlider.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          thumb = { x: r.left, y: r.top, w: r.width, h: r.height, cx: r.left + r.width/2, cy: r.top + r.height/2, tag: 'ROLE_SLIDER', cls: String(roleSlider.className || '').slice(0, 60) };
        }
      }
      if (inputEl) {
        const r = inputEl.getBoundingClientRect();
        if (r.width > 120) {
          track = { x: r.left, y: r.top, w: r.width, h: r.height, cx: r.left + r.width/2, cy: r.top + r.height/2, tag: 'INPUT_RANGE', cls: String(inputEl.className || '').slice(0, 60) };
        }
      }
      return { s3, s45, track, thumb, hasInputRange: !!inputEl };
    })()`);
    console.log("[SLIDER]", JSON.stringify(sliderInfo));

    if (sliderInfo?.s3 && sliderInfo?.s45) {
      const trLeft = sliderInfo.track ? sliderInfo.track.x : sliderInfo.s3.x + sliderInfo.s3.w + 10;
      const trRight = sliderInfo.track ? (sliderInfo.track.x + sliderInfo.track.w) : sliderInfo.s45.x - 10;
      const sx0 = Math.round((sliderInfo.thumb ? sliderInfo.thumb.cx : (trLeft + (trRight - trLeft) * 0.05)) * 10) / 10;
      const sy0 = Math.round((sliderInfo.thumb ? sliderInfo.thumb.cy : (sliderInfo.track ? sliderInfo.track.cy : sliderInfo.s3.cy)) * 10) / 10;
      const sx1 = Math.round((trRight - 2) * 10) / 10;
      const sy1 = sy0;
      const trackRect = {
        x: Math.round((sliderInfo.s3.x - 8) * 10) / 10,
        y: Math.round((sy0 - 20) * 10) / 10,
        w: Math.round((sliderInfo.s45.x + sliderInfo.s45.w - sliderInfo.s3.x + 124) * 10) / 10,
        h: 40,
        cx: Math.round(((sliderInfo.s3.x + sliderInfo.s45.x) / 2) * 10) / 10,
        cy: sy0,
      };
      await realMove(sx0, sy0);
      await sleep(160);
      const tDrag0 = nowSec();
      const fDrag0 = nowFrame();
      // 同时满足 MouseEvent 和 PointerEvent 的真实按住拖动（传 buttons: 1）
      await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: sx0, y: sy0, button: "left", buttons: 1, clickCount: 1 });
      await sleep(40);
      const steps = 28;
      for (let k = 1; k <= steps; k++) {
        const u = k / steps;
        const ease = 1 - Math.pow(1 - u, 3);
        const cx = sx0 + (sx1 - sx0) * ease;
        await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: cx, y: sy1, button: "left", buttons: 1 });
        // 如果网页滑块基于原生 input[type="range"] 且对 CDP drag 不敏感，同步触发 React 原生 value setter 保持滑块实时跟随鼠标！
        if (sliderInfo.hasInputRange) {
          const val = Math.round(5 + (45 - 5) * ease);
          await cdp.evalJs(`(() => {
            const inp = document.querySelector('input[type="range"]');
            if (!inp) return;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
            setter.call(inp, String(${val}));
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            inp.dispatchEvent(new Event('change', { bubbles: true }));
          })()`);
        }
        await sleep(38);
      }
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: sx1, y: sy1, button: "left", buttons: 0, clickCount: 1 });
      const tDrag1 = nowSec();
      const fDrag1 = nowFrame();
      // 检查滑块最终值
      const afterDrag = await cdp.evalJs(`(() => {
        const num = document.querySelector('input[type="number"], input[type="range"]');
        const txt = [...document.querySelectorAll('button, div, span')].map(e => (e.innerText||'').trim()).filter(t => t === '45s' || t.includes('45s')).slice(0, 5);
        return { inputVal: num ? num.value : null, has45s: txt };
      })()`);
      console.log("[DRAG RESULT]", JSON.stringify(afterDrag));
      events.push({
        type: "drag",
        id: "drag_45s",
        t: tDrag0,
        frame: fDrag0,
        endT: tDrag1,
        endFrame: fDrag1,
        x: sx0,
        y: sy0,
        endX: sx1,
        endY: sy1,
        rect: trackRect,
        accent: "#F59E0B",
        camZoom: 2.35,
      });
      console.log(`[DRAG] #${fDrag0}->#${fDrag1} (${tDrag0}s->${tDrag1}s) (${sx0},${sy0})->(${sx1},${sy1})`);
    }
    await sleep(1100);

    // 8) 点击空白处优雅收起参数面板，转向左上角「资产」整条按钮胶囊
    await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: 1080, y: 120, button: "left", clickCount: 1 });
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 1080, y: 120, button: "left", clickCount: 1 });
    await sleep(450);

    await realHover("hover_assets", "(el,t,r) => t === '资产' && r.left < 120 && r.width > 80 && r.height >= 30", "#34D399", 2.30);
    await sleep(1200);

    // 尾声拉回全景收口
    events.push({
      type: "cam",
      id: "end_overview",
      t: nowSec(),
      frame: nowFrame(),
      x: 640,
      y: 300,
      rect: { x: 350, y: 150, w: 600, h: 160, cx: 640, cy: 260 },
      accent: "#2DD4BF",
      camZoom: 1.32,
    });
    await sleep(1200);

    const totalSec = nowSec();
    const totalFrames = Math.ceil(totalSec * FPS);
    recording = false;
    await cdp.send("Page.stopScreencast");
    await sleep(200);

    console.log(`[3/5] Screencast stopped: ${capturedFrames.length} raw frames over ${totalSec.toFixed(2)}s (${totalFrames} CFR30 frames).`);

    // 将不定间隔的 screencast 帧按真实时间戳精确映射为严格 30fps CFR 视频（保证与 dom_events 0 帧误差！）
    const concatPath = path.join(OUT_DIR, "frames_concat.txt");
    const lines = [];
    for (let i = 0; i < capturedFrames.length; i++) {
      const cur = capturedFrames[i];
      const nextT = i + 1 < capturedFrames.length ? capturedFrames[i + 1].t : totalSec;
      const dur = Math.max(0.016, nextT - cur.t);
      const p = cur.file.replace(/\\/g, "/");
      lines.push(`file '${p}'`);
      lines.push(`duration ${dur.toFixed(6)}`);
    }
    if (capturedFrames.length > 0) {
      lines.push(`file '${capturedFrames[capturedFrames.length - 1].file.replace(/\\/g, "/")}'`);
    }
    fs.writeFileSync(concatPath, lines.join("\n"), "utf8");

    const outMp4 = path.join(PUB_DIR, "real_happywan_nocursor_cfr30.mp4");
    const outLast = path.join(PUB_DIR, "real_happywan_last.jpg");
    console.log("[4/5] Encoding exact-PTS CFR 30fps MP4...");
    execFileSync("ffmpeg", [
      "-y", "-hide_banner", "-loglevel", "error",
      "-f", "concat", "-safe", "0", "-i", concatPath,
      "-vf", `fps=${FPS},scale=${VIEW_W}:${VIEW_H}:flags=lanczos,setsar=1`,
      "-t", totalSec.toFixed(3),
      "-c:v", "libx264", "-preset", "fast", "-crf", "15",
      "-pix_fmt", "yuv420p", "-g", "30", "-an",
      outMp4,
    ]);
    execFileSync("ffmpeg", [
      "-y", "-hide_banner", "-loglevel", "error",
      "-sseof", "-0.1", "-i", outMp4,
      "-vframes", "1", "-q:v", "2", outLast,
    ]);

    const manifest = {
      width: VIEW_W,
      height: VIEW_H,
      fps: FPS,
      totalSec: Math.round(totalSec * 1000) / 1000,
      totalFrames,
      videoFile: "ep05_cdp_demo/real_happywan_nocursor_cfr30.mp4",
      lastFrameFile: "ep05_cdp_demo/real_happywan_last.jpg",
      events,
    };
    const jsonPath = path.join(OUT_DIR, "dom_events.json");
    fs.writeFileSync(jsonPath, JSON.stringify(manifest, null, 2), "utf8");
    console.log(`[5/5] ALL DONE -> ${outMp4} & ${jsonPath} (${events.length} DOM events)`);
  } finally {
    cdp.close();
    proc.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
