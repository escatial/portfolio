# 个人作品集单页站 · 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个面向求职/接单的纯静态作品集单页站，展示 `escatial` 的 8 个公开精选项目、3 个私有 showcase 项目与全量仓库归档。

**Architecture:** Vite 5 + React 18 + TypeScript + Tailwind 3，单页长滚动 7 区块，无路由无后端。数据分两层：`scripts/sync-projects.mjs` 从 GitHub API 拉元数据生成 `src/data/repos.generated.json`（脚本产出，勿手改），`src/data/curated.ts` 是人工层（tier 判定、精选文案、图件、归档 tagline），运行时由 `src/lib/merge.ts` 合并。构建末尾跑 `scripts/assert-no-private.mjs` 扫描 `dist/`，命中私有仓库名或敏感词即构建失败。

**Tech Stack:** Node 26 / npm 11 · Vite 5 · React 18.3 · TypeScript 5.5 · Tailwind CSS 3.4 · lucide-react（仅图标）· vitest 2（仅测数据层）

**设计文档:** `docs/superpowers/specs/2026-12-24-portfolio-site-design.md`

## Global Constraints

以下约束适用于每一个任务，不再逐条重复：

- **主角身份**：仅 `escatial`。页面不得出现 `maojiebc`、`马甲实战`、任何其他账号的仓库链接或品牌名。
- **目标岗位行**：Hero 必须显示 `escatial` + `AI 应用工程师 / 全栈开发`。
- **表单名排除清单**：`config/forbidden.json` 的 `hiddenNames` 中任一字符串，或 `github.com/escatial/<privateRepoNames 中任一项>` 形式，不得出现在 `dist/` 的任何文本文件中。
- **私有项目不链接**：`tier === 'private-showcase'` 的项目不得渲染任何指向仓库的 `<a href>`；统一标注 `私有项目 · 可私下演示`。
- **fork 必须标上游**：`tier === 'fork'` 的卡片必须同时渲染「收录」角标和上游 `owner/repo` 链接。
- **归属唯一**：`发票 OCR` 与 `Excel 绘图插件` 只出现在 S4，不在 S3。
- **不伪造图件**：任何拿不到真实截图的项目用纯文字 + 代码块排版，不得生成假界面图。
- **文案基调**：先真实痛点，再讲解法与工程取舍，最后给可验证结果数字。禁用"赋能""闭环""一站式"。
- **技术栈只列页面上已出现项目的真实依赖**，不得出现页面上无对应项目的技术（如 pgvector）。
- **Windows 环境**：所有命令用 PowerShell 5.1 语法；`npm` 需用 `& 'C:\Program Files\nodejs\npm.cmd'` 调用（`npm.ps1` 在本机会被执行策略拦截）。
- **提交粒度**：每个任务结束提交一次，commit message 用中文前缀 `feat:` / `test:` / `docs:` / `chore:`。

---

### Task 1: 脚手架与设计基座

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Create: `index.html`
- Create: `.gitignore`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/index.css`
- Create: `src/vite-env.d.ts`

**Interfaces:**
- Consumes: 无
- Produces: npm scripts `dev` / `build` / `preview` / `test` / `typecheck`；Tailwind 自定义色 `bg` `surface` `accent` `muted` `line`；全局 CSS 变量与工具类 `.shell` `.eyebrow` `.card` `.btn` `.btn-primary`

- [ ] **Step 1: 写 `package.json`**

```json
{
  "name": "escatial-portfolio",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "description": "个人作品集单页站 · AI 应用工程师 / 全栈开发",
  "scripts": {
    "dev": "vite",
    "typecheck": "tsc --noEmit",
    "build": "tsc --noEmit && vite build && node scripts/assert-no-private.mjs",
    "preview": "vite preview --port 4173 --strictPort",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "lucide-react": "^0.454.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/node": "^20.14.0",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.19",
    "postcss": "^8.4.39",
    "tailwindcss": "^3.4.6",
    "typescript": "~5.5.4",
    "vite": "^5.3.4",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 2: 写 `vite.config.ts`**

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// GitHub Pages 项目站点部署在 /portfolio/ 子路径，base 必须与之匹配
export default defineConfig({
  base: '/portfolio/',
  plugins: [react()],
  build: { outDir: 'dist', assetsDir: 'assets' },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'scripts/**/*.test.mjs'],
  },
})
```

- [ ] **Step 3: 写 `tsconfig.json` / `tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": false,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["node"]
  },
  "include": ["src", "vite.config.ts"]
}
```

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 4: 写 `tailwind.config.js`**

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0b0d12',
        surface: '#12151d',
        accent: '#38e0c0',
        muted: '#8b93a7',
        line: 'rgba(255,255,255,0.09)',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      maxWidth: { shell: '72rem' },
    },
  },
  plugins: [],
}
```

- [ ] **Step 5: 写 `postcss.config.js`**

```js
export default {
  plugins: { tailwindcss: {}, autoprefixer: {} },
}
```

- [ ] **Step 6: 写 `index.html`**

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>escatial · AI 应用工程师 / 全栈开发</title>
    <meta name="description" content="escatial 的个人作品集：AI 应用与全栈工程项目，包含 AI Agent、文档解析、学术工具与可交付插件。" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 7: 写 `.gitignore`**

```
node_modules/
dist/
.vite/
*.local
.DS_Store
```

- [ ] **Step 8: 写 `src/index.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    color-scheme: dark;
  }
  html {
    scroll-behavior: smooth;
    scroll-padding-top: 5rem;
  }
  body {
    @apply bg-bg text-slate-200 antialiased;
    font-family: 'PingFang SC', 'Microsoft YaHei', 'Hiragino Sans GB', system-ui, sans-serif;
  }
  ::selection {
    @apply bg-accent/30 text-white;
  }
  :focus-visible {
    @apply outline-none ring-2 ring-accent ring-offset-2 ring-offset-bg;
  }
}

@layer components {
  .shell {
    @apply mx-auto w-full max-w-shell px-5 sm:px-8;
  }
  .eyebrow {
    @apply font-mono text-xs uppercase tracking-[0.18em] text-accent;
  }
  .card {
    @apply rounded-xl border border-line bg-surface/60 p-5 transition-colors duration-200 hover:border-accent/40;
  }
  .btn {
    @apply inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2 text-sm font-medium transition-colors duration-200;
  }
  .btn-primary {
    @apply border-accent/60 bg-accent/10 text-accent hover:bg-accent/20;
  }
  .btn:hover {
    @apply border-accent/40;
  }
}

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

- [ ] **Step 9: 写 `src/vite-env.d.ts`**

```ts
/// <reference types="vite/client" />
```

- [ ] **Step 10: 写 `src/main.tsx` 与 `src/App.tsx`（占位骨架）**

`src/main.tsx`：

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

`src/App.tsx`：

```tsx
export default function App() {
  return (
    <main className="shell py-24">
      <h1 className="text-3xl font-semibold">escatial</h1>
      <p className="mt-2 text-muted">AI 应用工程师 / 全栈开发</p>
    </main>
  )
}
```

- [ ] **Step 11: 安装依赖**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' install
```

Expected: 无 error，生成 `package-lock.json` 与 `node_modules/`。

- [ ] **Step 12: 验证脚手架可用**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' exec -- vite build
& 'C:\Program Files\nodejs\npm.cmd' run typecheck
```

Expected: vite 输出 `dist/` 且无报错；typecheck 无错误。此时 `npm run build` 仍会失败，因为 `scripts/assert-no-private.mjs` 尚未创建 —— 那是 Task 2 的交付物。

- [ ] **Step 13: 提交**

```powershell
git add -A
git commit -m "feat: 初始化 Vite + React + Tailwind 脚手架与设计基座"
```

---

### Task 2: 敏感名单与构建断言

**Files:**
- Create: `config/forbidden.json`
- Create: `scripts/assert-no-private.mjs`
- Create: `scripts/assert-no-private.test.mjs`

**Interfaces:**
- Consumes: 无
- Produces:
  - `config/forbidden.json`：`{ hiddenNames: string[], privateRepoNames: string[], forbiddenAccounts: string[] }`
  - `scripts/assert-no-private.mjs` 导出 `scanText(text, config): string[]`（返回命中描述数组）与 `scanDir(dir, config): string[]`；作为脚本运行时执行扫描并在命中时 `process.exit(1)`

- [ ] **Step 1: 写 `config/forbidden.json`**

```json
{
  "hiddenNames": [
    "税务rea",
    "税务局",
    "workTool",
    "aggregation",
    "LeetCode",
    "llm_rag",
    "LLM-Invocation-and-Deployment",
    "library-system",
    "Reinforcement-Learning",
    "langchain-v0.3",
    "Paper-reproduction",
    "mathtool",
    "mathematics-modeling",
    "NLP-Hands-on-learning",
    "data_analysis",
    "operations-research",
    "paper_support_skills",
    "learning-notes",
    "AIblog"
  ],
  "privateRepoNames": [
    "workTool",
    "aggregation",
    "ExcelDrawPlugin",
    "fapiaoOCR-exe",
    "fapiaoOCR",
    "Lesson-Plan-Generation",
    "LeetCode",
    "llm_rag",
    "LLM-Invocation-and-Deployment",
    "library-system",
    "Reinforcement-Learning",
    "langchain-v0.3",
    "Paper-reproduction",
    "mathtool",
    "OpenCV",
    "mathematics-modeling",
    "NLP-Hands-on-learning",
    "data_analysis",
    "operations-research",
    "paper_support_skills",
    "learning-notes",
    "AIblog"
  ],
  "forbiddenAccounts": ["maojiebc", "马甲实战"]
}
```

- [ ] **Step 2: 写 `scripts/assert-no-private.mjs`**

```js
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const CONFIG_PATH = join(ROOT, 'config', 'forbidden.json')
const DIST = join(ROOT, 'dist')

const TEXT_EXT = new Set([
  '.html', '.js', '.mjs', '.css', '.json', '.txt', '.md', '.svg', '.xml', '.map', '.webmanifest',
])

/**
 * 扫描一段文本，返回所有命中项的描述数组。
 * @param {string} text
 * @param {{hiddenNames:string[], privateRepoNames:string[], forbiddenAccounts:string[]}} config
 * @returns {string[]}
 */
