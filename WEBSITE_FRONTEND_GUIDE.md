# comfyui99.com 纯前端设计与「AI应用」上新维护手册

> **定位**：记录 `comfyui99.com` 纯前端视觉审美铁律、三入口精简下拉导航规范、纯配置式「AI 应用」上新模板，以及与后端支付宝 / 夸克自动发货（GPT/Codex 侧）的零冲突协作接口。  
> **红线**：本手册只涉及 `dist/` 纯前端静态资源，**严禁改动任何后端 `.cjs` 代码或 `dist/login-preview.js`**，也绝不写入任何商户私钥、私有链接或账号敏感信息。

---

## 1. 已定型的前端审美与交互铁律（后续迭代必须遵守）

1. **视觉主调与转化卡风格**：
   - 全站保持**清爽纯白底 + 品牌蓝 `#3155f5`** 克制风格；
   - 收费配套技能转化卡采用**暖红高转化主视觉**（顶红橙特惠横幅 + 醒目大号现价 + 划线原价 + 立减标签 + 暖红抢购按钮 + 支付宝安全支付提示），**禁用暗黑/黑底收费卡片**；
   - **零卡顿性能铁律**：禁用 `backdrop-filter: blur(...)` 与重排动画，仅用 GPU 合成 `transform` / `opacity`，并完整保留 `@media (prefers-reduced-motion: reduce)` 降级。
2. **三入口统一导航（`工作流` / `导演台` / `AI应用`）**：
   - 三个按钮全部统一为 **`252px` 紧凑单列向下直选列表**（`252px` 确保长名称如 `H3高质量导演台（低显存加速版）` 完整显示不截断，配 `5px` 细透明滚动条），贴在各自按钮正下方展开，无重复顶栏，底部留统一「查看全部 →」；
   - **电脑端**：悬停即见内容并可一步直选子项，直接点击顶部按钮本身直达整页；**手机端**：轻触展开菜单，零横向溢出；
   - **禁止丑陋色块与杂色标签堆砌**：下拉内统一使用和全站同款的细线矢量图标与干净文字排版，绝不放 `S3 / AI` 大色块或红黄灰胶囊堆叠。
3. **第三方官网中性标注铁律**：
   - 第三方 AI 网站**严禁默认承诺「免费官网 / 免费开放 / 免费使用」**；
   - 左侧官网卡片默认中性文案为 **`官网入口`** / **`进入官方网站 ↗`**，由站长实测后再决定是否在 `dist/ai-apps.json` 里填写 `siteTag` / `siteCta`。
4. **首页留白与原有核心区保护**：
   - 首页视觉居中 + 页脚贴底对齐，保留原有搜索栏、3 张服务卡与 `#home-feedback-panel` 学员反馈弹窗不被破坏。
5. **支付宝付款二维码防裁切铁律（2026-12-13 固化 · 严禁再犯）**：
   - 后端 `qrPayMode=4, qrcodeWidth=200` 在真实支付宝页面中带有内部边距与行高余量（实际约 `206–220px`）。**严禁把 `.order-qr iframe` 缩到 `≤216px`（如 `202×202`）或再套内边框/内边距**，否则会在 Windows 高 DPI 浏览器里触发横竖滚动条并裁掉二维码边角，直接导致用户扫不了码、付不了款！
   - 固定规范：`.order-qr` 用纯白底，`iframe` 保持**无边框、无阴影、无内边距**（`border: 0; padding: 0; box-shadow: none; background: #fff; overflow: hidden;`），宽高严格 **`>= 224px × 224px`**，保证任意缩放下零滚动条且二维码四角 100% 完整可扫。
   - 每次改动 `account-library.css` 后，必须实测高 DPI（如 225%）下 `iframe` 内 `scrollWidth <= clientWidth` 且 `scrollHeight <= clientHeight` 并跑通 `check-order-dialog.cjs`。
