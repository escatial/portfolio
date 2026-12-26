# 本地验收记录 — escatial 个人作品集站

- 日期：2026-12-24
- 验收对象：`feature/portfolio-site` 分支，HEAD `2f03592`
- 预览地址：`http://localhost:4173/portfolio/`（`vite preview`，`base = /portfolio/`）
- 验收方式：CDP（Chrome 159 headless，`Emulation.setDeviceMetricsOverride` 精确设定视口）+ DOM 查询 + 产物扫描

## 1. 构建与断言

| 项 | 命令 | 结果 |
|---|---|---|
| 类型检查 | `npm run typecheck` | 通过（exit 0） |
| 单元/数据测试 | `npm test` | **32 passed / 3 files**（`merge.test.ts` 14 + `content.test.ts` 11 + `assert-no-private.test.mjs` 7） |
| 生产构建 | `npm run build` | 通过，`dist/index.html` 0.61 kB、CSS 14.43 kB、JS 185.23 kB（gzip 65.08 kB） |
| 泄漏断言 | `node scripts/assert-no-private.mjs` | `assert-no-private: 通过，dist/ 未命中任何禁止内容（扫描 4 个顶层条目）` |

## 2. 双视口布局

| 视口 | `innerWidth` | `documentElement.scrollWidth` | 横向溢出元素 | 结论 |
|---|---|---|---|---|
| 390 × 844（移动） | 390 | 390 | **0** | 无横向滚动，文字与标签正常换行 |
| 1440 × 900（桌面） | 1440 | 1425 | **0** | 无横向溢出（1425 为滚动条宽度） |

逐屏结论（1440×900）：

- **S1 Hero**：首屏内可见 `escatial` 大标题、`AI 应用工程师 / 全栈开发` 眉标、两个 CTA（看精选项目 / 联系我）与 12 个技术标签，无遮挡。
- **S2 能力概览**：两列网格对齐。
- **S3 精选项目**：标题「八个能直接上手用的东西」与实际 8 张卡片一致；左栏痛点/方案/结果与右栏「界面截图」分栏不重叠；无真实截图的项目显示「该项目暂未提供界面截图」占位，不伪造图件。
- **S4 私有项目**：4 张卡片（发票 OCR / Excel 绘图插件 / 教案助手 / 控制模型工作台（本地原型））；DOM 中 `#private a` = **0**，即没有任何指向仓库的链接；4 张图件全部渲染（`invoice-ocr/architecture.webp` + `simulink-workbench/{work,ai,library-mobile}.webp`），`naturalWidth` 均 > 0。
- **S5 项目归档**：「原创与实践 · 13」网格对齐；点开「收录与参考 · 32」后统计到 **「收录」角标 32 个**、**上游链接 32 条**，且每条上游都是真实 `<a href="https://github.com/owner/repo">`（样例 `HKUDS/Game-Anything`、`VoltAgent/awesome-design-md`、`XiaomingX/ai-money-maker-handbook`）。
- **S6 持续输出**：四张卡片两列对齐。
- **S7 联系方式 + 页脚**：GitHub 与邮箱两个通道完整，页脚「escatial · AI 应用工程师 / 全栈开发」与「本页由 Vite + React + Tailwind 构建」正常渲染。

移动视口（390×844）复核：Hero 文字正常折行、技术标签自动换行、精选与私有项目卡片单列堆叠、按钮可点、无横向滚动。

## 3. 外链可达性

从 `dist/index.html` + `dist/assets/*.js` 抽取全部 `https://github.com/...` 链接，去重后 **55 条**，并发 HEAD 请求逐条检查：

```
unique github urls: 55
all reachable
```

异常 0 条（含 fork 上游链接）。

## 4. 内容与归属核验（真实浏览器 DOM）

| 约束 | 实测 |
|---|---|
| 主角身份只允许 `escatial` | `document.body.innerText` 正则 `/maojiebc\|马甲实战/` → `false` |
| Hero 展示 `escatial` + `AI 应用工程师 / 全栈开发` | 标题 `escatial · AI 应用工程师 / 全栈开发`，眉标与页脚一致 |
| S4 不渲染任何仓库链接 | `#private a` → `[]` |
| 归属唯一：发票 OCR / Excel 绘图插件 只在 S4 | 页面文本中各出现 1 次，均在 `#private` 内 |
| fork 必须有「收录」角标 + 上游链接 | 角标 32 / 上游链接 32，一一对应 |
| 精选数量与标题「八个」一致 | `#featured h3` = 8 个，与 `featuredProjects()` 返回值一致 |
| 私有项目数量 | `#private h3` = 4 个 |