export function scanText(text, config) {
  const hits = []
  for (const name of config.hiddenNames) {
    if (text.includes(name)) hits.push(`hiddenName: ${name}`)
  }
  for (const acct of config.forbiddenAccounts) {
    if (text.includes(acct)) hits.push(`forbiddenAccount: ${acct}`)
  }
  for (const repo of config.privateRepoNames) {
    const needle = `github.com/escatial/${repo}`
    if (text.includes(needle)) hits.push(`privateRepoUrl: ${needle}`)
  }
  return hits
}

/**
 * 递归扫描目录下的文本文件，返回所有命中项（带文件路径）。
 * @param {string} dir
 * @param {{hiddenNames:string[], privateRepoNames:string[], forbiddenAccounts:string[]}} config
 * @returns {string[]}
 */
export function scanDir(dir, config) {
  const findings = []
  const walk = (current) => {
    for (const entry of readdirSync(current)) {
      const full = join(current, entry)
      const st = statSync(full)
      if (st.isDirectory()) {
        walk(full)
        continue
      }
      const dot = entry.lastIndexOf('.')
      const ext = dot === -1 ? '' : entry.slice(dot).toLowerCase()
      if (!TEXT_EXT.has(ext)) continue
      const text = readFileSync(full, 'utf8')
      for (const hit of scanText(text, config)) {
        findings.push(`${relative(ROOT, full).split(sep).join('/')} → ${hit}`)
      }
    }
  }
  walk(dir)
  return findings
}

function main() {
  const config = JSON.parse(readFileSync(CONFIG_PATH, 'utf8'))
  let files
  try {
    files = readdirSync(DIST)
  } catch {
    console.error('assert-no-private: dist/ 不存在，构建未产出静态文件')
    process.exit(1)
  }
  if (files.length === 0) {
    console.error('assert-no-private: dist/ 为空，构建未产出静态文件')
    process.exit(1)
  }
  const findings = scanDir(DIST, config)
  if (findings.length > 0) {
    console.error('assert-no-private: 构建产物包含禁止出现的内容，构建失败：')
    for (const f of findings) console.error('  ✗ ' + f)
    process.exit(1)
  }
  console.log(`assert-no-private: 通过，dist/ 未命中任何禁止内容（扫描 ${files.length} 个顶层条目）`)
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main()
}
```

- [ ] **Step 3: 写 `scripts/assert-no-private.test.mjs`**

```js
import { describe, it, expect } from 'vitest'
import { scanText } from './assert-no-private.mjs'

const config = {
  hiddenNames: ['税务rea', 'workTool'],
  privateRepoNames: ['workTool', 'fapiaoOCR'],
  forbiddenAccounts: ['maojiebc'],
}

describe('scanText', () => {
  it('干净文本不产生命中', () => {
    expect(scanText('一个干净的关于 Vue 与 FastAPI 的页面', config)).toEqual([])
  })

  it('命中隐藏名称', () => {
    const hits = scanText('项目 税务rea 的说明', config)
    expect(hits).toContain('hiddenName: 税务rea')
  })

  it('命中私有仓库 URL', () => {
    const hits = scanText('见 https://github.com/escatial/fapiaoOCR', config)
    expect(hits).toContain('privateRepoUrl: github.com/escatial/fapiaoOCR')
  })

  it('命中被禁账号', () => {
    const hits = scanText('来自 maojiebc 的内容', config)
    expect(hits).toContain('forbiddenAccount: maojiebc')
  })

  it('公开仓库 URL 不产生命中', () => {
    expect(scanText('见 https://github.com/escatial/literature', config)).toEqual([])
  })

  it('私有仓库名出现在正文也算命中', () => {
    const hits = scanText('这个仓库叫 workTool', config)
    expect(hits).toContain('hiddenName: workTool')
  })

  it('private-showcase 的项目名允许出现，只拦 URL', () => {
    // 发票 OCR / Excel 绘图插件 / 教案助手要在页面上介绍，不能被名字拦掉
    expect(scanText('发票 OCR（fapiaoOCR 项目）是可以展示的', config)).toEqual([])
  })
})
```

> **预检修正 1**：本用例原写作「私有仓库名出现在正文也算命中」并期望 `hiddenName: fapiaoOCR`，但 `fapiaoOCR` 是 `private-showcase` 项目，名字必须能出现在页面上 —— 期望值写反了，会让测试必然失败。已改为用 `workTool`（真正需要隐藏的名字）验证，并把「showcase 名字允许出现」单独固化为一条用例。
>
> **预检修正 2**：`config/forbidden.json` 的 `hiddenNames` 原本包含 `OpenCV`，但发票 OCR 的技术栈文案里就要写「OpenCV 图像处理」—— 断言会在构建时误判失败。已把 `OpenCV` 从 `hiddenNames` 移出，只保留在 `privateRepoNames`（拦 URL 形式）。`hiddenNames` 只放既敏感、又不可能作为技术名词出现在页面上的字符串。

- [ ] **Step 4: 跑测试确认通过**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' test
```

Expected: `scripts/assert-no-private.test.mjs` 的 7 个用例全部 passed。若 `assert-no-private.mjs` 被当作脚本误执行导致退出，先修 `main()` 的入口判定（用 `pathToFileURL`）。

- [ ] **Step 5: 验证构建 + 断言联动**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' run build
```

Expected: 构建成功，末行输出 `assert-no-private: 通过`。

- [ ] **Step 6: 提交**

```powershell
git add -A
git commit -m "test: 加入敏感名单与构建产物断言"
```

---

### Task 3: GitHub 元数据同步脚本

**Files:**
- Create: `scripts/sync-projects.mjs`
- Create: `src/data/repos.generated.json`（脚本产出）

**Interfaces:**
- Consumes: `gh` CLI（已登录）；`https://api.github.com`
- Produces: `src/data/repos.generated.json`，结构为 `RepoMeta[]`

```ts
interface RepoMeta {
  name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  pushed_at: string
  fork: boolean
  parent_full_name: string | null
  topics: string[]
}
```

- [ ] **Step 1: 写 `scripts/sync-projects.mjs`**

```js
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const OUT = join(ROOT, 'src', 'data', 'repos.generated.json')
const OWNER = 'escatial'

function gh(args) {
  const out = execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  return JSON.parse(out)
}

function listRepos() {
  const res = gh(['api', `users/${OWNER}/repos?per_page=100&type=owner&sort=pushed`])
  return Array.isArray(res) ? res : []
}

/** 列表接口不返回 parent，需逐个 fork 仓库补取上游 */
function withParents(repos) {
  const forks = repos.filter((r) => r.fork)
  for (const r of forks) {
    try {
      const detail = gh(['api', `repos/${OWNER}/${r.name}`])
      r.parent_full_name = detail.parent ? detail.parent.full_name : null
    } catch {
      r.parent_full_name = null
    }
  }
  return repos
}

function toMeta(r) {
  return {
    name: r.name,
    description: r.description ?? null,
    html_url: r.html_url,
    language: r.language ?? null,
    stargazers_count: r.stargazers_count ?? 0,
    pushed_at: r.pushed_at,
    fork: Boolean(r.fork),
    parent_full_name: r.parent_full_name ?? null,
    topics: r.topics ?? [],
  }
}

function main() {
  let metas
  try {
    metas = withParents(listRepos()).map(toMeta)
  } catch (err) {
    console.warn('sync-projects: 拉取失败，保留既有 repos.generated.json —— ' + err.message)
    if (existsSync(OUT)) process.exit(0)
    console.error('sync-projects: 无既有数据可用')
    process.exit(1)
  }
  metas.sort((a, b) => (a.pushed_at < b.pushed_at ? 1 : -1))
  writeFileSync(OUT, JSON.stringify(metas, null, 2) + '\n', 'utf8')
  console.log(`sync-projects: 已写入 ${metas.length} 个仓库 → src/data/repos.generated.json`)
}

main()
```

- [ ] **Step 2: 首次生成数据**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' exec -- node scripts/sync-projects.mjs
```

Expected: 输出 `sync-projects: 已写入 N 个仓库`。N 应为 53（公开仓库数，含 32 个 fork）。

- [ ] **Step 3: 校验生成结果**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' exec -- node -e "const d=require('./src/data/repos.generated.json');console.log('总数',d.length);console.log('fork',d.filter(r=>r.fork).length);console.log('非fork',d.filter(r=>!r.fork).length);console.log('缺上游的fork',d.filter(r=>r.fork&&!r.parent_full_name).map(r=>r.name).join(','))"
```

Expected: 总数 53、fork 32、非 fork 21，且「缺上游的 fork」为空。

- [ ] **Step 4: 提交**

```powershell
git add -A
git commit -m "feat: 加入 GitHub 元数据同步脚本与生成数据"
```

---

### Task 4: 数据模型、合并逻辑与人工内容层

**Files:**
- Create: `src/lib/types.ts`
- Create: `src/lib/merge.ts`
- Create: `src/lib/merge.test.ts`
- Create: `src/data/curated.ts`

**Interfaces:**
- Consumes: `src/data/repos.generated.json`（`RepoMeta[]`）、`src/data/curated.ts`
- Produces:
  - `src/lib/types.ts`：`Tier`、`RepoMeta`、`Shot`、`Project`、`CuratedEntry`
  - `src/lib/merge.ts`：
    - `mergeProjects(generated: RepoMeta[], overrides: Record<string, CuratedEntry>, standalone: Project[]): Project[]`
    - `repoUrl(p: Project): string | undefined`
    - `featuredProjects(all: Project[]): Project[]`
    - `archiveProjects(all: Project[]): { originals: Project[]; forks: Project[] }`

- [ ] **Step 1: 写 `src/lib/types.ts`**

```ts
export type Tier = 'original' | 'fork' | 'private-showcase' | 'private-hidden'

export interface RepoMeta {
  name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  pushed_at: string
  fork: boolean
  parent_full_name: string | null
  topics: string[]
}

export interface Shot {
  src: string
  alt: string
  caption?: string
  width?: number
  height?: number
}

export interface Project {
  slug: string
  name: string
  repo?: string
  upstream?: string
  tier: Tier
  tagline: string
  category: string
  lang?: string
  stars?: number
  pushedAt?: string
  problem?: string
  solution?: string[]
  stack?: string[]
  result?: string
  shots?: Shot[]
  featured: boolean
  featuredOrder?: number
  privateNote?: string
}

export interface CuratedEntry {
  slug?: string
  name?: string
  tier?: Tier
  tagline?: string
  category?: string
  problem?: string
  solution?: string[]
  stack?: string[]
  result?: string
  shots?: Shot[]
  featured?: boolean
  featuredOrder?: number
  privateNote?: string
  hidden?: boolean
}
```

