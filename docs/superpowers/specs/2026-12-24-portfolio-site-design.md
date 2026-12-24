# 个人作品集单页站 · 设计文档

- 日期：2026-12-24
- 状态：**已批准**（用户审阅通过 2026-12-24）
- 仓库：`E:\code\个人开发项目\portfolio`（新建）
- 主角身份：GitHub `escatial`（**不使用** `maojiebc` 账号及其马甲实战系列）
- 展示名：`escatial`；目标岗位行：**AI 应用工程师 / 全栈开发**

---

## 1. 背景与目标

用户 `escatial` 在 GitHub 上有 21 个**原创公开**仓库、23 个私有仓库、32 个 fork 仓库。目前没有任何面向人的展示页面，招聘方只能逐个翻仓库，且多数仓库无描述、无 star。

**目标**：构建一个面向**求职 / 接单**的静态作品集站，让一个招聘方在 60 秒内判断出"这个人能做什么、能交付什么"。

**非目标**：不做博客、不做登录、不做后台、不做评论区、不做多语言、不做简历 PDF 下载。

## 2. 受众与成功标准

**受众**：技术招聘方、潜在接单客户、同行开发者。

**成功标准**（可验证）：

1. `npm run build` 产出纯静态文件（`dist/`），无后端依赖、无运行时网络请求（除外链图标）。
2. 本地预览在 1440×900 与 390×844 两个断点下无横向滚动、无文字溢出、无布局塌陷。
3. 页面所有指向 GitHub 仓库的链接均可访问（404 数为 0）。
4. 构建产物中不出现任何私有仓库名称、私有仓库 URL、以及下文列出的敏感标识符。
5. Hero 区块在 1440×900 下高度不超过视口高度的 85%，两个 CTA 在首屏内可见，无需滚动才能发现。
6. Hero 明确展示展示名与目标岗位，招聘方无需点开链接即可知道"这是谁、应聘什么"。

## 3. 信息架构

单页长滚动，7 个区块，自上而下：

| # | 区块 | 职责 |
|---|---|---|
| S1 | Hero | 昵称 `escatial` + 目标岗位行 + 一句话定位 + 两个 CTA（看精选项目 / 联系我）+ 技术栈标签行 |
| S2 | 能力概览 | 4 张能力卡 + 技术栈标签云（技术栈只取页面上已出现项目的真实依赖） |
| S3 | 精选项目 | 8 个旗舰项目（**全部为公开原创仓库**），每个一个完整区块：痛点 → 方案 → 技术栈 → 图 → 可量化结果 → 链接 |
| S4 | 私有项目 | 3 个仓库私有但内容强的项目：截图 + 文字，**不提供仓库链接**，标注"私有项目 · 可私下演示" |
| S5 | 项目归档 | 全量网格，两个分栏：**原创与实践**（公开原创仓库）/ **收录与参考**（fork，必带"收录"角标与上游链接） |
| S6 | 持续输出 | 从本地学习资料提炼的学习路线与产出习惯，体现长期投入 |
| S7 | 联系方式 | GitHub 主页 + 邮箱（`an2941440346@163.com`，取自本仓库 git 配置） |

**为什么单页**：招聘方 60 秒扫完，叙事连贯；区块内部结构化，将来要拆多页只需把区块抽成路由。

## 4. 内容模型

### 4.1 分层规则

每个项目条目必须带一个 `tier` 字段，取值与规则如下：

| tier | 含义 | 展示方式 | 仓库链接 |
|---|---|---|---|
| `original` | 非 fork 且 public 的原创仓库 | 精选区或归档区 | 链接 GitHub |
| `fork` | fork 的仓库 | 归档区"收录"分栏，带「收录」角标 | 链接 GitHub **并**标注上游 `owner/repo` |
| `private-showcase` | 仓库私有，但内容可公开描述 | S4 私有项目区 | **不提供链接**，标注"可私下演示" |
| `private-hidden` | 禁止出现 | 不渲染、不提及名称 | 无 |

### 4.2 `private-hidden` 排除清单（硬性）

