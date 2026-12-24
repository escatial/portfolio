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

import { readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DIST = join(ROOT, 'dist')

/** 避免内容里出现 `</script` / `</style` 提前闭合标签 */
function escapeClosing(code, tag) {
  return code.replace(new RegExp(`</${tag}`, 'gi'), `<\\/${tag}`)
}

/** 把站点根路径下的资源地址映射回 dist 里的实际文件 */
export function resolveAsset(src) {
  const marker = 'assets/'
  const i = src.indexOf(marker)
  if (i === -1) return null
  return join(DIST, src.slice(i))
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
    console.log('inline-assets: 没有可内联的产物，保持原样')
    return
  }
  writeFileSync(indexPath, out, 'utf8')
  for (const src of inlined) {
    const file = resolveAsset(src)
    if (file && existsSync(file)) rmSync(file, { force: true })
  }
  console.log(
    `inline-assets: 已内联 ${inlined.length} 个产物 → ${Math.round(
      (out.length - html.length) / 1024,
    )} KB 的 HTML`,
  )
}

if (process.argv[1] && process.argv[1].endsWith('inline-assets.mjs')) main()
