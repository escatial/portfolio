/**
 * 把构建产物里的 JS / CSS 内联进 index.html。
 *
 * 背景：作品集部署在 GitHub Pages，从国内网络访问时一次 TLS 握手 + 一次往返就能吃掉好几秒。
 * 入口脚本与样式表内联后，首屏只需一个 HTML 请求，图件仍走懒加载。
 *
 * 行为：
 * - `<script type="module" crossorigin src="...">` → `<script type="module">…</script>`
 * - `<link rel="stylesheet" crossorigin href="...">` → `<style>…</style>`
 * - 内联后删除对应的产物文件，避免同一份内容既在 HTML 里又在 assets/ 里
 */

import { readFileSync, writeFileSync, rmSync, existsSync, readdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DIST = join(ROOT, 'dist')

/** 避免内容里出现 `</script` / `</style` 提前闭合标签 */
function escapeClosing(code, tag) {
  return code.replace(new RegExp(`</${tag}`, 'gi'), `<\\/${tag}`)
}

/**
 * 把站点绝对路径下的资源地址映射回 dist 里的实际文件。
 * 取最后一个 `/assets/` 之后的部分，避免 base 路径里也含 `assets/` 时解析到错误文件。
 */
export function resolveAsset(src) {
  const marker = '/assets/'
  const i = src.lastIndexOf(marker)
  if (i === -1) return null
  return join(DIST, src.slice(i + 1))
}

/**
 * 对 HTML 做内联改写，返回 { html, inlined }。
 * @param {string} html
 * @param {{read?: (p: string) => string, exists?: (p: string) => boolean}} deps 便于测试注入
 */
export function inlineAssets(html, deps = {}) {
  const read = deps.read ?? ((p) => readFileSync(p, 'utf8'))
  const exists = deps.exists ?? ((p) => existsSync(p))
  const inlined = []

  let out = html.replace(
    /<script([^>]*)\ssrc="([^"]+)"([^>]*)><\/script>/g,
    (match, before, src, after) => {
      if (!/type="module"/.test(match)) return match
      const file = resolveAsset(src)
      if (!file || !exists(file)) return match
      const code = read(file)
      inlined.push(src)
      return `<script type="module">${escapeClosing(code, 'script')}</script>`
    },
  )

  out = out.replace(/<link([^>]*)\srel="stylesheet"([^>]*)\shref="([^"]+)"([^>]*)>/g, (match, a, b, href, c) => {
    const file = resolveAsset(href)
    if (!file || !exists(file)) return match
    const css = read(file)
    inlined.push(href)
    return `<style>${escapeClosing(css, 'style')}</style>`
  })

  return { html: out, inlined }
}

function main() {
  const indexPath = join(DIST, 'index.html')
  if (!existsSync(indexPath)) {
    console.error('inline-assets: dist/index.html 不存在')
    process.exit(1)
  }
  const html = readFileSync(indexPath, 'utf8')
  const { html: out, inlined } = inlineAssets(html)
  if (inlined.length === 0) {
    // 静默降级会让「首屏只发一个请求」的目标无声失效，构建必须显式失败
    console.error('inline-assets: 构建产物里没有可内联的 module 脚本或样式表')
    process.exit(1)
  }
  writeFileSync(indexPath, out, 'utf8')
  for (const src of inlined) {
    const file = resolveAsset(src)
    if (file && existsSync(file)) rmSync(file, { force: true })
  }
  // 产物删空后顺手移除空的 assets 目录，避免残留
  const assetsDir = join(DIST, 'assets')
  if (existsSync(assetsDir) && readdirSync(assetsDir).length === 0) rmSync(assetsDir, { recursive: true })
  console.log(
    `inline-assets: 已内联 ${inlined.length} 个产物 → ${Math.round(
      (out.length - html.length) / 1024,
    )} KB 的 HTML`,
  )
}

const invoked = process.argv[1] ? resolve(process.argv[1]) : ''
const self = fileURLToPath(import.meta.url)
const norm = (p) => (process.platform === 'win32' ? p.toLowerCase() : p)
if (norm(invoked) === norm(self)) main()