以下名称**不得出现在页面任何位置**（含 HTML、JS bundle、注释、aria-label、图片 alt）：

```
税务rea · 税务局 · workTool · aggregation
LeetCode · llm_rag · LLM-Invocation-and-Deployment · library-system
Reinforcement-Learning · langchain-v0.3 · Paper-reproduction · mathtool
OpenCV · mathematics-modeling · NLP-Hands-on-learning · data_analysis
operations-research · paper_support_skills · learning-notes · AIblog
```

> 注意：`ExcelDrawPlugin` 与 `Lesson-Plan-Generation` 属于 `private-showcase`（可展示），**不在**排除清单内。

### 4.3 项目条目字段

```ts
type Tier = 'original' | 'fork' | 'private-showcase' | 'private-hidden'

interface Project {
  slug: string            // URL 锚点与图片目录名，唯一
  name: string            // 展示名
  repo?: string           // 本人仓库 owner/repo（fork 也指向本人 fork）
  upstream?: string       // 仅 fork 有效：上游 owner/repo
  tier: Tier
  tagline: string         // 一句话，≤ 30 字
  category: string        // 学术写作 / 工程工具 / AI 平台 / 数据 / 插件 / 游戏 / 学习笔记
  lang?: string
  stars?: number
  pushedAt?: string
  problem?: string        // 精选区专用：痛点
  solution?: string[]     // 精选区专用：方案要点，3-5 条
  stack?: string[]        // 精选区专用：技术栈
  result?: string         // 精选区专用：可量化结果
  shots?: Shot[]          // 图件
  featured: boolean       // 是否进 S3
  featuredOrder?: number
}

interface Shot {
  src: string             // 相对 public/ 的路径
  alt: string
  caption?: string
  width?: number
  height?: number
}
```

### 4.4 精选项目清单（8 个，按对招聘方说服力排序）

| 序 | 项目 | tier | tier 依据 | 核心叙事 |
|---|---|---|---|---|
| 1 | 文献综述 Agent | original | `escatial/literature` | 学术写作全链路工具。7 节点事件驱动流式生成 + 可续传事件流（凭 job_id 全量重放）+ QA 软门禁。FastAPI/SQLAlchemy/SQLite + Vue3/TS/Element Plus/Vite/SSE。**后端 846 个 pytest**；交付保障层逐条对住 41 处锚点泄漏、章节乱序、整章缺失、QA 未送达四类缺陷 |
| 2 | Simulink 文档驱动建模助手 | original | `escatial/simulink-tool` | 文档驱动建模方案生成器。DOCX / PDF / Markdown 需求文档 → 模块清单、参数表、连线表、结构图 + Markdown/JSON/CSV 方案包；自动抽取内容保留证据 ID 与待确认项，服务端校验 JSON Schema、证据 ID、参数状态与连接关系。React+TS+Vite / FastAPI+SQLAlchemy+SQLite / MinerU 适配器（可回退本地解析）/ OpenAI 兼容接口（可关闭用本地规则回退）。**首版不生成 .slx、不启动 MATLAB、不运行仿真** |
| 3 | Prompt Sidebar | original | `escatial/Prompt-Plugin` | Chrome MV3 侧边栏提示词管理 + `{{变量}}` 模板 + Markdown 导入导出 + FastAPI/MySQL 账号与数据同步（后端不可用时保留本地数据，恢复后同步） |
| 4 | 医疗问答知识库 | original | `escatial/Medical-Q-A` | RAG 检索式问答：把专业语料接入可溯源的问答链路 |
| 5 | 问卷结果生成器 | original | `escatial/Questionnaire-Generator` | Vue 3 前端 + Python 后端，开放题/量表数据到可视化结果 |
| 6 | 文档解析 | original | `escatial/DocParsing` | 复杂文档 → LLM 可用 markdown/JSON，含 PaddleOCR 子仓 |
| 7 | 核心期刊核查 | original | `escatial/core-journal` | 论文录用决策刚需，切口小而清晰 |
| 8 | AI 学习法 Playbook | original | `escatial/ai-learning-playbook` | 方法论产品化：7 个用 AI 助手学会新技能的方法 |