## 5. 验收过程中发现并修复的问题

| # | 问题 | 处理 |
|---|---|---|
| 1 | 精选卡片「S3 第 2 张」文案 / 链接 / 图件指向三个不同的东西 | Task 10 修复轮：公开仓库卡片如实描述仓库且不带图，本机原型作为第 4 个私有项目进入 S4 |
| 2 | 私有项目 `控制模型工作台` 技术栈含 `SSH 隧道`、`TypeScript`，原型里根本不存在（纯 ESM JS，唯一依赖 Ajv） | 按原型真实依赖改为 `Node.js 22 / Ajv · JSON Schema 校验 / SVG 连线图生成 / MATLAB 脚本生成` |
| 3 | `Point Draw` 与 `教案助手` 技术栈都宣称 `TypeScript`，两者前端均为纯 JS | 改为 `Vue 3 / Vite / Tailwind CSS` 与 `FastAPI / Vue 3 / Vite` |
| 4 | `PrivateShowcase` 只渲染 `p.shots[0]`，另两张图进了 dist 却无引用 | 改为遍历 `p.shots` 渲染全部图件 |
| 5 | 技术栈失实缺少回归保护 | `src/data/content.test.ts` 增加技术栈锁定断言（用例 21 → 32） |

## 6. 验收结论

**通过。** 构建、断言、双视口布局、外链可达性、内容归属五项均无遗留问题；期间发现的技术栈失实与图件归属错配已在验收前修复并复审通过。

## 7. 线上部署与核验（Task 12）

- **线上地址**：https://escatial.github.io/portfolio/
- **仓库**：`https://github.com/escatial/portfolio`（public），`main` 分支合并提交 `01e735d`
- **部署方式**：GitHub Actions 工作流 `.github/workflows/deploy.yml`（`configure-pages@v5` + `upload-pages-artifact@v3` + `deploy-pages@v4`），Pages 来源设为 **GitHub Actions**（`build_type=workflow`）
- **流水线状态**：run `51601223172` —— `success`，耗时 49 秒
- **部署时间**：2026-12-24 22:07（UTC+8）

> 计划原文 Step 4 写的是把 Pages 来源设为 `gh-pages` 分支，但同一份计划里的工作流 YAML 用的是 `deploy-pages@v4`（GitHub Actions 源），两者不能共存。实现按工作流 YAML 走 `build_type=workflow`，`gh-pages` 分支不再需要。

### 线上核验结果（首次部署，run `51601223172`）

| 项 | 结果 |
|---|---|
| 首页 HTML | 200，`content-type: text/html` |
| `/portfolio/assets/index-*.js` | 200，`application/javascript; charset=utf-8`，65,489 B（gzip） |
| `/portfolio/assets/index-*.css` | 200，`text/css; charset=utf-8`，3,620 B（gzip） |
| `/portfolio/favicon.svg` | 200 |
| 4 张图件 `/portfolio/shots/**` | 全部 200，`image/png`，字节数与本地一致（173,862 / 66,412 / 46,792 / 42,677） |
| 图件真实绘制 | 线上滚动到 S4 后，`invoice-ocr/architecture.png` 的 `naturalWidth = 2048`（已解码绘制），截图 `live-private-imaged.png` 可见 |
| 渲染完整性 | 连续 3 次加载：**3/3 完整渲染**（`readyState=complete`，`#root` 有子节点，正文 7,550 字符） |
| 精选项目 | `#featured h3` = **8** |
| 私有项目 | `#private h3` = **4**，`#private a[href]` = **0**（无任何仓库链接） |
| 禁用内容 | `maojiebc` / `马甲实战` 在正文中 0 命中 |

## 8. 体积优化（Task 12 后续，用户裁定「先做体积优化」）

