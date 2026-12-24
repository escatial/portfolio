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
      upstream: tier === 'fork' ? repo.parent_full_name ?? undefined : undefined,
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
    .filter((p) => p.featured && p.tier !== 'private-showcase')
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