**文案基调**（面向求职）：先讲真实痛点，再讲解法与工程取舍，最后给可验证的结果数字。不使用"赋能""闭环""一站式"这类空词堆砌。

### 4.5 私有项目区（4 个，S4）

`发票 OCR` · `Excel 绘图插件` · `教案助手`（`escatial/Lesson-Plan-Generation`，私有）· `控制模型工作台（本地原型）`。每个含：解决什么痛点 / 实现方式 / 界面图 / 交付形态。**不写"可下载""GitHub 链接"等任何指向仓库的措辞**，统一标注"私有项目 · 可私下演示"。

> 归属唯一性：`发票 OCR` 与 `Excel 绘图插件` **只出现在 S4**，不在 S3 精选区重复出现。
>
> **实施期修订（2026-12-24，Task 10 审查发现）**：原先 S3 的第 2 张卡片写着 `仿真助手`（中文描述/模型框图与 MATLAB 脚本生成），链接却指向 `escatial/simulink-tool`，图件又取自本机另一个独立原型 `E:\code\个人开发项目\仿真助手`——三者指向三个不同的东西。核实公开仓库 README 后确认：该仓库实为**文档驱动建模方案生成器**（需求文档 → 建模方案包），与本机原型的技术路线完全不同。修正为：S3 第 2 张卡片改为如实描述公开仓库（去掉图件）；本机原型作为第 4 个私有项目进入 S4，承接三张成品界面图，不提供仓库链接。

> **实施期修订二（2026-12-24，Task 10 复审发现）**：本机原型的真实技术栈为纯 ESM JavaScript（Node.js 22 + Ajv/JSON Schema 校验 + SVG 连线图生成 + MATLAB 脚本生成），**不含 TypeScript，也不含 SSH 隧道**——后者是旧卡片文案臆造出来的依赖。已按原型仓库实际依赖改正私有项目卡片的 stack，并同步修正本节与实现计划里残留的「SSH 隧道」措辞。

### 4.6 归档区

- **原创与实践**（其余 public 非 fork 仓库）：`skills`★2 · `wechat-multiopen` · `ClawCNKI` · `reAHP` · `knowledge` · `knowledge_sharing` · `RAG_shop` · `Cloud_model` · `netshop` · `SIMS` · `Scrapy` · `point_drad` · `Scammer-s-Tavern`
- **收录与参考**（fork）：32 个，每个显示「收录」角标 + 上游 `owner/repo` 链接 + 一句话说明其用途
- 私有仓库（无论用途）**一律不进入归档区**；`private-hidden` 的部分连名称都不出现

归档卡片显示：名称、一句话（缺失则显示分类兜底文案）、语言、star 数、最后更新日期。

> **tagline 取值规则**：上述 10 个仓库在 GitHub 上无 description，其中部分在本地也没有目录（如 `Medical-Q-A`、`RAG_shop`、`Cloud_model`、`netshop`、`SIMS`、`Scrapy`、`Scammer-s-Tavern`、`knowledge`、`knowledge_sharing`、`ClawCNKI`）。因此 tagline 优先取 GitHub README 首段（`GET /repos/escatial/<name>/readme` 解 base64 后取首个标题与首段）；README 也为空时，写一句基于仓库名与语言的准确描述，**不得编造功能细节**。

### 4.7 持续输出区（S6）

素材来自本地 `E:\不断学习\编程技术\资料\商业数据分析-学习资源清单.md`：

- 12 周路线（Excel → 指标体系 → SQL → BI → Python → 统计 → 作品集），体现"每一阶段必须产出可展示成果"的阶段验收观
- 方法论细节：资源链接逐条实测可达性并标注失效/迁移状态，用实测结果替代检索片段
- 本机现状盘点：先核实环境再定路线，不盲目装工具

> 该区只呈现"在学习什么、怎么学、产出什么"。**只使用上述一份清单的内容**；`不断学习` 目录下属于其他账号的素材不进入本页，避免与"主角身份限定为 escatial"冲突。

## 5. 技术架构

### 5.1 技术栈