| 改动 | 之前 | 之后 |
|---|---|---|
| 图件格式 | PNG × 4，合计 **322 KiB**（329,743 B） | **WebP q=0.78** × 4，合计 **153 KiB**（156,246 B）（↓53%） |
| 首屏阻塞请求数 | HTML + CSS + JS = 3 次 | **1 次**（JS/CSS 内联进 HTML；另有 1 个不阻塞渲染的 favicon 请求） |
| `dist/index.html` | 0.62 KB | **209.6 kB**（**gzip 69.2 kB**） |
| 首屏总字节 | 69 KB（JS+CSS，gzip） | 69 KB（gzip，单请求） |
| 图件字节 | 322 KiB | 153 KiB |

实现要点：

- 源 PNG 移到 `assets/shots-src/`（不进构建产物），`scripts/png-to-webp.mjs` 用无头浏览器 canvas 转码，**不引入 sharp 等原生依赖**；四张图逐张目视复核，架构图的小字与界面文字在 q=0.78 下仍清晰可读。复审在独立副本上重跑该脚本，4 张产物的 SHA-256 与仓库版本**逐一相同**，可复现。
- `scripts/inline-assets.mjs` 在 `vite build` 之后把 JS / CSS 内联进 `dist/index.html`，并删除已内联的产物文件；`</script` / `</style` 会转义，防止提前闭合标签。内联后 `dist/` 只剩 `index.html` + `favicon.svg` + 4 张 WebP。
- 泄漏断言不受影响：`.html` 在扫描的文本扩展名里，内联后整份 bundle 都在 `index.html` 内，扫描覆盖范围反而变大。复审注入 `maojiebc` 与私有仓库 URL 做反向验证，两次都被断言拦下并 exit 1。
- 测试从 **32** 条增加到 **45** 条（新增 `scripts/sync-projects.test.mjs` 6 条、`scripts/inline-assets.test.mjs` 7 条）。

优化后本地复核（真实浏览器 DOM）：Hero 正常、精选 8、私有 4、`#private a[href]` = 0、收录角标 32 / 上游链接 32、`architecture.webp` 的 `naturalWidth = 2048`、390 与 1440 视口横向溢出均为 0。

### 优化后线上复核（run `51607230332`）

| 项 | 结果 |
|---|---|
| 首页 HTML | 200，200,157 B，**含内联 module 脚本与 `<style>`**，不再引用外链 `assets/` |
| `/portfolio/favicon.svg` | 200 |
| 4 张图件 `/portfolio/shots/**/*.webp` | 全部 200，`image/webp`，字节数与本地一致（68,174 / 34,616 / 27,542 / 25,914） |
| 旧 PNG 路径 `/portfolio/shots/**/*.png` | 404（已由 WebP 取代） |
| 渲染完整性 | 连续 2 次加载：**2/2 完整渲染**（`readyState=complete`，正文 7,550 字符） |
| 精选 / 私有 | 精选 8；私有 4；`#private a[href]` = 0 |
| 禁用内容 | `maojiebc` / `马甲实战` 0 命中 |
| 图件绘制 | 线上滚动到 S4，`architecture.webp` 的 `naturalWidth = 2048`（截图 `live2-private.png` 可见） |

## 9. 已知问题：从本机网络访问 GitHub Pages 很慢（站点本身无问题）

核验过程中曾出现「线上白屏」，排查结论是**链路问题，不是站点缺陷**：

- 本机 DNS 把 `escatial.github.io` 解析到 `198.18.0.73`（TUN 假 IP 代理），且系统代理为 `127.0.0.1:7890`。
- 绕过假 IP 直连 GitHub Pages 的 4 个边缘 IP（185.199.108–111.153），**65 KB 的 JS 仍需 18.9–32.5 秒**（TLS 握手就要 1.3–3.4 秒），而 482 B 的 HTML 只需 2.3 秒。
- 页面内 `fetch()` 实测四张图件均返回 200 且字节完整，但耗时 19.5 s（42 KB）/ 40.5 s（174 KB）/ 46.8 s（47 KB）/ 49.2 s（66 KB）；转成 WebP 后同一路径降为 5.8–29.0 s。
- 页面在等待足够长时间后 3/3 完整渲染；同一 JS 在页面内 `fetch()` 立即拿到 200 与完整 65,489 B 响应体。
- 即：**大响应体在当前网络路径上被拖到 20–50 秒**，浏览器在脚本下载完成前呈空白，超过 8 秒的探测窗口就会误判为「站点坏了」。
- 优化后线上 HTML 单请求 209.6 kB（gzip 69.2 kB）耗时 26.6 s —— 瓶颈是链路吞吐（约 3 KB/s），不是请求次数，所以内联主要省下的是一次握手与往返。