- [ ] **Step 2: 写 `src/lib/merge.ts`**

```ts
import type { CuratedEntry, Project, RepoMeta } from './types'

const CATEGORY_FALLBACK: Record<string, string> = {
  'AI Agent': 'AI 智能体应用',
  '学术工具': '学术与科研辅助工具',
  '数据工具': '数据处理与分析工具',
  '工程工具': '日常工程效率工具',
  '前端工具': '纯前端小工具',
  '游戏': '浏览器单机游戏',
  '知识库': '知识管理与检索系统',
  '爬虫': '数据采集与爬虫',
}

export function fallbackTagline(category: string): string {
  return CATEGORY_FALLBACK[category] ?? '开源项目'
}

export function mergeProjects(
  generated: RepoMeta[],
  overrides: Record<string, CuratedEntry>,
  standalone: Project[],
  taglines: Record<string, string> = {},
): Project[] {
  const out: Project[] = []

  for (const repo of generated) {
    const ov = overrides[repo.name]
    if (ov?.hidden === true) continue

    const tier = ov?.tier ?? (repo.fork ? 'fork' : 'original')
    if (tier === 'private-hidden' || tier === 'private-showcase') continue

    const category = ov?.category ?? '工程工具'
    const tagline =
      ov?.tagline ?? taglines[repo.name] ?? repo.description ?? fallbackTagline(category)

    out.push({
      slug: ov?.slug ?? repo.name,
      name: ov?.name ?? repo.name,
      repo: `escatial/${repo.name}`,
      upstream: repo.fork ? repo.parent_full_name ?? undefined : undefined,
      tier,
      tagline,
      category,
      lang: repo.language ?? undefined,
      stars: repo.stargazers_count,
      pushedAt: repo.pushed_at,
      problem: ov?.problem,
      solution: ov?.solution,
      stack: ov?.stack,
      result: ov?.result,
      shots: ov?.shots,
      featured: ov?.featured ?? false,
      featuredOrder: ov?.featuredOrder,
      privateNote: ov?.privateNote,
    })
  }

  for (const p of standalone) {
    if (p.tier === 'private-hidden') continue
    out.push(p)
  }

  return out
}

/** 私有项目一律不返回仓库链接 */
export function repoUrl(p: Project): string | undefined {
  if (p.tier === 'private-showcase') return undefined
  return p.repo ? `https://github.com/${p.repo}` : undefined
}

/**
 * public/ 下的资源在 GitHub Pages 位于 /portfolio/ 子路径，
 * 而 Vite 不会改写 JS 字符串里的绝对路径，所以必须手工拼 BASE_URL。
 */
export function assetUrl(path: string): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
  return `${base}/${path.replace(/^\//, '')}`
}

export function featuredProjects(all: Project[]): Project[] {
  return all
    .filter((p) => p.featured)
    .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99))
}

export function archiveProjects(all: Project[]): {
  originals: Project[]
  forks: Project[]
} {
  const featuredSlugs = new Set(featuredProjects(all).map((p) => p.slug))
  const rest = all.filter(
    (p) => p.tier !== 'private-showcase' && !featuredSlugs.has(p.slug),
  )
  const byDateDesc = (a: Project, b: Project) =>
    (a.pushedAt ?? '') < (b.pushedAt ?? '') ? 1 : -1
  return {
    originals: rest.filter((p) => p.tier === 'original').sort(byDateDesc),
    forks: rest.filter((p) => p.tier === 'fork').sort(byDateDesc),
  }
}
```

- [ ] **Step 3: 写 `src/lib/merge.test.ts`**

```ts
import { describe, it, expect } from 'vitest'
import { mergeProjects, repoUrl, featuredProjects, archiveProjects } from './merge'
import type { RepoMeta, Project } from './types'

const meta = (over: Partial<RepoMeta> = {}): RepoMeta => ({
  name: 'demo',
  description: '原始描述',
  html_url: 'https://github.com/escatial/demo',
  language: 'Python',
  stargazers_count: 3,
  pushed_at: '2026-10-01T00:00:00Z',
  fork: false,
  parent_full_name: null,
  topics: [],
  ...over,
})

const standalone = (over: Partial<Project> = {}): Project => ({
  slug: 'private-x',
  name: '私有项目',
  tier: 'private-showcase',
  tagline: '一个私有项目',
  category: '工程工具',
  featured: false,
  ...over,
})

describe('mergeProjects', () => {
  it('公开非 fork 仓库默认为 original', () => {
    const r = mergeProjects([meta()], {}, [])
    expect(r).toHaveLength(1)
    expect(r[0].tier).toBe('original')
    expect(r[0].repo).toBe('escatial/demo')
  })

  it('fork 仓库推断为 fork 并带上游', () => {
    const r = mergeProjects(
      [meta({ name: 'forked', fork: true, parent_full_name: 'upstream/thing' })],
      {},
      [],
    )
    expect(r[0].tier).toBe('fork')
    expect(r[0].upstream).toBe('upstream/thing')
  })

  it('curated 覆盖 tier 与文案', () => {
    const r = mergeProjects(
      [meta()],
      { demo: { tier: 'original', tagline: '人工写的标语', featured: true, featuredOrder: 1 } },
      [],
    )
    expect(r[0].tagline).toBe('人工写的标语')
    expect(r[0].featured).toBe(true)
  })

  it('hidden 的仓库被完全剔除', () => {
    const r = mergeProjects([meta()], { demo: { hidden: true } }, [])
    expect(r).toHaveLength(0)
  })

  it('private-hidden 的 standalone 被剔除', () => {
    const r = mergeProjects([], {}, [standalone({ tier: 'private-hidden' })])
    expect(r).toHaveLength(0)
  })

  it('private-showcase 的 standalone 被保留', () => {
    const r = mergeProjects([], {}, [standalone()])
    expect(r).toHaveLength(1)
    expect(r[0].tier).toBe('private-showcase')
  })

  it('无描述且无 curated 时回退到分类文案', () => {
    const r = mergeProjects([meta({ description: null })], { demo: { category: '爬虫' } }, [])
    expect(r[0].tagline).toBe('数据采集与爬虫')
  })
})

describe('repoUrl', () => {
  it('original 返回仓库地址', () => {
    const p = mergeProjects([meta()], {}, [])[0]
    expect(repoUrl(p)).toBe('https://github.com/escatial/demo')
  })

  it('private-showcase 不返回任何链接', () => {
    expect(repoUrl(standalone())).toBeUndefined()
  })
})

describe('featuredProjects 与 archiveProjects', () => {
  it('精选按 featuredOrder 升序', () => {
    const r = mergeProjects(
      [meta({ name: 'b' }), meta({ name: 'a' })],
      {
        a: { featured: true, featuredOrder: 1 },
        b: { featured: true, featuredOrder: 2 },
      },
      [],
    )
    expect(featuredProjects(r).map((p) => p.slug)).toEqual(['a', 'b'])
  })

  it('精选项目不出现在归档区', () => {
    const r = mergeProjects(
      [meta({ name: 'a' }), meta({ name: 'b' })],
      { a: { featured: true, featuredOrder: 1 } },
      [],
    )
    const arch = archiveProjects(r)
    expect(arch.originals.map((p) => p.slug)).not.toContain('a')
    expect(arch.originals.map((p) => p.slug)).toContain('b')
  })

  it('私有项目不进入归档区', () => {
    const r = mergeProjects([], {}, [standalone()])
    const arch = archiveProjects(r)
    expect(arch.originals).toHaveLength(0)
    expect(arch.forks).toHaveLength(0)
  })
})
```

- [ ] **Step 4: 跑测试**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' test
```

Expected: 13 passed（6 + 3 + 3 + 1 组内多例，总计约 13 条）。

- [ ] **Step 5: 写 `src/data/curated.ts`（人工层，全部文案在此）**