| 项 | 选择 | 理由 |
|---|---|---|
| 构建 | Vite 5 | 与 `个人知识库v2.0\web` 同栈 |
| 框架 | React 18 + TypeScript 5 | 同上 |
| 样式 | Tailwind CSS 3 | 同上 |
| 路由 | 无 | 单页长滚动，锚点导航用原生 `scroll-behavior` |
| 状态 | React 内置 | 数据量极小，无需状态库 |
| 图标 | `lucide-react` | 线性图标，体积小 |

### 5.2 目录结构

```
portfolio/
├─ docs/superpowers/specs/            # 本设计文档
├─ scripts/
│  └─ sync-projects.mjs               # 拉 GitHub 元数据 → generated json
├─ public/
│  ├─ shots/<slug>/                   # 项目图件
│  └─ favicon.svg
├─ src/
│  ├─ data/
│  │  ├─ repos.generated.json        # 脚本产出，勿手改
│  │  └─ curated.ts                  # 人工层：tier/文案/精选内容/截图
│  ├─ components/                    # 区块与通用组件
│  ├─ sections/                      # S1..S7
│  └─ index.tsx
├─ .github/workflows/deploy.yml       # GitHub Pages
└─ package.json
```

### 5.3 数据管道

`scripts/sync-projects.mjs`：

1. 仅请求 `https://api.github.com`（REST），**不访问任何本地路径**。
2. 优先用 `gh api`（已登录，避免 60 次/小时限流）；`gh` 不可用时回退到匿名 REST。
3. 拉取 `escatial` 名下全部仓库（`GET /users/escatial/repos?per_page=100&type=all`），字段：name、description、language、stargazers_count、pushed_at、fork、html_url、topics、size、archived。**列表接口不返回 `parent`**，需对每个 fork 仓库单独调用 `GET /repos/escatial/<name>` 取 `.parent.full_name` 作为上游。
4. 输出 `src/data/repos.generated.json`。
5. **合并在运行时进行**：`curated.ts` 里的 tier 与文案覆盖 generated 的元数据。generated 中存在但 curated 未定义的仓库，按以下默认规则推断 tier：public 且非 fork → `original`（进归档区）；fork → `fork`（进收录栏并自动取上游）；private → **不展示**。这些默认项在开发期由人工在 `curated.ts` 中逐条确认并补文案，脚本本身不修改 `curated.ts`。

> **安全属性**：脚本不读本地文件系统，因此 `info\服务器-154.217.234.55.md`、`.env`、`.qa-*-token.txt` 在物理上不可能进入产物。构建脚本中另加一条断言：递归扫描 `dist/` 下所有文本文件，若命中 §4.2 清单中的任一标识符，**或**命中 `github.com/escatial/<23 个私有仓库名>` 形式的 URL，则构建失败并打印命中位置。

### 5.4 部署

- 仓库 `escatial/portfolio`，`gh-pages` 分支，GitHub Actions `deploy.yml` 构建并发布。
- 访问地址 `https://escatial.github.io/portfolio/`。已核实：`escatial/escatial.github.io` 用户主页仓库**当前不存在**，因此采用项目子路径部署，无需与已有主页仓库协调。
- 备选：Vercel（若 GitHub Pages 访问在境内有延迟）。

## 6. 图件资产策略

已有可直接复用的资产：

| 项目 | 源文件 | 数量 |
|---|---|---|
| 仿真助手 | `E:\code\个人开发项目\仿真助手\.impeccable\review\final-*.png` | 11 张（desktop / mobile / 320 断点），选 2-3 张 |
| 发票 OCR | `E:\code\个人开发项目\202603\fapiaoOCR\fapiao-ocr-architecture.visual-check.*.png` | 4 张（dark/light × 1440×900 / 2048×1320），选 dark 2048×1320 |

需新生成：

| 项目 | 方法 |
|---|---|
| 文献综述 Agent | 本地启动 backend + frontend，用内置浏览器截取关键界面 |
| Prompt Sidebar | 扩展需真实 Chrome 环境；若不可行，改为用代码块呈现扩展结构与交互流程 |
| 文档解析 / 核心期刊核查 / 医疗问答知识库 / 问卷结果生成器 | 本地启动服务后截图 |
| Excel 绘图插件 | 仅现有 16/32/80 图标；用图标 + 文字描述，不伪造界面截图 |

