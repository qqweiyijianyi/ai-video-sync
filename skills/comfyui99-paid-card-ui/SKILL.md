---
name: comfyui99-paid-card-ui
description: comfyui99.com 付费/配套资源极简五彩流光飘动卡片与双卡详情页规范技能。每当用户要在 comfyui99.com 上新付费工作流/插件/整合包/课程、调整付费卡片外观、或新增带「免费本体 + ¥9.9 付费配套」双方案的资源时，必须激活本技能。已内置纯前端自动识别机制与零回归视觉/安全/原子发布门禁。
---

# comfyui99.com 付费与配套资源卡片规范（已定版）

> **定型日期**：2026-12-24（用户实测拍板）  
> **核心审美**：**极简高级、轻微飘动、五彩流光细边**（禁用浓重红底/满屏大红按钮/廉价促销风，保持纯白克制主调）。

---

## 1. 列表页视觉规范（`.card--aurora`）

只要资源满足以下任意条件之一，`dist/app.js` 内的 `resolveCardOffer(r)` 就会**自动**将其列表卡片升级为 `.card--aurora`（普通免费工作流完全保持原样）：
1. 在 `dist/plugin-bundles.json` 中能通过 `pluginId` 或 `matchTitle` 匹配到，且 `bundle` 配有 `priceCents` 或已关联的 `purchaseId`；
2. 资源对象本身 `r.priceCents > 0`（独立付费工作流/资源）。

### 已定型 CSS 与结构特征（真源：`dist/ui-polish.css` 与 `dist/app.js`）
1. **五彩流光细边框**：`1.5px` 柔和五彩渐变细边（`#8bd5ff → #9ef0e1 → #fde49e → #f8b4d9 → #c6b8ff`），通过 `@property --aurora-angle` 12 秒缓慢流转一圈；卡片主体保持纯净 `#ffffff`。
2. **双层轻微飘动感**：
   - 封面底图内含 3 层极淡五彩丝绸径向光晕（`.cover-aurora-field i`），分别按 9.5s / 11.5s / 13s 异步轻柔漂移；
   - 整卡做 `3px` 轻微呼吸浮起（`auroraCardFloat 6.4s`），**鼠标悬停时立刻暂停浮动并微抬 `4px`**，确保点击不漂移、无晕眩感。
3. **克制胶囊与底栏**：
   - 封面右上角放 1 枚极简细边白底胶囊（`.cover-aurora-pill`）：`含配套课 · ¥9.9` / `含整合包 · ¥9.9` / `付费专享 · ¥XX`；
   - 卡片底栏左侧放 1 颗五彩小圆点 + 灰/黑对照价格（`¥0 / ¥9.9` 或 `¥XX`），右侧保留清爽的 `查看与下载 →`；
   - 与同行普通免费卡保持严格等高。
4. **性能与无障碍硬红线**：
   - **禁止**使用 `backdrop-filter: blur(...)`；
   - **必须**保留 `@media (prefers-reduced-motion: reduce)` 关闭所有旋转与飘动动画；
   - 手机窄屏（`<= 760px`）封面高度保持 `142px` 以上，确保右上角价格胶囊与封面居中大字 **0 重叠**、**0 横向溢出**。

---

## 2. 详情页双卡规范（`.hq-*` + `dist/plugin-bundles.json`）

当资源既有「免费本体（JSON / 纯插件）」又有「付费配套（整合包 / 基础课 / 技能 / 教学视频）」时，一律沿用 `dist/plugin-bundles.json` 驱动的双卡详情页结构，**不另起新模板**：

1. **左卡（`¥0` 免费领取）**：翡翠绿点缀，直连 `r.claim` 夸克网盘分享链接。
   - **手机端兜底铁律**：`<p class="quark-feedback hq-quark-feedback" role="status" aria-live="polite"></p>` 必须保留在 `.hq-split-2` 外侧（空时 `:empty { display: none }`），避免手机浏览器拦截弹窗时无法露出可点击链接。
2. **右卡（`¥9.9` 或指定价格 · 支付宝自动解锁）**：玫瑰红点缀 + 支付宝蓝小标，按钮挂载 `data-purchase-workflow="<16位purchaseId>"`，复用到 `login-preview.js` 支付宝扫码 / WAP 与「我的订单」自动解锁。
3. **中间视频条（`video`）**：B站 / 抖音 / 小红书三平台实操演示；链接未拍完时留空字符串 `""`，前端自动展示「录制中」。
4. **底部大卡（`deploy`）**：`¥99 / 次` 一对一远程部署宝蓝卡，点击弹出 `#taobao-preview`。
5. **返回按钮（`backLabel`）**：工作流归属类默认 `← 返回工作流`，导演台插件归属类默认 `← 返回导演台插件`。

---

## 3. 上新一个「免费本体 + 付费配套」资源的标准流程

1. **合规词自检**：公开展示名称、简介、标签、封面、配置 JSON 中**严禁出现任何明确第三方 App 名称**（如「豆包」，统一改为「人物 · 场景 · 提示词 三节基础课」「配套技能」等中性词）。
2. **核验双夸克链接**：用本地夸克 CLI 验证两个链接真实可访且内容一致（绝不猜测或截断链接）。
3. **服务端数据 Schema（极关键，写错会导致 `/api/resources` 报错）**：
   - `private/quark-links.json`：
     - 免费项：`"<wfId>": { "url": "<免费夸克链接>" }`
     - 付费项：`"<purchaseId>": { "url": "<付费夸克链接>", "priceCents": 990 }`（**`priceCents` 必须只放这里，不能放 `latest-resources.json`**）
   - `private/latest-resources.json`：
     - 免费项按实际分类（如 `"视频生成"` / `"插件"`）；
     - 付费隐藏项必须设置 `"category": "AI应用技能"`（隐藏列表不串行）、`"notes": []`、`"tutorials": []`，且**不要**在 `latest-resources.json` 里写 `priceCents` 或 `latest`。
4. **前端配置 `dist/plugin-bundles.json`**：
   - 追加一条绑定 `pluginId`（免费项 16 位 ID）和 `bundle.purchaseId`（付费项 16 位 ID）的配置；
   - 提交后**列表页 `.card--aurora` 与详情页 `.hq-*` 自动同时生效**，无需再改 `app.js` 或 `ui-polish.css`（只需同步 bump `app.js` 内 `plugin-bundles.json?v=...` 版本号并更新 `dist/index.html` 引用）。
5. **校验与原子上线**：
   - 跑 `node --check dist/app.js`、JSON 与禁词核验、`quark-delivery.test.cjs` / `workflow-checkout.test.cjs` / `workflow-delivery.test.cjs`；
   - 服务端锁 + SHA-256 校验 + `/var/backups/comfyui99/` 备份 + 零服务重启原子写入；
   - Playwright 公网 HTTPS 实测桌面 `1440px` 与手机 `390px`（`overflow === 0`、动画名生效、等高、无遮挡、无报错），并将临时 SSH 私钥在 `finally` 中删除。

---

## 4. 关键文件索引

- 前端卡片与渲染逻辑：`D:\网站\comfyui99-repository\dist\app.js`（`resolveCardOffer` / `cover` / `card` / `renderPluginBundleDetail`）
- 极光飘动与双卡样式：`D:\网站\comfyui99-repository\dist\ui-polish.css`（`.card--aurora` 与 `.hq-*`）
- 套餐配置：`D:\网站\comfyui99-repository\dist\plugin-bundles.json`
- 线上部署入口参考：`D:\网站\releases\2026-12-24-h3-multiref-course\publish.cjs`、`D:\网站\releases\2026-12-24-aurora-card-ui\publish.cjs`