```ts
import type { CuratedEntry, Project } from '../lib/types'

/** 精选项目：8 个公开原创仓库，顺序即 featuredOrder */
export const overrides: Record<string, CuratedEntry> = {
  literature: {
    slug: 'literature',
    name: '文献综述 Agent',
    category: '学术工具',
    featured: true,
    featuredOrder: 1,
    tagline: '把文献综述从"检索 + 拼凑"变成一条可续传、可质检的流水线',
    problem:
      '学术写作者的真实卡点不在于找不到文献，而在于筛选、归类、成稿、核查这四段全靠手工搬运，中途一断就要从头再来，且交付出去才发现引用错乱、章节缺漏。',
    solution: [
      '7 节点线性链路（规划 → 筛选 → 主题划分 → 确认 → 逐章生成 → 质检 → 交付），节点间以事件契约推进，事件逐条落库',
      '可续传事件流：断线或刷新后凭 job_id 全量重放，界面是"读取视图"而非脆弱的一次长连接',
      'QA 软门禁：质检失败只告警不终止，但缺陷必须被记录',
      '中英文多源检索（CNKI / OpenAlex / PubMed）+ 文献池管理 + GB/T 7714 参考文献渲染',
    ],
    stack: ['FastAPI', 'SQLAlchemy', 'SQLite', 'Vue 3', 'TypeScript', 'Element Plus', 'Vite', 'SSE', 'pytest'],
    result: '后端 846 个 pytest 用例；交付事故后建立的保障层，逐条对住锚点泄漏、章节乱序、整章缺失、质检报告未送达四类真实缺陷',
  },
  'simulink-tool': {
    slug: 'simulink-tool',
    name: 'Simulink 文档驱动建模助手',
    category: '工程工具',
    featured: true,
    featuredOrder: 2,
    tagline: '把需求文档变成可追溯的 Simulink 建模方案，而不是一张不能复现的图',
    problem:
      '工程师拿到一份需求文档后，真正花时间的是从文字里还原出模块、参数与连线关系。这件事要么靠资深工程师手工整理，要么就只能靠画图。',
    solution: [
      'DOCX / PDF / Markdown 需求文档解析为结构化建模方案；MinerU 适配器不可用时回退到本地文本解析',
      '输出模块清单、参数表、连线表、结构图，以及 Markdown / JSON / CSV 方案包',
      '所有自动抽取内容都保留证据 ID 与待确认项，服务端校验 JSON Schema、证据 ID、参数状态与连接关系',
      'LLM 只负责从论文证据生成候选数学模型与仿真方案，不直接生成最终图形；未配置 LLM 时退回本地规则抽取并明确标注需人工复核',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'FastAPI', 'SQLAlchemy', 'SQLite', 'MinerU', 'OpenAI 兼容接口', 'pytest'],
    result:
      '首版不生成 .slx、不启动 MATLAB、不运行仿真——先把方案与证据做对；另附 PRD、系统设计与可行性分析三份需求文档',
  },
  'Prompt-Plugin': {
    slug: 'prompt-plugin',
    name: 'Prompt Sidebar',
    category: '工程工具',
    featured: true,
    featuredOrder: 3,
    tagline: '浏览器侧边栏里的提示词库：分类、标签、全文检索，支持变量模板与一键注入',
    problem:
      '提示词散落在聊天记录、文档、截图和脑子里，真正要用的时候找不到，或者找到了还要手工改掉占位符再粘贴进输入框。',
    solution: [
      'Chrome Manifest V3 侧边栏，提示词的增删改查、收藏、分类、标签、全文搜索',
      '支持 {{变量}} 形式的模板，把"每次都要改的地方"抽成参数',
      'Markdown 格式导入与导出，提示词库可版本化、可分享',
      'FastAPI + MySQL 账号体系与数据同步；后端不可用时保留本地数据，恢复后自动同步',
    ],
    stack: ['TypeScript', 'Chrome Manifest V3', 'FastAPI', 'MySQL', 'Markdown'],
    result: '离线可用 + 在线同步的双模设计，后端故障不阻断日常使用',
  },
  DocParsing: {
    slug: 'doc-parsing',
    name: 'MinerU DocParser',
    category: '工程工具',
    featured: true,
    featuredOrder: 4,
    tagline: '把 PDF / Word / PPT / Excel / 图片统一转成 LLM 能直接吃进 Markdown 与 JSON',
    problem:
      '喂给大模型的文档必须结构干净：公式要是 LaTeX、表格要是 HTML、参考文献要能被识别。人工转格式既慢又容易漏。',
    solution: [
      'FastAPI 作为 MinerU 云端 API 的安全代理，密钥不落在前端',
      '多模型可选：高精度视觉模型与 CPU 友好的 pipeline；可选 OCR、公式识别、表格识别',
      'Markdown 在线预览 + 大纲提取 + 参考文献条目自动识别，公式用 KaTeX 渲染',
      'Word 导出并自动生成真脚注：支持 [N]、区间 [N-M]、并列 [N,M] 与 APA 作者-年份风格；未被正文引用的参考文献自动生成提示型脚注',
    ],
    stack: ['FastAPI', 'React', 'TypeScript', 'Vite', 'Tailwind', 'React Query', 'MinerU API', 'KaTeX'],
    result: '公式保留 LaTeX 原文不转 OMML，便于用户自行粘贴进 MathType；批量单文件均支持，五段进度可视化',
  },
  'core-journal': {
    slug: 'core-journal',
    name: '核心期刊核查',
    category: '学术工具',
    featured: true,
    featuredOrder: 5,
    tagline: '批量核查参考文献是否为核心期刊，内置两份权威名单',
    problem:
      '投稿前要确认参考文献里的期刊级别，逐个去官网查既慢又容易漏；刊名在不同名单里写法还不一样，手工比对不可靠。',
    solution: [
      '内置两份权威名单数据：《北京大学〈中文核心期刊要目总览〉》2023 年版 与《中国科学引文数据库来源期刊列表》2025–2026',
      '刊名归一化后再匹配，清洗规则集中在 matcher 模块，避免名单写法差异导致漏判',
      '引用文献批量核查接口，一次提交返回全部结果',
      '带登录、改密与期刊名单管理；前端 Vue 3 + Tailwind，后端 Flask + SQLAlchemy + SQLite',
    ],
    stack: ['Flask', 'flask-restful', 'SQLAlchemy', 'SQLite', 'Vue 3', 'TypeScript', 'Tailwind'],
    result: '已带 deployment 目录部署上线；名单可从 xlsx 提取为静态资源，前端直接加载',
  },
  'point_drad': {
    slug: 'point-draw',
    name: 'Point Draw',
    category: '前端工具',
    featured: true,
    featuredOrder: 6,
    tagline: '在坐标系里画多条曲线，合并成一张坐标表并导出 CSV / Excel',
    problem:
      '画曲线数据时，工具要么只支持单条线，要么画完不给数据；多组曲线对比时还得手工抄进表格，抄错一处整份图作废。',
    solution: [
      '多条不同颜色、不同名称的线条管理，便于对比；画布点击加点，拖拽实时改点',
      '自定义 X / Y 轴范围，适配不同量级；只画关键点即可按共享 X 区间等间距批量生成 N 个点',
      '所有线条的 Y 值自动汇总成一张表（序号 | X | y1 | y2 | …）',
      '导出 CSV 与 XLSX；数据存浏览器 localStorage，关掉再开仍在',
    ],
    stack: ['Vue 3', 'Vite', 'Tailwind CSS'],
    result: '纯静态前端，无需后端、数据库与 Docker，已部署为独立工具页并配好 Nginx 路径',
  },
  skills: {
    slug: 'agent-skills',
    name: 'AI Agent Skills 合集',
    category: 'AI Agent',
    featured: true,
    featuredOrder: 7,
    tagline: '把本机 8 个 Agent 的技能库整理成可检索的索引，每个技能一份说明',
    problem:
      '技能装得越多越难找：不同 Agent 各有一套目录，命名与用途不统一，缺一个技能只能全盘翻文件夹。',
    solution: [
      '按 Agent 归类整理，每个集合内为每个技能生成一份 README 索引（技能名 + 来自 SKILL.md frontmatter 的简介）',
      '目录表同时记录每个集合在本机的原始位置，便于回溯与迁移',
      '统计口径写在 README 首屏：集合数、技能数一眼可查',
    ],
    stack: ['Python', 'SKILL.md frontmatter 解析', 'Markdown 索引'],
    result: '18 个技能集合、1003 个技能被整理成可检索索引',
  },
  'ai-learning-playbook': {
    slug: 'ai-learning-playbook',
    name: 'AI 学习法 Playbook',
    category: 'AI Agent',
    featured: true,
    featuredOrder: 8,
    tagline: '用 AI 助手学会一门新技能的 7 个方法，做成了可点可练的单文件网页',
    problem:
      '学新东西最常见的失败不是不努力，而是基础没连起来就去看高级教程，最后每个词都眼熟、动手却接不上。',
    solution: [
      '7 个方法组成一条完整流水线：搭学习阶梯 → 筛资源 → 找最值得先学的 20% → 按计划执行 → 让 AI 盯进度 → 自我复述 → 间隔重复',
      '每个方法配可直接复制的提示词模板，并说明这一步在解决什么',
      '单文件网页、零依赖：学习阶梯 L1–L5 自评、提示词一键复制、自测题即时判分、打卡进度存本地、7 张速查翻卡',
    ],
    stack: ['原生 HTML / CSS / JavaScript', 'localStorage', '单文件部署'],
    result: '已上线独立站点，README 首图即交互式页面预览',
  },
}

/** 归档区其余公开原创仓库的一句话（README 为空或仅为脚手架，按真实目录结构撰写） */
export const archiveTaglines: Record<string, string> = {
  'Questionnaire-Generator': 'Vue 3 + Element Plus 问卷结果生成器，直接读写 Excel 并渲染统计结果',
  'Medical-Q-A': '医疗问答 RAG Agent：向量检索 + 知识库工具 + 智能体服务分层实现',
  knowledge: 'Knowledge OS 智能知识库系统：RAG + 知识图谱 + 智能问答的一体化底座',
  knowledge_sharing: '四张单文件网页讲清 RAG、Simulink、两方演化博弈与卷积神经网络',
  'RAG_shop': '电商客服系统代码备份，含检索与问答链路',
  Cloud_model: '用 Streamlit 实现的云模型交互应用',
  SIMS: '学生信息管理系统，PyInstaller 打包为单文件可执行程序',
  Scrapy: 'Scrapy 爬虫工程目录',
  reAHP: '层次分析法（AHP）权重反推工具，前后端分离',
  'wechat-multiopen': 'Windows 微信多开工具，WPF 图形界面 + CLI 双入口',
  ClawCNKI: '知网摘要爬虫：高级检索、验证码自动识别、断点续传与失败补抓',
  netshop: '网商店铺前端页面',
  'Scammer-s-Tavern': '原生 HTML/CSS/JS 单文件浏览器游戏，含五种骗术玩法与 AI 对手',
}

/** 私有 showcase 项目：不在 GitHub 公开列表中，完全由本文件定义，不带 repo 字段 */
export const standalone: Project[] = [
  {
    slug: 'invoice-ocr',
    name: '发票 OCR',
    tier: 'private-showcase',
    category: '工程工具',
    tagline: '发票识别与查验，同一套能力交付成服务、网页与桌面应用三种形态',
    featured: false,
    problem:
      '发票信息录入是财务流程里最机械的一段：拍照、识别、核对、录入，重复劳动多且错一处就要返工。',
    solution: [
      'Python 后端完成图像处理、版面解析与字段抽取，前端负责交互与结果校对',
      '同一套识别能力打包为桌面 exe，不装 Python 也能在客户机直接跑',
      '完整架构图与字段契约文档，交付即可交接',
    ],
    stack: ['Python', 'OpenCV 图像处理', 'OCR 识别', '桌面打包'],
    result: '三形态交付：后端服务、网页端、桌面端',
    privateNote: '私有项目 · 可私下演示',
    shots: [
      {
        src: 'shots/invoice-ocr/architecture.png',
        alt: '发票 OCR 系统架构图',
        caption: '后端服务、图像管线与前端校对三层结构',
        width: 2048,
        height: 1320,
      },
    ],
  },
  {
    slug: 'excel-draw-plugin',
    name: 'Excel 绘图插件',
    tier: 'private-showcase',
    category: '工程工具',
    tagline: '在 Excel 里直接画业务图表，装成插件即可用，不需要离开表格',
    problem:
      '做报表的人要在 Excel 里出图，只能把数据导出去用别的工具画，再贴回来，图和数据一分开就再也对不上。',
    solution: [
      '以 xlam 插件形态嵌入 Excel，本地加载，不依赖外部服务',
      '直接在表格数据上绘制图表，数据改了图跟着改',
      '构建产出明确的安装包路径，用户不需要开发环境',
    ],
    stack: ['Excel xlam 插件', 'TypeScript / npm 构建链'],
    result: '构建产出可安装插件包（dist/QuestionPieChartAddin_v1.xlam）',
    privateNote: '私有项目 · 可私下演示',
  },
  {
    slug: 'lesson-plan-assistant',
    name: '教案助手',
    tier: 'private-showcase',
    category: '学术工具',
    tagline: '面向一线教师的教案生成工具，从教学目标到课堂活动一次成稿',
    problem:
      '写教案是教师每周都要重复的固定劳动：目标重写、活动重排、学情重填，而真正需要教师投入的教学设计反而被挤掉。',
    solution: [
      '以教学目标为输入，生成课时安排、教学重难点、课堂活动与配套练习',
      '生成结果保留可编辑草稿，教师改完再定稿，而不是直接给一份不可动的成品',
      '前后端分离，生成过程与历史版本可追溯',
    ],
    stack: ['FastAPI', 'Vue 3', 'Vite'],
    result: '把重复劳动交给机器，把教学判断留给老师',
    privateNote: '私有项目 · 可私下演示',
  },
]

/** 合并入口：人工层覆盖生成层 */
export function buildProjects(generated: RepoMeta[]): Project[] {
  return mergeProjects(generated, overrides, standalone, archiveTaglines)
}
```