**兜底规则**：任何拿不到真实图的项目，一律用"痛点 → 方案 → 技术栈 → 结果"的纯文字 + 代码块排版，**绝不生成假界面图**。

图件统一处理：转换为 WebP（质量 82），最大宽 1600px，提供 `width`/`height` 防止布局抖动。

## 7. 视觉规范

- 深色为基调（`#0b0d12` 背景），单一强调色（青绿 `#38e0c0`），中性灰阶三级。
- 字体：中文用系统栈（`PingFang SC` / `Microsoft YaHei`），代码与英文标签用 `JetBrains Mono`。
- 卡片：1px 边框 + 极低透明度底色，hover 时上移 2px 并点亮边框，无阴影堆叠。
- 动效：滚动淡入（IntersectionObserver），尊重 `prefers-reduced-motion`。
- 断点：`sm 640 / md 768 / lg 1024 / xl 1280`，移动端单列，桌面精选区块为 5:7 左右分栏（图左文右交替）。
- 无第三方组件库（仅用 `lucide-react` 图标）、无 Web Font 外链（保证国内访问速度与离线可读）。

## 8. 上线前置项

1. `escatial/point_drad`、`escatial/DocParsing` 各有 1 个本地未推提交 → 先推送。
2. `AIBlog` / `reAHP` / `core-journal` / `paper_support_skills` 四个归档仓库的 git 状态在本机核查时返回 128（疑似 ownership 或仓库结构问题），**未能核实** → 人工确认后再决定是否需要处理；这些仓库多为 `private-hidden` 或仅在归档区出现，风险低。
3. `PROJECTS.md` 台账已补一行 `portfolio`（2026-12-24 已 git 化，设计文档见 docs/superpowers/specs/）。远程仓库待建：`gh repo create escatial/portfolio --public --source . --push`。**注意**：`E:\code\个人开发项目` 本身不是 git 仓库，这行台账改动不会随任何提交生效，需手动保留。
4. 推远程与部署的顺序：先推代码 → 再开 Pages → 页面上线后才算公开。

## 9. 风险与缓解

| 风险 | 缓解 |
|---|---|
| 归档区 fork 条目过多，冲淡原创 | 归档区默认折叠（可展开），默认展开"原创"分栏 |
| 私有项目信息外泄 | S4 只含截图与文字，页面不提供任何仓库 URL；截图入库前逐张检查是否含真实姓名/手机号/账号/服务器地址，发现即打码或弃用 |
| 图件泄露私有项目内部信息 | 截图前逐张检查是否含真实姓名/手机号/账号/服务器地址；发现则打码或弃用 |
| 上游 fork 项目作者误认为被冒用 | 每个 fork 卡片显式标注上游并链接原作者仓库 |
| 归档区 10 个仓库无 description，文案易写成臆测 | tagline 取 GitHub README 首段；README 为空时只描述仓库名与语言可确定的事实，不编造功能 |

## 10. 验收清单

- [ ] `npm run build` 成功，产物为纯静态文件
- [ ] 构建断言通过：`dist/` 中不含 §4.2 任一标识符，也不含 `github.com/escatial/<任一私有仓库名>` 形式的 URL
- [ ] 1440×900 与 390×844 两个视口截图检查：无横向滚动、无溢出、无重叠
- [ ] 所有外链仓库 URL 逐一校验，404 数为 0
- [ ] fork 卡片全部带「收录」角标与上游链接
- [ ] 私有项目区无任何仓库链接，且有"可私下演示"标注
- [ ] `发票 OCR` 与 `Excel 绘图插件` 只出现在 S4，不在 S3 重复
- [ ] 页面无 `maojiebc` 账号的任何仓库链接或品牌名
- [ ] Hero 展示名与目标岗位可见
- [ ] 键盘 Tab 可遍历全部交互元素，焦点样式可见
- [ ] `prefers-reduced-motion` 下无位移动画