> **口径说明**：本次所有测速都经过本机 TUN 代理（DNS 假 IP + `127.0.0.1:7890`），`--resolve` 只绕过了 DNS、没有绕过 TUN 隧道，因此**不能**据此断言「所有国内访客都会这么慢」。能确定的是：从这台机器的网络路径访问 GitHub Pages，大响应体非常慢。

对求职场景的影响：从当前网络路径打开，首屏可能需要 20 秒以上才出现内容。已做体积优化（首屏 1 次请求 + 图件减半）；若仍嫌慢，剩下的选项是换国内静态托管/CDN —— 涉及账号与费用，需要单独决定。

## 10. 补真实界面图 + 版式调整（用户反馈「展示太差劲」后的整改）

### 问题诊断

上一版站点有两个硬伤：**没有证据**（8 个精选项目右栏全是同一句「该项目暂未提供界面截图」，全站真正有画面的只有私有项目区）与**没有辨识度**（纯黑底 + 卡片网格 + 到处等宽小字，是最常见的深色模板；7 个区块节奏完全一致）。

### 整改内容

| 项 | 之前 | 之后 |
|---|---|---|
| 精选项目配图 | 0 / 8（统一空占位） | **7 / 8** 有真实运行截图；仅文档型仓库 `agent-skills` 用「仓库事实」面板 |
| 图件总量 | 4 张 WebP（153 KiB） | **18 张 WebP**（源 PNG 存 `assets/shots-src/`），页面引用与产物数量一致，无孤儿图 |
| 精选卡图文比 | 文本 7 / 图 5 | 文本 5 / 图 7，图片可点开原图 |
| 空占位文案 | 「该项目暂未提供界面截图」 | 「仓库事实（未附界面截图）」+ 主语言 / 最近提交 / Star 三项可核对数据 |
| Hero | 姓名 + 简介 + 技术栈标签 | 增加**实时统计条**（公开原创仓库 / 精选项目 / 真实运行截图 / 收录项目），数字由 `projects` 实时算出 |
| 区块顺序 | 能力概览 → 精选项目 | **精选项目 → 能力概览**（先给证据，再讲能力） |
| 能力概览 / 持续输出 | 与其他区块同款卡片网格 | 改为无边框四栏编号列 / 左侧细线列表，视觉重量下调 |

### 截图是怎么来的（全部本机跑起来拍的）

| 项目 | 来源 | 拍到的界面 |
|---|---|---|
| 文献综述 Agent | `E:\code\个人开发项目\文献综述agent`（前端 5174 + 后端） | 综述写作入口、文献池 126 条、统一检索三库进度 |
| Simulink 文档驱动建模助手 | 从 GitHub 浅克隆公开仓库 `escatial/simulink-tool`，`npm install` + `pip install -r requirements.txt` 后本地起前后端 | 上传需求文档 → 解析 → 草稿方案，结构预览画出抽到的模块、模块清单与仿真配置建议 |
| Prompt Sidebar | `E:\code\个人开发项目\BrowserPlugin`，用 CDP `Extensions.loadUnpacked` 加载**真实扩展**，走项目自带的「未配置后端 → 本地管理员模式」降级路径 | 侧边栏 22 条提示词、搜索态、编辑弹窗 |
| 核心期刊核查 | `E:\code\个人开发项目\_archive\core journal` | 检测主界面、结果详情、名单管理弹窗 |
| Point Draw | `E:\code\个人开发项目\_archive\point_drad`（5180） | 三条曲线的坐标画布与合并坐标表 |
| AI 学习法 Playbook | 线上站 `https://escatial.github.io/ai-learning-playbook/` | 交互式手册首屏 |
| MinerU DocParser | `E:\code\个人开发项目\_archive\文档解析`（5173） | 上传与解析选项界面（云端 MinerU 无 token，解析结果页 401，故只取真实的上传界面） |

