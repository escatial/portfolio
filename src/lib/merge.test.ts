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

  it('curated 指定 fork tier 时上游跟随 tier 而非 repo.fork', () => {
    const r = mergeProjects(
      [meta({ name: 'demo', fork: false, parent_full_name: 'upstream/thing' })],
      { demo: { tier: 'fork' } },
      [],
    )
    expect(r[0].tier).toBe('fork')
    expect(r[0].upstream).toBe('upstream/thing')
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

  it('私有 showcase 即使 featured 为真也不进精选列表', () => {
    const r = mergeProjects([], {}, [standalone({ featured: true, featuredOrder: 1 })])
    expect(featuredProjects(r)).toHaveLength(0)
  })
})