6. **手机端夸克领取兜底铁律**：
   - 凡接入 `quark-claim.js` 免费领取按钮的自定义详情页（如 `dist/plugin-bundles.json` 驱动的双卡页），必须在卡片外侧保留 `<p class="quark-feedback" role="status" aria-live="polite"></p>`（空时 `:empty { display: none }` 不占空间），防止手机 Safari 或微信/抖音内置浏览器拦截 `window.open` 时失去可点击的兜底领取链接。

7. **付费 / 配套资源列表页「极简五彩流光飘动卡片」铁律（2026-12-24 定型 · `.card--aurora`）**：
   - **触发范围**：所有在 `dist/plugin-bundles.json` 配有 `bundle`（免费本体 + 付费配套）或自身 `priceCents > 0` 的资源，在工作流 / 导演台 / 最新 / 筛选列表页**自动**套用 `.card--aurora` 极简高级样式，普通免费工作流卡片维持原样；
   - **视觉标准**：禁用浓重红底横幅与满屏促销大按钮。统一采用 **纯白主体 + `1.5px` 柔和五彩慢速流转细边（`auroraBorderSpin 12s`） + 封面 3 层极淡五彩丝绸径向光晕漂移（`auroraDriftA/B/C`） + 卡片 `3px` 轻柔呼吸浮起（`auroraCardFloat 6.4s`，悬停立即暂停并稳定抬升）**；封面右上角只放 1 枚极简细边白底胶囊（如 `含配套课 · ¥9.9` / `含整合包 · ¥9.9`），底栏左侧放五彩小圆点 + `¥0 / ¥9.9` 对照价，右侧保持清爽 `查看与下载 →`；
   - **技术约束**：零 `backdrop-filter`，完整保留 `@media (prefers-reduced-motion: reduce)` 降级，与同行普通卡片保持严格等高且手机端封面标签与主标题 0 重叠；完整技能见 `skills/comfyui99-paid-card-ui/SKILL.md`。

---

## 2. 本次定型涉及的纯前端文件（`D:\网站\comfyui99-repository\dist\`）

| 文件 | 状态 | 作用说明 |
| :--- | :--- | :--- |
| `dist/index.html` | 修改 | 顶部精简为 `工作流 / 导演台 / AI应用` 三按钮并接入前端样式与缓存版本号 |
| `dist/app.js` | 修改 | 聚合「导演台」页、渲染「AI应用」展示页与视频教学区、自动识别付费/配套卡片 `.card--aurora`、渲染双卡详情 `.hq-*`、向三入口同步动态数据、预留隐藏分类 `AI应用技能` |
| `dist/workflow-selector.js` | 修改 | 三按钮统一的 `232px` 紧凑竖排下拉直选、单开互斥、电脑直点跳页与手机轻触展开 |
| `dist/ui-polish.css` | 新增 | 首页居中与贴底页脚、统一精简下拉样式、「AI应用」双卡转化页、`.card--aurora` 极简五彩流光飘动卡片、`.hq-*` 双卡详情页、移动端零溢出修正 |
| `dist/ui-polish.js` | 新增 | 轻量交互润色脚本 |
| `dist/ai-apps.json` | 新增 | 纯前端「AI应用」配置文件（当前已上线 `SeedTTS 3`、`HappyWan`） |
| `dist/plugin-bundles.json` | 新增 | 付费/配套双卡详情配置（当前已上线 `H3高质量导演台（低显存加速版）`、`Tela 超级加速导演台`、`H3多参工作流`） |
| `dist/wechat-login.css` | 修改 | 登录与账号菜单视觉细节优化 |
| `dist/account-library.css` | 修改 | 账号收藏/订单/资源列表对齐，及 `.order-qr iframe` `224×224` 无内框防滚动条二维码规范 |