拍摄工具：`shots/capture-app2.mjs`（CDP 脚本，支持点击文字 / 坐标点击画布 / 填表 / 上传文件 / 滚动 / 多图截图，JS 弹窗自动确认，结束时 `process.exit(0)` 避免常驻）。应用自带的 `alert()` / `confirm()` 会阻塞渲染进程，必须在同一 session 里 `Page.handleJavaScriptDialog` 处理掉。

### 需要用户知情的两处「取材」边界

1. **文献综述 Agent 的三张图里含真实研究内容**：研究主题是本人未公开的课题「"全产业链"目标下 Z 公司海上油气外输作业协调策略研究」，文献池是该课题下 126 条知网题录。图是真的，但属于本人未发表材料；如不希望公开展示，可换成空白状态或打码版本。
2. **两处是「真实运行 + 非生产配置」**：
   - Simulink 建模助手的截图用的是一份**代理为拍摄自拟的示例需求文档**（直流电机速度控制），走的是公开仓库自己的本地回退抽取规则；应用、解析链路、模块与仿真配置建议都是真实产物，但输入不是用户的真实需求文档。
   - Prompt Sidebar 走的是项目**自带的「未配置后端 → 本地管理员模式」**（仓库的 `dist/` 烤了线上 API 地址，直接加载只会看到登录页），因此截图来自仓库外的一份本地模式构建；提示词内容是仓库自带的 `prompt.md` 样例数据（22 条），未做任何 stub。

### 回归保护

- 测试从 **45** 条增加到 **53** 条，新增断言：图件文件必须真实存在于 `public/` 下、图件只能是 WebP、公开仓库的图不得引用私有原型目录、除文档型 `agent-skills` 外精选项目都必须有界面图。
- 原有「公开仓库 simulink-tool 不挂图件（原型图归私有项目）」那条断言被**升级**为更强的不变式：`simulink-tool` 的图必须来自 `shots/simulink-tool/`，且任何公开项目的图都不得引用 `shots/simulink-workbench/`。这次挂的是公开仓库自己跑起来的界面，与私有原型无关。

### 本轮复核（run `51696272833`，线上）

| 项 | 结果 |
|---|---|
| 首页 HTML | 200，218,412 B，含内联 module 脚本与 `<style>` |
| 抽查图件 7 张 | 全部 200 `image/webp`（23,272 / 28,116 / 34,190 / 34,274 / 16,762 / 31,008 / 32,174 B） |
| 线上渲染 | Hero 统计条显示「18 张真实运行截图」，正文渲染完整 |
| 双视口横向溢出 | 390 与 1440 均为 0 |
| 泄漏断言 | `dist/` 扫描通过，私有仓库 URL 与 `maojiebc` 0 命中 |

## 11. 视觉重做（用户回复「要」，授权由编排者定方向）

方向定为**深色底 · 编辑部版式**：保留深色（真实界面截图以浅色 UI 为主，深底对比更好），重做配色、字体阶梯、区块节奏与栅格。

| 项 | 之前 | 之后 |
|---|---|---|
| 强调色 | 青绿 `#38e0c0`（最常见的深色模板色） | **琥珀 `#DFA64B`**，只用于 eyebrow、序号、CTA 与左侧标尺线 |
| 背景 | 纯色 `#0b0d12` | `#0b0c11` + 72px 极淡网格 + 顶部暖光径向渐变（`background-attachment: fixed`） |
| 分区标题 | 居左 eyebrow + h2 | 顶部细线 + eyebrow 左侧、区号右侧（`02 / 07`）+ 收紧字距的大标题（`.display`） |
| Hero | 姓名 + 简介 + 一排胶囊技术标签 | 顶部三栏 mono 信息条 → 超大姓名 → 大号 headline → 左文案右统计表（带细线）→ 底部一行 `·` 分隔的技术串 |
| 精选项目卡 | 文本 5 / 图 7，胶囊标签 | 文本 5 / 图 7，**大号幽灵序号**（`01`–`08`）、方案项改为短横线列表、「结果」改为左侧琥珀标尺线而非方框 |
| 归档区 | 统一卡片网格（最像模板的一段） | **一行式条目**：名称 / 一句话 / 元信息三栏，细线分隔，悬停整行高亮 |
| 私有项目区 | 圆角卡片 | 去卡片化：顶部细线 + 大标题 + 左标尺「结果」 |
| 能力概览 | 卡片网格 | 四栏编号列，序号用琥珀 |
| 持续输出 | 卡片网格 | 两栏顶部细线 + 编号 |
| 联系方式 | 两张卡片 | 大字行式条目（标签 + 值 + 箭头），邮件与 GitHub 平铺 |

