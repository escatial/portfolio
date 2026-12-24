import { writeFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const OUT = join(ROOT, 'src', 'data', 'repos.generated.json')
const OWNER = 'escatial'
const PER_PAGE = 100

/**
 * 数据完整性错误：一旦发生必须显式失败，绝不允许把残缺数据写进数据文件。
 * 典型场景——接口返回非数组、拉不到仓库列表、某个 fork 的上游查询失败。
 */
export class DataIntegrityError extends Error {}

function gh(args) {
  const out = execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  return JSON.parse(out)
}

/** 分页拉取全部仓库。列表接口返回非数组时视为异常，绝不静默变成空列表。 */
export function listRepos(fetchJson = gh) {
  const repos = []
  for (let page = 1; ; page++) {
    const res = fetchJson([
      'api',
      `users/${OWNER}/repos?per_page=${PER_PAGE}&type=owner&sort=pushed&page=${page}`,
    ])
    if (!Array.isArray(res)) {
      throw new DataIntegrityError(`第 ${page} 页返回的不是数组（${typeof res}），拒绝写入空列表`)
    }
    repos.push(...res)
    if (res.length < PER_PAGE) break
  }
  if (repos.length === 0) {
    throw new DataIntegrityError('仓库列表为空，拒绝清空 repos.generated.json')
  }
  return repos
}

/** 列表接口不返回 parent，需逐个 fork 仓库补取上游；任何一条失败都不写文件。 */
export function withParents(repos, fetchJson = gh) {
  const failures = []
  for (const r of repos.filter((x) => x.fork)) {
    try {
      const detail = fetchJson(['api', `repos/${OWNER}/${r.name}`])
      r.parent_full_name = detail.parent ? detail.parent.full_name : null
    } catch (err) {
      failures.push(`${r.name}（${String(err.message).split('\n')[0]}）`)
    }
  }
  if (failures.length) {
    throw new DataIntegrityError(
      `以下 fork 仓库的上游查询失败：${failures.join('、')}。已保留既有数据文件，不写入残缺上游信息。`,
    )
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

/**
 * 同步入口。返回 0 表示成功，返回 1 表示失败（数据文件保持原样）。
 * deps 可注入 fetchJson 与输出路径，便于测试文件级保证。
 */
export function main(deps = {}) {
  const fetchJson = deps.fetchJson ?? gh
  const out = deps.out ?? OUT
  let metas
  try {
    metas = withParents(listRepos(fetchJson), fetchJson).map(toMeta)
  } catch (err) {
    console.error(`sync-projects: ${err.message}`)
    if (err instanceof DataIntegrityError) {
      console.error(`sync-projects: 数据不完整，${out} 保持原样未改`)
      return 1
    }
    console.warn('sync-projects: 拉取失败，保留既有 repos.generated.json')
    if (existsSync(out)) return 0
    console.error('sync-projects: 无既有数据可用')
    return 1
  }
  metas.sort((a, b) => (a.pushed_at < b.pushed_at ? 1 : -1))
  writeFileSync(out, JSON.stringify(metas, null, 2) + '\n', 'utf8')
  console.log(`sync-projects: 已写入 ${metas.length} 个仓库 → ${out}`)
  return 0
}

const invoked = process.argv[1] ? resolve(process.argv[1]) : ''
const self = fileURLToPath(import.meta.url)
const norm = (p) => (process.platform === 'win32' ? p.toLowerCase() : p)
if (norm(invoked) === norm(self)) process.exit(main())
