import { describe, it, expect } from 'vitest'
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { listRepos, withParents, main, DataIntegrityError } from './sync-projects.mjs'

const repo = (name, over = {}) => ({
  name,
  description: null,
  html_url: `https://github.com/escatial/${name}`,
  language: 'Python',
  stargazers_count: 0,
  pushed_at: '2026-01-01T00:00:00Z',
  fork: false,
  topics: [],
  ...over,
})

/** 构造一个假的 gh api 调用：按调用次序返回预置结果 */
const fakeGh = (results) => {
  const calls = []
  const fn = (args) => {
    calls.push(args.join(' '))
    const next = results.shift()
    if (next instanceof Error) throw next
    return next
  }
  fn.calls = calls
  return fn
}

describe('listRepos', () => {
  it('翻页取回全部仓库', () => {
    const page1 = Array.from({ length: 100 }, (_, i) => repo(`r${i}`))
    const page2 = [repo('last')]
    const gh = fakeGh([page1, page2])
    const all = listRepos(gh)
    expect(all).toHaveLength(101)
    expect(gh.calls).toHaveLength(2)
    expect(gh.calls[0]).toContain('per_page=100')
    expect(gh.calls[0]).toContain('page=1')
    expect(gh.calls[1]).toContain('page=2')
  })

  it('接口返回非数组时报数据完整性错误，而不是写成空列表', () => {
    const gh = fakeGh([{ message: 'API rate limit exceeded' }])
    expect(() => listRepos(gh)).toThrow(DataIntegrityError)
  })

  it('拉到 0 个仓库时拒绝清空既有数据', () => {
    const gh = fakeGh([[]])
    expect(() => listRepos(gh)).toThrow(DataIntegrityError)
  })
})

describe('withParents', () => {
  it('为 fork 补齐上游仓库名', () => {
    const repos = [repo('mine', { fork: true })]
    const gh = fakeGh([{ parent: { full_name: 'upstream/thing' } }])
    expect(withParents(repos, gh)[0].parent_full_name).toBe('upstream/thing')
  })

  it('非 fork 仓库不触发额外请求', () => {
    const gh = fakeGh([])
    const repos = [repo('plain')]
    expect(withParents(repos, gh)[0].parent_full_name ?? null).toBeNull()
    expect(gh.calls).toHaveLength(0)
  })

  it('上游查询失败时报错并点名仓库，不再静默吞掉', () => {
    const repos = [repo('broken-fork', { fork: true })]
    const gh = fakeGh([new Error('gh: Not Found (HTTP 404)')])
    expect(() => withParents(repos, gh)).toThrow(DataIntegrityError)
    expect(() => withParents(repos, fakeGh([new Error('gh: Not Found (HTTP 404)')]))).toThrow(
      /broken-fork/,
    )
  })
})

describe('main 的文件级保证', () => {
  const withTempOut = (fn) => {
    const dir = mkdtempSync(join(tmpdir(), 'sync-projects-test-'))
    const out = join(dir, 'repos.generated.json')
    const silence = { log: console.log, warn: console.warn, error: console.error }
    console.log = () => {}
    console.warn = () => {}
    console.error = () => {}
    try {
      fn(out)
    } finally {
      Object.assign(console, silence)
      rmSync(dir, { recursive: true, force: true })
    }
  }

  it('上游查询失败时不改写数据文件，并返回非 0', () => {
    withTempOut((out) => {
      writeFileSync(out, 'ORIGINAL', 'utf8')
      const gh = fakeGh([[repo('fork-a', { fork: true })], new Error('gh: boom')])
      const code = main({ fetchJson: gh, out })
      expect(code).toBe(1)
      expect(readFileSync(out, 'utf8')).toBe('ORIGINAL')
    })
  })

  it('接口返回非数组时不改写数据文件，并返回非 0', () => {
    withTempOut((out) => {
      writeFileSync(out, 'ORIGINAL', 'utf8')
      const gh = fakeGh([{ message: 'rate limited' }])
      const code = main({ fetchJson: gh, out })
      expect(code).toBe(1)
      expect(readFileSync(out, 'utf8')).toBe('ORIGINAL')
    })
  })

  it('成功时把分页拉到的全部仓库写入数据文件', () => {
    withTempOut((out) => {
      const page1 = Array.from({ length: 100 }, (_, i) => repo(`r${i}`))
      const page2 = [repo('last')]
      const gh = fakeGh([page1, page2])
      const code = main({ fetchJson: gh, out })
      expect(code).toBe(0)
      const written = JSON.parse(readFileSync(out, 'utf8'))
      expect(written).toHaveLength(101)
    })
  })
})