- 版式改动全部落在 `src/index.css`（新增 `.display` / `.row-link`、新底纹）、`tailwind.config.js`（色板、字距）与各 section 组件；**数据层、文案、图件、断言脚本一律未动**，因此 53 条测试全部仍然通过（只改了渲染层）。
- 复核：本地 390 与 1440 双视口横向溢出均为 0；归档条目行数与改造前一致（原创 13 + 收录 32），fork 角标与上游链接渲染逻辑未变。

### 复审发现并修复的回归：嵌套 `<a>`

归档行重写时，上游链接一度被放回仓库链接的 `<a>` **内部**（嵌套 `<a>`，无效 HTML，且上游链接无法独立点击）—— 这正是早期最严重那轮的修复点，属于把老 bug 带回来。已修复：上游行改为仓库 `</a>` 之后的兄弟节点。

- 新增 `src/components/ProjectCard.test.ts`（3 条源码级不变式）：上游链接必须渲染在仓库 `</a>` 之后、上游必须是独立 `<a>` 且指向第三方 `owner/repo`、fork 行必须带「收录」角标。测试从 53 条增加到 **56 条**。
- 浏览器实测（本地与线上同一套断言）：`#archive a a` 嵌套链接 **0**；归档行 45（原创 13 + 收录 32）；「收录」角标 32；归档区 GitHub 链接 77（45 个仓库 + 32 个上游）；`#private a[href]` = 0；精选 8 篇、图 14 张；390 与 1440 视口横向溢出 0。
- 修复提交 `9aab104`，部署 run 成功；线上复核时需带缓存穿透参数（`?v=9aab104`），否则读到的是浏览器缓存里的旧 bundle（曾因此误判线上仍有 32 处嵌套）。

### 线上复核（视觉重做 + 链接修复）

| 项 | 结果 |
|---|---|
| 首页 HTML | 200，220,481 B，含内联 module 脚本与 `<style>` |
| 抽查图件 | 3 张全部 200 `image/webp`（23,272 / 28,116 / 34,190 B） |
| 线上 DOM | 嵌套 `<a>` 0；归档 45 行 / 收录角标 32 / 上游链接 32；S4 链接 0；精选 8 篇 |
| 线上双视口 | 1440 与 390 截图均渲染完整，横向溢出 0 |

## 附：截图与脚本位置

截图与 CDP 脚本在 `.superpowers/sdd/2026-12-24-portfolio-site/shots/`（该目录被 `.gitignore` 忽略，不进版本库）：

- `cdp-mobile.png` / `cdp-desktop.png` —— 双视口首屏
- `sec-featured-desktop.png` —— S3 精选区
- `sec-private-desktop.png` / `sec-private-mobile.png` —— S4 私有项目区（含图件）
- `sec-archive-desktop.png` —— S5 归档区（原创）
- `sec-forks-desktop.png` —— S5 归档区（收录，含角标与上游链接）
- `sec-contact-desktop.png` / `sec-footer-desktop.png` —— S6 / S7 与页脚

本轮新增（真实界面图取证）：

- `capture-app2.mjs` —— 通用截图脚本（动作脚本驱动），`actions-*.json` 为各应用的拍摄动作
- `raw/<项目>/` —— 各项目本机跑起来的原始截图（PNG）
- `raw/site2/`、`raw/site3/`、`raw/site4/`、`raw/mobile2/` —— 整改后本地预览的整站截图（首屏 / 精选区 / 各区块 / 移动端）
- `raw/live3/` —— 线上首屏核验
