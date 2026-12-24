import { describe, it, expect } from 'vitest'
import { inlineAssets, resolveAsset } from './inline-assets.mjs'

const HTML = `<!doctype html>
<html><head>
<link rel="icon" href="/portfolio/favicon.svg" />
<script type="module" crossorigin src="/portfolio/assets/index-abc.js"></script>
<link rel="stylesheet" crossorigin href="/portfolio/assets/index-abc.css">
</head><body><div id="root"></div></body></html>`

const deps = {
  read: (p) => (p.endsWith('.js') ? 'console.log(1)' : 'body{color:red}'),
  exists: () => true,
}

describe('resolveAsset', () => {
  it('把站点绝对路径映射回 dist 里的文件', () => {
    expect(resolveAsset('/portfolio/assets/index-abc.js')).toMatch(/assets[\\/]index-abc\.js$/)
  })

  it('非 assets 路径返回 null', () => {
    expect(resolveAsset('/portfolio/favicon.svg')).toBeNull()
  })

  it('base 路径里也含 assets 时取最后一个 assets 目录', () => {
    expect(resolveAsset('/assets-portfolio/assets/index-abc.js')).toMatch(
      /assets[\\/]index-abc\.js$/,
    )
  })
})

describe('inlineAssets', () => {
  it('把 module 脚本与样式表内联进 HTML', () => {
    const { html, inlined } = inlineAssets(HTML, deps)
    expect(inlined).toHaveLength(2)
    expect(html).toContain('<script type="module">console.log(1)</script>')
    expect(html).toContain('<style>body{color:red}</style>')
    expect(html).not.toContain('crossorigin')
    expect(html).not.toContain('index-abc.js')
  })

  it('保留 favicon 等非脚本资源', () => {
    const { html } = inlineAssets(HTML, deps)
    expect(html).toContain('<link rel="icon" href="/portfolio/favicon.svg" />')
  })

  it('内容里出现 </script 时转义，避免提前闭合', () => {
    const { html } = inlineAssets(HTML, {
      ...deps,
      read: (p) => (p.endsWith('.js') ? 'var s="</script>"' : ''),
    })
    expect(html).toContain('<\\/script>')
    expect(html).not.toContain('"</script>"')
  })

  it('非 module 脚本不动', () => {
    const html = '<script src="/portfolio/assets/legacy.js"></script>'
    const { inlined } = inlineAssets(html, deps)
    expect(inlined).toHaveLength(0)
  })

  it('产物文件不存在时保持原样', () => {
    const { html, inlined } = inlineAssets(HTML, { ...deps, exists: () => false })
    expect(inlined).toHaveLength(0)
    expect(html).toContain('index-abc.js')
  })
})