> **改前备份目录**（仅本机）：`D:\网站\ui-previews\2026-12-07-backup-before-polish\`

---

## 3. 以后上新「AI 应用」极简发料模板（发给 AI 即可自动改好）

每次要上新一个 AI 网站（可选配收费技能与教学视频），直接发以下几行大白话即可：

```text
【上新 AI 应用】
- 应用名称：
- 官网链接：
- 所属分类：（如：语音合成 / 视频生成 / 图像生成）
- 官网标签：（不填默认「官网入口」，实测后再决定要不要标「免费可用 / 每日额度」）
- 一句话介绍：
- 配套技能（不卖技能可整块留空，页面自动只展示官网卡片）：
  - 技能名称：
  - 现价 / 原价：（如：9.9 / 19）
  - 卖点（2~3 条大白话）：
- 视频教学链接（没录完可先空着，前端自动显示「录制中」）：
  - B站：
  - 抖音：
  - 小红书：
```

### `dist/ai-apps.json` 字段速查

```json
{
  "id": "seedtts3",
  "name": "SeedTTS 3",
  "shortDesc": "在线 AI 语音合成与声音克隆",
  "url": "https://seedtts3.org/zh#workspace",
  "category": "语音合成",
  "description": "在线 AI 语音合成与声音克隆工作台，支持多语种与情绪控制。",
  "siteTag": "官网入口",
  "siteCta": "进入官方网站 ↗",
  "freeNote": "第三方官方在线工具，点击下方直接访问官方网站。",
  "freePros": ["点击直达官方网站工作台", "支持在线语音合成与声音克隆"],
  "freeCons": ["不含口播语气与分段情绪控制模板"],
  "badge": "S3",
  "color": "#3155f5",
  "skill": {
    "title": "SeedTTS 3 配套技能",
    "description": "站长实战打磨的提示词与配套技能包，导入即用。",
    "priceCents": 990,
    "originalPriceCents": 1900,
    "promoLabel": "限时早鸟特惠",
    "valueTip": "不到一杯奶茶钱，直接拿走全套实测可用技能",
    "highlights": ["核心卖点 1", "核心卖点 2", "支付宝付款秒解锁夸克网盘，订单永久可复领"],
    "purchaseId": "",
    "resourceId": ""
  },
  "tutorials": {
    "summary": "先看实战演示：官网实操 + 配套技能出片效果",
    "bilibili": "",
    "douyin": "",
    "xiaohongshu": ""
  }
}
```

---

## 4. 支付宝付款 + 夸克网盘自动解锁对接协议（零后端改代码）

- 前端转化按钮已内置钩子：当 `dist/ai-apps.json` 中某条目的 `skill.purchaseId` 填入有效的 **16 位十六进制商品 ID** 后，按钮自动渲染为 `data-purchase-workflow="<16位ID>"`，直接复用到线上 `dist/login-preview.js` 的支付宝扫码（PC）/ WAP（手机）下单、轮询与「我的订单」夸克网盘自动解锁链路。
- 当 `purchaseId` 留空时，点击会温和弹出预览说明窗，不会报错或跳坏链。
- `dist/app.js` 已把分类名 **`AI应用技能`** 设为隐藏过滤类：后端（GPT/Codex 侧）在服务器 `private/quark-links.json` 与资源目录注册配套技能商品时，把分类设为 `"AI应用技能"`，即可保证该商品只从「AI应用」页购买，**绝不串进「工作流」或「导演台」列表**。

---

## 5. 每次前端改动后的必跑验收清单

```powershell
# 1. JS 语法与 JSON 格式校验
node --check dist\app.js; node --check dist\workflow-selector.js
node -e "JSON.parse(require('fs').readFileSync('dist/ai-apps.json','utf8')); console.log('JSON_OK')"

# 2. 全套 31 项自动化测试 + 桌面/移动端订单弹窗回归
node --test login-submit.test.cjs login-preferences.test.cjs workflow-checkout.test.cjs workflow-delivery.test.cjs workflow-trial.test.cjs
node check-order-dialog.cjs
```