文件顶部的 import 改为：

```ts
import type { CuratedEntry, Project, RepoMeta } from '../lib/types'
import { mergeProjects } from '../lib/merge'
```

- [ ] **Step 6: 跑测试与类型检查**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' test
& 'C:\Program Files\nodejs\npm.cmd' run typecheck
```

Expected: 测试共 19 个用例全部 passed（Task 2 的 7 个 + 本任务的 12 个）；typecheck 无错误。

> 本任务的 12 个用例分布：`mergeProjects` 7 个、`repoUrl` 2 个、`featuredProjects 与 archiveProjects` 3 个。
>
> **计划缺陷（实现时已修正）**：本任务的 `curated.ts` 代码块里，`excel-draw-plugin` 与 `lesson-plan-assistant` 两条 standalone 漏了必填字段 `featured`，会导致 `tsc` 报 TS2741。实现时按同文件第一条 standalone 的写法补上 `featured: false`，未改动任何文案。

- [ ] **Step 7: 提交**

```powershell
git add -A
git commit -m "feat: 数据模型、合并逻辑与精选项目人工内容层"
```

---

### Task 5: 通用组件

**Files:**
- Create: `src/components/Section.tsx`
- Create: `src/components/Tag.tsx`
- Create: `src/components/Reveal.tsx`
- Create: `src/components/ProjectCard.tsx`
- Create: `src/components/FeaturedProject.tsx`

**Interfaces:**
- Consumes: `src/lib/types.ts` 的 `Project`；`src/lib/merge.ts` 的 `repoUrl`
- Produces:
  - `Section({ id, eyebrow, title, lead?, children })` → `JSX.Element`
  - `Tag({ children, tone? })` → `JSX.Element`，`tone: 'default' | 'accent'`
  - `Reveal({ children, delay? })` → `JSX.Element`，滚动淡入
  - `ProjectCard({ project })` → `JSX.Element`，归档区卡片
  - `FeaturedProject({ project, index })` → `JSX.Element`，精选项目区块

- [ ] **Step 1: 写 `src/components/Section.tsx`**

```tsx
import type { ReactNode } from 'react'

export function Section({
  id,
  eyebrow,
  title,
  lead,
  children,
}: {
  id: string
  eyebrow: string
  title: string
  lead?: string
  children: ReactNode
}) {
  return (
    <section id={id} className="shell py-20 sm:py-28">
      <header className="max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {title}
        </h2>
        {lead ? <p className="mt-4 text-base leading-relaxed text-muted">{lead}</p> : null}
      </header>
      <div className="mt-10">{children}</div>
    </section>
  )
}
```

- [ ] **Step 2: 写 `src/components/Tag.tsx`**

```tsx
import type { ReactNode } from 'react'

export function Tag({
  children,
  tone = 'default',
}: {
  children: ReactNode
  tone?: 'default' | 'accent'
}) {
  const cls =
    tone === 'accent'
      ? 'border-accent/40 bg-accent/10 text-accent'
      : 'border-line bg-white/[0.03] text-muted'
  return (
    <span className={`inline-flex items-center rounded-md border px-2.5 py-1 font-mono text-xs ${cls}`}>
      {children}
    </span>
  )
}
```

- [ ] **Step 3: 写 `src/components/Reveal.tsx`**

```tsx
import { useEffect, useRef, useState, type ReactNode } from 'react'

export function Reveal({
  children,
  delay = 0,
}: {
  children: ReactNode
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setShown(true)
      return
    }
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true)
            io.disconnect()
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      // transition-delay 必须留在「变化后」的样式里：CSS 过渡的时序参数取自 after-change style，
      // 若在翻转 shown 的同一次提交里把 delay 移除，本次淡入会拿到 delay:0，阶梯入场失效。
      style={{ transitionDelay: `${delay}ms` }}
      className={
        shown
          ? 'opacity-100 translate-y-0 transition-all duration-500 ease-out'
          : 'opacity-0 translate-y-3 transition-all duration-500 ease-out'
      }
    >
      {children}
    </div>
  )
}
```

> **审查修正 3（Task 5 修复轮）**：`delay` 原本写成 `style={shown ? undefined : { transitionDelay: ... }}`，实测为无效 —— 过渡的时序参数取自 after-change style，翻转 `shown` 的同一次提交正好把 delay 移除，淡入拿到 delay:0。改为无条件保留 `transitionDelay`。
>
> **审查修正 4（Task 5 修复轮）**：补 `typeof IntersectionObserver === 'undefined'` 兜底。`src/App.tsx` 没有错误边界，一旦构造 `IntersectionObserver` 抛错，React 18 会卸载整棵组件树，访客看到的是空白页而不是降级内容。

- [ ] **Step 4: 写 `src/components/ProjectCard.tsx`**

```tsx
import { ArrowUpRight, GitFork, Star } from 'lucide-react'
import type { Project } from '../lib/types'
import { repoUrl } from '../lib/merge'
import { Tag } from './Tag'

export function ProjectCard({ project }: { project: Project }) {
  const url = repoUrl(project)
  const isFork = project.tier === 'fork'
  const updated = project.pushedAt ? project.pushedAt.slice(0, 10) : ''

  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-medium text-white">{project.name}</h3>
        {isFork ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line px-2 py-0.5 font-mono text-[10px] text-muted">
            <GitFork className="h-3 w-3" /> 收录
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted">{project.tagline}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
        {project.lang ? <Tag>{project.lang}</Tag> : null}
        {project.stars ? (
          <span className="inline-flex items-center gap-1 font-mono">
            <Star className="h-3 w-3" /> {project.stars}
          </span>
        ) : null}
        {updated ? <span className="font-mono">{updated}</span> : null}
      </div>
    </>
  )

  const upstreamRow =
    isFork && project.upstream ? (
      <p className="mt-3 truncate font-mono text-[11px] text-muted/70">
        上游{' '}
        <a
          href={`https://github.com/${project.upstream}`}
          target="_blank"
          rel="noreferrer noopener"
          className="underline decoration-line underline-offset-2 hover:text-accent"
        >
          {project.upstream}
        </a>
      </p>
    ) : null

  if (!url) {
    return (
      <div className="card block">
        {body}
        {upstreamRow}
      </div>
    )
  }

  return (
    <div className="card group block">
      <a
        href={url}
        target="_blank"
        rel="noreferrer noopener"
        className="block focus-visible:ring-2 focus-visible:ring-accent"
      >
        {body}
        <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs text-accent opacity-0 transition-opacity group-hover:opacity-100">
          查看仓库 <ArrowUpRight className="h-3 w-3" />
        </span>
      </a>
      {upstreamRow}
    </div>
  )
}
```

> **审查修正 5（Task 5 修复轮）**：全局约束要求 fork 卡片同时渲染「收录」角标**和上游 `owner/repo` 链接**。原实现只把上游渲染成纯文本；而把 `<a>` 直接嵌进卡片外层 `<a>` 又是非法 HTML。改为：卡片外层是 `<div>`，仓库链接与上游链接各自独立；上游行放在仓库 `<a>` 之外。

- [ ] **Step 5: 写 `src/components/FeaturedProject.tsx`**

```tsx
import { ArrowUpRight, Lock } from 'lucide-react'
import type { Project } from '../lib/types'
import { assetUrl, repoUrl } from '../lib/merge'
import { Tag } from './Tag'

