/**
 * 构建产物泄漏检查。
 *
 * 语义说明：
 * - `privateRepoNames` 只禁止私有仓库名的 **URL 形态**（`github.com/escatial/<name>`），
 *   因为页面需要用中文项目名介绍这些仓库，仓库链接本身才是泄漏。
 * - 裸技术名词（如 `OpenCV`、`Matlab` 等）出现在文案或技术栈标签里属于正常技术描述，
 *   不构成泄漏，因此不作为命中项。
 * - `hiddenNames` 与 `forbiddenAccounts` 例外：它们是禁止出现在页面上的字面串，
 *   以裸词形式命中即算问题。
 */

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
