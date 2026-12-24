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
