import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const source = readFileSync(resolve(process.cwd(), 'src/components/ProjectCard.tsx'), 'utf8')

/**
 * 历史缺陷：fork 行的「上游链接」曾经被放进仓库链接的 <a> 内部，形成嵌套 <a>，
 * 既是无效 HTML，也会让上游链接无法独立点击。这里用源码级不变式锁住结构。
 */
describe('归档行的链接结构', () => {
  it('上游链接不在仓库链接的 <a> 内部', () => {
    const repoAnchorStart = source.indexOf('href={url}')
    expect(repoAnchorStart).toBeGreaterThan(-1)

    const repoAnchorEnd = source.indexOf('</a>', repoAnchorStart)
    expect(repoAnchorEnd).toBeGreaterThan(-1)

    // 有链接的分支里，上游链接的渲染位置必须在仓库 </a> 之后
    const upstreamRender = source.lastIndexOf('{upstream}')
    expect(upstreamRender).toBeGreaterThan(-1)

    expect(upstreamRender).toBeGreaterThan(repoAnchorEnd)
  })

  it('上游链接本身是独立的 <a>，且指向第三方 owner/repo', () => {
    expect(source).toContain('https://github.com/${project.upstream}')
    const upstreamAnchor = source.indexOf('https://github.com/${project.upstream}')
    const anchorOpen = source.lastIndexOf('<a', upstreamAnchor)
    const anchorClose = source.indexOf('</a>', upstreamAnchor)
    expect(anchorOpen).toBeGreaterThan(-1)
    expect(anchorClose).toBeGreaterThan(anchorOpen)
  })

  it('fork 行渲染「收录」角标', () => {
    expect(source).toContain('收录')
  })
})
