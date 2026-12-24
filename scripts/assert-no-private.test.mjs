import { describe, it, expect } from 'vitest'
import { scanText } from './assert-no-private.mjs'

const config = {
  hiddenNames: ['税务rea', 'workTool'],
  privateRepoNames: ['workTool', 'fapiaoOCR'],
  forbiddenAccounts: ['maojiebc'],
}

describe('scanText', () => {
  it('干净文本不产生命中', () => {
    expect(scanText('一个干净的关于 Vue 与 FastAPI 的页面', config)).toEqual([])
  })

  it('命中隐藏名称', () => {
    const hits = scanText('项目 税务rea 的说明', config)
    expect(hits).toContain('hiddenName: 税务rea')
  })

  it('命中私有仓库 URL', () => {
    const hits = scanText('见 https://github.com/escatial/fapiaoOCR', config)
    expect(hits).toContain('privateRepoUrl: github.com/escatial/fapiaoOCR')
  })

  it('命中被禁账号', () => {
    const hits = scanText('来自 maojiebc 的内容', config)
    expect(hits).toContain('forbiddenAccount: maojiebc')
  })

  it('公开仓库 URL 不产生命中', () => {
    expect(scanText('见 https://github.com/escatial/literature', config)).toEqual([])
  })

  it('私有仓库名出现在正文也算命中', () => {
    const hits = scanText('这个仓库叫 workTool', config)
    expect(hits).toContain('hiddenName: workTool')
  })

  it('private-showcase 的项目名允许出现，只拦 URL', () => {
    // 发票 OCR / Excel 绘图插件 / 教案助手要在页面上介绍，不能被名字拦掉
    expect(scanText('发票 OCR（fapiaoOCR 项目）是可以展示的', config)).toEqual([])
  })
})