export function FeaturedProject({ project, index }: { project: Project; index: number }) {
  const url = repoUrl(project)
  const flip = index % 2 === 1

  return (
    <article className="grid gap-8 border-t border-line py-14 lg:grid-cols-12 lg:gap-12">
      <div className={`lg:col-span-7 ${flip ? 'lg:order-2' : ''}`}>
        <p className="eyebrow">
          {String(index + 1).padStart(2, '0')} / {project.category}
        </p>
        <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          {project.name}
        </h3>
        <p className="mt-3 text-base leading-relaxed text-slate-300">{project.tagline}</p>

        {project.problem ? (
          <div className="mt-6">
            <h4 className="font-mono text-xs uppercase tracking-[0.15em] text-muted">痛点</h4>
            <p className="mt-2 text-sm leading-relaxed text-muted">{project.problem}</p>
          </div>
        ) : null}

        {project.solution?.length ? (
          <div className="mt-6">
            <h4 className="font-mono text-xs uppercase tracking-[0.15em] text-muted">方案</h4>
            <ul className="mt-2 space-y-2 text-sm leading-relaxed text-slate-300">
              {project.solution.map((s) => (
                <li key={s} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {project.result ? (
          <div className="mt-6 rounded-lg border border-accent/25 bg-accent/[0.06] p-4">
            <h4 className="font-mono text-xs uppercase tracking-[0.15em] text-accent">结果</h4>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">{project.result}</p>
          </div>
        ) : null}

        {project.stack?.length ? (
          <div className="mt-6 flex flex-wrap gap-2">
            {project.stack.map((s) => (
              <Tag key={s}>{s}</Tag>
            ))}
          </div>
        ) : null}

        {project.privateNote ? (
          <p className="mt-6 inline-flex items-center gap-2 rounded-lg border border-line bg-white/[0.03] px-3 py-2 font-mono text-xs text-muted">
            <Lock className="h-3 w-3" /> {project.privateNote}
          </p>
        ) : url ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer noopener"
            className="btn btn-primary mt-7"
          >
            查看仓库 <ArrowUpRight className="h-4 w-4" />
          </a>
        ) : null}
      </div>

      <div className={`lg:col-span-5 ${flip ? 'lg:order-1' : ''}`}>
        {project.shots?.length ? (
          <figure className="overflow-hidden rounded-xl border border-line bg-surface/40">
            <img
              src={assetUrl(project.shots[0].src)}
              alt={project.shots[0].alt}
              width={project.shots[0].width}
              height={project.shots[0].height}
              loading="lazy"
              className="w-full"
            />
            {project.shots[0].caption ? (
              <figcaption className="border-t border-line px-4 py-3 text-xs text-muted">
                {project.shots[0].caption}
              </figcaption>
            ) : null}
          </figure>
        ) : (
          <div className="rounded-xl border border-dashed border-line bg-surface/30 p-6">
            <p className="font-mono text-xs text-muted">该项目暂未提供界面截图</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {project.solution?.[0] ?? project.tagline}
            </p>
          </div>
        )}
      </div>
    </article>
  )
}
```

- [ ] **Step 6: 类型检查**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' run typecheck
```

Expected: 无错误。

- [ ] **Step 7: 提交**

```powershell
git add -A
git commit -m "feat: 通用区块、标签、动效与项目卡片组件"
```

---

### Task 6: Hero 与能力概览

**Files:**
- Create: `src/content/site.ts`
- Create: `src/sections/Hero.tsx`
- Create: `src/sections/Capabilities.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `src/data/curated.ts` 的 `buildProjects`、`src/data/repos.generated.json`
- Produces: `src/content/site.ts` 导出 `hero`、`capabilities`、`learning`、`contact` 四个常量对象

- [ ] **Step 1: 写 `src/content/site.ts`**

```ts
export const hero = {
  name: 'escatial',
  role: 'AI 应用工程师 / 全栈开发',
  headline: '把专业场景里只能靠手工和经验解决的问题，做成同行能直接上手用的系统。',
  intro:
    '从学术写作、仿真建模、文档解析到可安装的桌面与 Excel 插件——每个项目都从一个真实的痛点出发，交付成能跑、能部署、能被使用的产物。',
  primaryCta: { label: '看精选项目', href: '#featured' },
  secondaryCta: { label: '联系我', href: '#contact' },
  stack: [
    'Python', 'FastAPI', 'Vue 3', 'React', 'TypeScript', 'Node.js',
    'Flask', 'SQLAlchemy', 'SQLite', 'MySQL', 'Tailwind CSS', 'Chrome MV3',
  ],
}

export const capabilities = {
  lead: '四条主线，都是同一件事的不同切面：把行业里隐性的经验，做成显性的、可复用的工具。',
  items: [
    {
      title: 'AI 应用与流式架构',
      body: '把大模型接进真实业务链路：事件驱动的流式生成、可续传的事件流、结构化输出校验与质量门禁。',
      tags: ['LLM 集成', 'SSE 流式', 'Schema 校验', 'QA 门禁'],
    },
    {
      title: '全栈与前后端',
      body: '从 FastAPI / Flask 到 Vue 3 / React 的完整交付：接口设计、状态管理、表格与图表交互一次做齐。',
      tags: ['FastAPI', 'Flask', 'Vue 3', 'React', 'TypeScript'],
    },
    {
      title: '浏览器扩展与桌面端',
      body: '把能力送到用户手边：Chrome 扩展、Excel 插件、PyInstaller 桌面程序，全部打包成可安装产物。',
      tags: ['Chrome MV3', 'Excel xlam', 'PyInstaller', 'WPF'],
    },
    {
      title: '数据管道与检索',
      body: '数据采集、清洗、检索与呈现：知网爬虫、断点续传、向量检索、RAG 问答与统计可视化。',
      tags: ['爬虫', 'RAG', '向量检索', 'XLSX 读写'],
    },
  ],
}

export const learning = {
  lead: '作品之外是持续投入：把学习拆成可验收的阶段，并且每一阶段都产出可展示的成果。',
  items: [
    {
      title: '12 周商业数据分析路线',
      body: 'Excel → 指标体系 → SQL → BI → Python → 统计推断 → 作品集。顺序不是偏好而是依赖，每一阶段必须产出可展示成果再进入下一阶段。',
    },
    {
      title: '先核实环境，再定路线',
      body: '动手前先盘清本机已装的工具链与已有数据资产，确认工具不是瓶颈之后才排计划，避免把时间花在重复安装上。',
    },
    {
      title: '实测替代检索片段',
      body: '学习资源清单里的每一条外链都逐个实测可达性，失效的标注失效、迁移的给出新地址，而不是照抄检索结果。',
    },
    {
      title: 'AI 学习法流水线',
      body: '搭学习阶梯、筛资源、找出最值得先学的 20%、让 AI 盯进度——把这套方法本身做成了可点可练的网页。',
    },
  ],
}

export const contact = {
  lead: '如果你有一个具体的问题需要被解决——数据要整理、流程要自动化、文档要能喂给模型——欢迎直接聊。',
  items: [
    { label: 'GitHub', value: 'github.com/escatial', href: 'https://github.com/escatial' },
    { label: '邮箱', value: 'an2941440346@163.com', href: 'mailto:an2941440346@163.com' },
  ],
}
```

- [ ] **Step 2: 写 `src/sections/Hero.tsx`**

```tsx
import { ArrowRight } from 'lucide-react'
import { hero } from '../content/site'

export function Hero() {
  return (
    <header className="shell flex min-h-[85vh] flex-col justify-center py-24">
      <p className="eyebrow">{hero.role}</p>
      <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-6xl">
        {hero.name}
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl">
        {hero.headline}
      </p>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{hero.intro}</p>

      <div className="mt-9 flex flex-wrap gap-3">
        <a href={hero.primaryCta.href} className="btn btn-primary">
          {hero.primaryCta.label} <ArrowRight className="h-4 w-4" />
        </a>
        <a href={hero.secondaryCta.href} className="btn">
          {hero.secondaryCta.label}
        </a>
      </div>

      <ul className="mt-12 flex flex-wrap gap-2">
        {hero.stack.map((s) => (
          <li
            key={s}
            className="rounded-md border border-line bg-white/[0.03] px-2.5 py-1 font-mono text-xs text-muted"
          >
            {s}
          </li>
        ))}
      </ul>
    </header>
  )
}
```

- [ ] **Step 3: 写 `src/sections/Capabilities.tsx`**

```tsx
import { Section } from '../components/Section'
import { Reveal } from '../components/Reveal'
import { Tag } from '../components/Tag'
import { capabilities } from '../content/site'

export function Capabilities() {
  return (
    <Section
      id="capabilities"
      eyebrow="能力概览"
      title="四条主线，同一种做法"
      lead={capabilities.lead}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {capabilities.items.map((item, i) => (
          <Reveal key={item.title} delay={i * 60}>
            <div className="card h-full">
              <h3 className="text-lg font-medium text-white">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{item.body}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {item.tags.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
```

- [ ] **Step 4: 改 `src/App.tsx` 接入**

```tsx
import { Hero } from './sections/Hero'
import { Capabilities } from './sections/Capabilities'

export default function App() {
  return (
    <main>
      <Hero />
      <Capabilities />
    </main>
  )
}
```

- [ ] **Step 5: 类型检查 + 构建**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' run typecheck
& 'C:\Program Files\nodejs\npm.cmd' run build
```

Expected: 两者通过，断言输出「通过」。

- [ ] **Step 6: 提交**

```powershell
git add -A
git commit -m "feat: Hero 与能力概览区块"
```

---

### Task 7: 精选项目区块（S3）

**Files:**
- Create: `src/sections/Featured.tsx`
- Create: `src/data/projects.ts`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `buildProjects(repos)`、`featuredProjects(all)`、`FeaturedProject`
- Produces: `Featured()` 区块，渲染 8 个精选项目

- [ ] **Step 1: 写 `src/sections/Featured.tsx`**

```tsx
import { Section } from '../components/Section'
import { Reveal } from '../components/Reveal'
import { FeaturedProject } from '../components/FeaturedProject'
import { featuredProjects } from '../lib/merge'
import { projects } from '../data/projects'

export function Featured() {
  const list = featuredProjects(projects)
  return (
    <Section
      id="featured"
      eyebrow="精选项目"
      title="八个能直接上手用的东西"
      lead="每个项目都按同一个结构写：先说清要解决的痛点，再说解法与工程取舍，最后给可验证的结果。仓库链接一律指向公开源码。"
    >
      <div>
        {list.map((p, i) => (
          <Reveal key={p.slug}>
            <FeaturedProject project={p} index={i} />
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
```

- [ ] **Step 2: 新建 `src/data/projects.ts` 作为运行时数据入口**

```ts
import repos from './repos.generated.json'
import { buildProjects } from './curated'
import type { RepoMeta } from '../lib/types'

export const projects = buildProjects(repos as RepoMeta[])
```

并在 `src/lib/types.ts` 顶部确认 `RepoMeta` 与生成的 JSON 字段一致（`pushed_at` / `stargazers_count` / `parent_full_name` 为下划线命名，合并逻辑已按此处理）。

- [ ] **Step 3: 改 `src/App.tsx`**

```tsx
import { Hero } from './sections/Hero'
import { Capabilities } from './sections/Capabilities'
import { Featured } from './sections/Featured'

export default function App() {
  return (
    <main>
      <Hero />
      <Capabilities />
      <Featured />
    </main>
  )
}
```

- [ ] **Step 4: 验证精选数量与顺序**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' run build
```

Expected: 构建通过。精选区块的渲染顺序在 Task 11 的浏览器验收中核对：文献综述 Agent → Simulink 文档驱动建模助手 → Prompt Sidebar → MinerU DocParser → 核心期刊核查 → Point Draw → AI Agent Skills 合集 → AI 学习法 Playbook。

- [ ] **Step 5: 提交**

```powershell
git add -A
git commit -m "feat: 精选项目区块与运行时数据入口"
```

---

### Task 8: 私有项目区（S4）与项目归档区（S5）

**Files:**
- Create: `src/sections/PrivateShowcase.tsx`
- Create: `src/sections/Archive.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `projects`、`archiveProjects(all)`、`ProjectCard`
- Produces: `PrivateShowcase()`、`Archive()` 两个区块

- [ ] **Step 1: 写 `src/sections/PrivateShowcase.tsx`**

```tsx
import { Lock } from 'lucide-react'
import { Section } from '../components/Section'
import { Reveal } from '../components/Reveal'
import { Tag } from '../components/Tag'
import { assetUrl } from '../lib/merge'
import { projects } from '../data/projects'

export function PrivateShowcase() {
  const list = projects.filter((p) => p.tier === 'private-showcase')
  return (
    <Section
      id="private"
      eyebrow="私有项目"
      title="仓库未公开，但东西是真的"
      lead="下面四个项目代码没有开源，内容属实。它们反映的是我实际交付过的形态——本地原型、服务、桌面程序、Excel 插件。演示与细节可以私下提供。"
    >
      <div className="grid gap-4 lg:grid-cols-3">
        {list.map((p, i) => (
          <Reveal key={p.slug} delay={i * 60}>
            <div className="card flex h-full flex-col">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-medium text-white">{p.name}</h3>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line px-2 py-0.5 font-mono text-[10px] text-muted">
                  <Lock className="h-3 w-3" /> 私有
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">{p.tagline}</p>
              {p.problem ? (
                <div className="mt-4">
                  <h4 className="font-mono text-xs uppercase tracking-[0.15em] text-muted">痛点</h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{p.problem}</p>
                </div>
              ) : null}
              {p.solution?.length ? (
                <div className="mt-4">
                  <h4 className="font-mono text-xs uppercase tracking-[0.15em] text-muted">实现方式</h4>
                  <ul className="mt-2 space-y-2 text-sm leading-relaxed text-slate-300">
                    {p.solution.map((s) => (
                      <li key={s} className="flex gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {p.result ? (
                <p className="mt-4 rounded-lg border border-accent/25 bg-accent/[0.06] p-3 text-sm leading-relaxed text-slate-200">
                  {p.result}
                </p>
              ) : null}
              {p.shots?.length ? (
                <figure className="mt-4 overflow-hidden rounded-lg border border-line bg-surface/40">
                  <img
                    src={assetUrl(p.shots[0].src)}
                    alt={p.shots[0].alt}
                    width={p.shots[0].width}
                    height={p.shots[0].height}
                    loading="lazy"
                    className="w-full"
                  />
                  {p.shots[0].caption ? (
                    <figcaption className="border-t border-line px-4 py-3 text-xs text-muted">
                      {p.shots[0].caption}
                    </figcaption>
                  ) : null}
                </figure>
              ) : null}
              {p.stack?.length ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {p.stack.map((s) => (
                    <Tag key={s}>{s}</Tag>
                  ))}
                </div>
              ) : null}
              <p className="mt-auto pt-5 font-mono text-xs text-muted">{p.privateNote}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
```

- [ ] **Step 2: 写 `src/sections/Archive.tsx`**

```tsx
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Section } from '../components/Section'
import { ProjectCard } from '../components/ProjectCard'
import { archiveProjects } from '../lib/merge'
import { projects } from '../data/projects'

export function Archive() {
  const { originals, forks } = archiveProjects(projects)
  const [showForks, setShowForks] = useState(false)

  return (
    <Section
      id="archive"
      eyebrow="项目归档"
      title="其余全部仓库"
      lead="包括早期自建项目与外部开源项目的收录整理。收录的仓库来自他人开源项目，卡片上标注了上游原作者。"
    >
      <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-muted">
        原创与实践 · {originals.length}
      </h3>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {originals.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>

      <div className="mt-12">
        <button
          type="button"
          onClick={() => setShowForks((v) => !v)}
          aria-expanded={showForks}
          className="btn w-full justify-between sm:w-auto"
        >
          <span className="font-mono text-xs uppercase tracking-[0.15em] text-muted">
            收录与参考 · {forks.length}
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${showForks ? 'rotate-180' : ''}`}
          />
        </button>
        {showForks ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {forks.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        ) : null}
      </div>
    </Section>
  )
}
```

- [ ] **Step 3: 改 `src/App.tsx`**

```tsx
import { Hero } from './sections/Hero'
import { Capabilities } from './sections/Capabilities'
import { Featured } from './sections/Featured'
import { PrivateShowcase } from './sections/PrivateShowcase'
import { Archive } from './sections/Archive'

export default function App() {
  return (
    <main>
      <Hero />
      <Capabilities />
      <Featured />
      <PrivateShowcase />
      <Archive />
    </main>
  )
}
```

- [ ] **Step 4: 验证归档区不含私有项目**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' run build
```

Expected: 构建通过，断言「通过」。预览页面上归档区应只出现公开仓库，展开「收录与参考」后 fork 卡片均带「收录」角标与上游行。

- [ ] **Step 5: 提交**

```powershell
git add -A
git commit -m "feat: 私有项目区与项目归档区"
```

---

### Task 9: 持续输出、联系方式与页脚

**Files:**
- Create: `src/sections/Learning.tsx`
- Create: `src/sections/Contact.tsx`
- Create: `src/components/Footer.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `src/content/site.ts` 的 `learning`、`contact`
- Produces: `Learning()`、`Contact()` 区块与 `Footer()`

- [ ] **Step 1: 写 `src/sections/Learning.tsx`**

```tsx
import { Section } from '../components/Section'
import { Reveal } from '../components/Reveal'
import { learning } from '../content/site'

export function Learning() {
  return (
    <Section
      id="learning"
      eyebrow="持续输出"
      title="学习也有验收标准"
      lead={learning.lead}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {learning.items.map((item, i) => (
          <Reveal key={item.title} delay={i * 60}>
            <div className="card h-full">
              <h3 className="font-medium text-white">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{item.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
```

- [ ] **Step 2: 写 `src/sections/Contact.tsx`**

```tsx
import { ArrowUpRight, Mail } from 'lucide-react'
import { Section } from '../components/Section'
import { contact } from '../content/site'

export function Contact() {
  return (
    <Section
      id="contact"
      eyebrow="联系方式"
      title="聊聊你的问题"
      lead={contact.lead}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {contact.items.map((item) => (
          <a
            key={item.label}
            href={item.href}
            target={item.href.startsWith('http') ? '_blank' : undefined}
            rel={item.href.startsWith('http') ? 'noreferrer noopener' : undefined}
            className="card group flex items-center justify-between"
          >
            <span>
              <span className="block font-mono text-xs uppercase tracking-[0.15em] text-muted">
                {item.label}
              </span>
              <span className="mt-2 block text-base text-white">{item.value}</span>
            </span>
            {item.href.startsWith('mailto:') ? (
              <Mail className="h-5 w-5 text-muted transition-colors group-hover:text-accent" />
            ) : (
              <ArrowUpRight className="h-5 w-5 text-muted transition-colors group-hover:text-accent" />
            )}
          </a>
        ))}
      </div>
    </Section>
  )
}
```

- [ ] **Step 3: 写 `src/components/Footer.tsx`**

```tsx
export function Footer() {
  return (
    <footer className="shell border-t border-line py-10">
      <div className="flex flex-col gap-3 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-xs">escatial · AI 应用工程师 / 全栈开发</p>
        <p className="font-mono text-xs">本页由 Vite + React + Tailwind 构建</p>
      </div>
    </footer>
  )
}
```

- [ ] **Step 4: 改 `src/App.tsx`**

```tsx
import { Hero } from './sections/Hero'
import { Capabilities } from './sections/Capabilities'
import { Featured } from './sections/Featured'
import { PrivateShowcase } from './sections/PrivateShowcase'
import { Archive } from './sections/Archive'
import { Learning } from './sections/Learning'
import { Contact } from './sections/Contact'
import { Footer } from './components/Footer'

export default function App() {
  return (
    <main>
      <Hero />
      <Capabilities />
      <Featured />
      <PrivateShowcase />
      <Archive />
      <Learning />
      <Contact />
      <Footer />
    </main>
  )
}
```

- [ ] **Step 5: 构建并提交**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' run build
git add -A
git commit -m "feat: 持续输出、联系方式与页脚"
```

Expected: 构建通过，断言「通过」。

---

### Task 10: 图件资产

**Files:**
- Create: `public/shots/simulink-workbench/work.png`
- Create: `public/shots/simulink-workbench/ai.png`
- Create: `public/shots/simulink-workbench/library-mobile.png`
- Create: `public/shots/invoice-ocr/architecture.png`
- Create: `public/favicon.svg`
- Modify: `src/data/curated.ts`（给私有项目 `simulink-workbench` 补 `shots`）

**Interfaces:**
- Consumes: `E:\code\个人开发项目\仿真助手\.impeccable\review\final-*.png`；`E:\code\个人开发项目\202603\fapiaoOCR\fapiao-ocr-architecture.visual-check.2048x1320.dark.png`
- Produces: `public/shots/**` 下的 **png** 图件；`curated.ts` 中 `simulink-workbench.shots`

> **实施期修订（2026-12-24，Task 10 审查发现）**：原计划把这三张图挂到公开仓库 `simulink-tool` 的精选卡片上。核实后确认图件来源 `E:\code\个人开发项目\仿真助手` 是本机**独立原型**（Node.js 22 + Ajv/JSON Schema 校验 + SVG 连线图生成 + MATLAB 脚本生成），与公开仓库 `escatial/simulink-tool`（文档驱动建模方案生成器）不是同一个东西。最终口径：公开仓库卡片如实描述仓库本身且不带图；本机原型作为私有项目 `simulink-workbench`（控制模型工作台（本地原型））进入 S4，承接这三张图件，不提供仓库链接。图件目录同步更名为 `public/shots/simulink-workbench/`。

> **实施期修订三（2026-12-24，Task 12 部署后优化）**：Task 10 原计划「不做 WebP 转换，直接用 PNG」的前提是「源图都远小于 400KB」，但线上核验发现从国内访问 GitHub Pages 时 325KB 的 PNG 合计要 19–54 秒。最终改为：
> - 源 PNG 移入 `assets/shots-src/`（不进构建产物），用 `scripts/png-to-webp.mjs`（无头浏览器 canvas，不引入 sharp 等原生依赖）转成 **WebP q=0.78** 存入 `public/shots/**`，四张合计 322 KiB → **153 KiB**，已逐张目视确认文字仍清晰；
> - `curated.ts` 的 `shots[].src` 全部改为 `.webp`；
> - 新增 `scripts/inline-assets.mjs`：构建后把 JS / CSS 内联进 `dist/index.html`，首屏从「HTML + CSS + JS」三次请求减为一次（HTML 209KB / gzip 69KB）。

- [ ] **Step 1: 复制并转换图件**

Run:

```powershell
$src = 'E:\code\个人开发项目\仿真助手\.impeccable\review'
$dst = 'E:\code\个人开发项目\portfolio\public\shots\simulink-workbench'
New-Item -ItemType Directory -Force -Path $dst | Out-Null
Copy-Item "$src\final-work-desktop.png" "$dst\work.png"
Copy-Item "$src\final-ai-desktop.png" "$dst\ai.png"
Copy-Item "$src\final-library-mobile.png" "$dst\library-mobile.png"
New-Item -ItemType Directory -Force -Path 'E:\code\个人开发项目\portfolio\public\shots\invoice-ocr' | Out-Null
Copy-Item 'E:\code\个人开发项目\202603\fapiaoOCR\fapiao-ocr-architecture.visual-check.2048x1320.dark.png' 'E:\code\个人开发项目\portfolio\public\shots\invoice-ocr\architecture.png'
```

Expected: 4 个 PNG 落到 `public/shots/` 下。

- [ ] **Step 2: 核对图件体积**

三张源图本来就都远小于 400KB（`final-work-desktop.png` 65KB、`final-ai-desktop.png` 46KB、架构图 dark 2048×1320 170KB），因此**不做 WebP 转换、不引入 sharp 等原生依赖**，直接用 PNG。

Run:

```powershell
Get-ChildItem 'E:\code\个人开发项目\portfolio\public\shots' -Recurse -File -Include *.png,*.jpg,*.webp |
  Select-Object @{n='KB';e={[math]::Round($_.Length/1KB)}}, Name, DirectoryName
```

Expected: 每个文件都小于 400KB。若某张超出，用系统的图片工具压到 1600px 宽后再放回（不改变文件名）。

- [ ] **Step 3: 写 `public/favicon.svg`**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="7" fill="#0b0d12"/>
  <text x="16" y="22" font-family="ui-monospace, monospace" font-size="16" font-weight="600" fill="#38e0c0" text-anchor="middle">e</text>
</svg>
```

- [ ] **Step 4: 给私有项目 `simulink-workbench` 补 shots**

在 `src/data/curated.ts` 的 `standalone` 数组中 `'simulink-workbench'` 条目里加入：

```ts
    shots: [
      {
        src: 'shots/simulink-workbench/work.png',
        alt: '控制模型工作台的建模界面：左侧导航，中间模型框图，右侧参数与连线编辑',
        caption:
          '工作台：左侧导航，中间模型框图，右侧参数与连线编辑。本机原型，应用内显示为「仿真助手」。',
        width: 1440,
        height: 1000,
      },
      {
        src: 'shots/simulink-workbench/ai.png',
        alt: 'AI 配置页：服务商、模型名称与 API Key 按账户保存',
        caption: 'AI 服务商、模型名称与 API Key 按账户保存，保存后不再明文显示',
        width: 1440,
        height: 1000,
      },
      {
        src: 'shots/simulink-workbench/library-mobile.png',
        alt: '模块图册：常用 Simulink 模块与用法说明，可直接加入当前模型',
        caption: '列出常用 Simulink 模块与用法说明，可直接加入当前模型',
        width: 390,
        height: 844,
      },
    ],
```

并把 `invoice-ocr` 条目的 `shots[0].src` 改为 `shots/invoice-ocr/architecture.png`（Step 1 复制的文件名）。

> 图件路径**不带前导斜杠**（写成 `shots/xxx.png` 而不是 `/shots/xxx.png`）。渲染时由 `assetUrl()` 拼上 Vite 的 `BASE_URL`，否则在 `/portfolio/` 子路径下会 404。

- [ ] **Step 5: 检查图件不含敏感信息**

逐张打开 `public/shots/` 下的图，确认没有真实姓名、手机号、账号、服务器地址、数据库连接串。若有，用图像工具打码或弃用该图。

- [ ] **Step 6: 构建并提交**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' run build
git add -A
git commit -m "feat: 接入项目图件资产与站点图标"
```

Expected: 构建通过；`dist/shots/` 下有对应文件。

---

### Task 11: 本地验收

**Files:**
- Modify: `src/sections/*.tsx`（如验收发现布局问题）
- Create: `docs/superpowers/verification/2026-12-24-acceptance.md`

**Interfaces:**
- Consumes: 已构建的 `dist/`
- Produces: 验收记录文件

- [ ] **Step 1: 启动本地预览**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' run preview
```

Expected: `http://localhost:4173/portfolio/` 可访问（`base` 为 `/portfolio/`，本地预览同样走该路径）。

- [ ] **Step 2: 桌面视口截图检查（1440×900）**

用内置浏览器打开 `http://localhost:4173/portfolio/`，把视口设为 1440×900，滚动全页并截图。逐屏确认：

- Hero 两个 CTA 在首屏内
- 精选项目 8 个区块的图文分栏不重叠、不溢出
- 归档区卡片网格对齐
- 页脚完整

发现的问题直接改 `src/sections/*.tsx` 或 `src/components/*.tsx`，改完重新 `npm run build` 再看。

- [ ] **Step 3: 移动视口截图检查（390×844）**

视口设为 390×844，确认：无横向滚动、文字不溢出、按钮可点、精选区块单列堆叠。

- [ ] **Step 4: 外链可达性校验**

从 `dist/` 提取所有 `https://github.com/escatial/...` 链接，逐一请求，统计 404 数量。

Run:

```powershell
$urls = Select-String -Path 'E:\code\个人开发项目\portfolio\dist\**\*.js','E:\code\个人开发项目\portfolio\dist\*.html' -Pattern 'https://github\.com/escatial/([A-Za-z0-9._-]+)' -AllMatches |
  ForEach-Object { $_.Matches } | ForEach-Object { $_.Value } | Sort-Object -Unique
$bad = @()
foreach($u in $urls){ try { $r = Invoke-WebRequest -Uri $u -Method Head -MaximumRedirection 3 -TimeoutSec 15 -ErrorAction Stop; if($r.StatusCode -ge 400){ $bad += "$u -> $($r.StatusCode)" } } catch { $bad += "$u -> ERROR" } }
Write-Output ("总数 " + $urls.Count + " 异常 " + $bad.Count)
$bad
```

Expected: 总数 = 公开仓库数 + 若干 fork 数，异常为 0。

- [ ] **Step 5: 断言复跑**

Run:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' run build
```

Expected: 末行 `assert-no-private: 通过`。

- [ ] **Step 6: 写验收记录**

`docs/superpowers/verification/2026-12-24-acceptance.md` 记录：构建是否通过、断言结果、外链总数与异常数、两个视口的检查结论、发现并修复的问题清单。

- [ ] **Step 7: 提交**

```powershell
git add -A
git commit -m "test: 完成本地验收并记录结果"
```

---

### Task 12: GitHub Pages 部署

**Files:**
- Create: `.github/workflows/deploy.yml`
- Modify: `package.json`（若需增加 `homepage` 字段）

**Interfaces:**
- Consumes: `dist/`、`package.json`
- Produces: GitHub Actions 工作流，发布到 `gh-pages` 分支

- [ ] **Step 1: 在 `package.json` 增加 `homepage`**

```json
  "homepage": "https://escatial.github.io/portfolio/",
```

> `vite.config.ts` 里已设 `base: '/portfolio/'`，`homepage` 只是给工具链与未来迁移留的线索，两者不冲突。

- [ ] **Step 2: 写 `.github/workflows/deploy.yml`**

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

> CI 跑在 Linux 上，`npm run build` 里的 `node scripts/assert-no-private.mjs` 为跨平台写法，无需改动。`scripts/sync-projects.mjs` 不在 CI 中执行（避免网络波动导致构建失败），`repos.generated.json` 以仓库内版本为准，需要刷新时在本地跑 `npm run sync` 后提交。

- [ ] **Step 3: 推送触发工作流**

Run:

```powershell
git add -A
git commit -m "ci: 配置 GitHub Pages 部署工作流"
git push origin main
```

Expected: 推送成功。

- [ ] **Step 4: 开启 Pages 并确认部署**

Run:

```powershell
gh api repos/escatial/portfolio/pages --method POST -f "source[branch]=gh-pages" -f "source[path]=/" 2>&1
```

> PowerShell 会把 `[...]` 当作通配符，参数必须整体加引号。

若仓库尚无 `gh-pages` 分支，首次部署由 Actions 创建。随后：

```powershell
gh run list --repo escatial/portfolio --limit 3
```

Expected: 最新一条 workflow 状态为 `success`。

- [ ] **Step 5: 线上核验**

打开 `https://escatial.github.io/portfolio/`，确认：

- 页面正常渲染，样式与本地一致（注意 `base` 路径下的静态资源不 404）
- 精选项目 8 个区块齐全
- 归档区展开后 fork 卡片带「收录」角标
- 私有项目区无任何仓库链接

- [ ] **Step 6: 记录部署信息**

在 `docs/superpowers/verification/2026-12-24-acceptance.md` 追加线上地址与部署时间。

- [ ] **Step 7: 最终提交**

```powershell
git add -A
git commit -m "docs: 补充线上部署记录"
git push origin main
```

---

## 上线前置项（不属于实现任务，但必须在发布前完成）

1. `escatial/point_drad`、`escatial/DocParsing` 各有 1 个本地未推提交 → 先 `git push`。
2. `AIBlog` / `reAHP` / `core-journal` / `paper_support_skills` 四个归档仓库的 git 状态在本机核查返回 128，未能核实 → 人工确认。这四个仓库中 `reAHP` 与 `core-journal` 会出现在归档区，链接可达性由 Task 11 Step 4 的外链校验覆盖。
3. `E:\code\个人开发项目\PROJECTS.md` 已补 `portfolio` 一行，但该目录不是 git 仓库，此改动不会随提交生效，需手动保留。
4. `E:\code\个人开发项目\个人知识库v2.0\.env` 与 `.qa-*-token.txt`、`info\服务器-154.217.234.55.md` 与本项目无任何数据通路——本项目只访问 `api.github.com`，不读本地文件。
