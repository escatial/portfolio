import { describe, it, expect } from 'vitest'
import { projects } from './projects'
import { featuredProjects, repoUrl } from '../lib/merge'

/** 精选项目的 slug 与顺序即页面上 S1 的展示顺序，改动需同步这里 */
const FEATURED_SLUGS = [
  'literature',
  'simulink-tool',
  'prompt-plugin',
  'doc-parsing',
  'core-journal',
  'point-draw',
  'agent-skills',
  'ai-learning-playbook',
]

const privates = () => projects.filter((p) => p.tier === 'private-showcase')

describe('精选项目', () => {
  it('恰好 8 个精选项目', () => {
    expect(featuredProjects(projects)).toHaveLength(8)
  })

  it('按 featuredOrder 升序对应到预期的 8 个 slug', () => {
    expect(featuredProjects(projects).map((p) => p.slug)).toEqual(FEATURED_SLUGS)
  })

  it('精选列表里不含任何 private-showcase 项目', () => {
    const featured = featuredProjects(projects)
    expect(featured.filter((p) => p.tier === 'private-showcase')).toHaveLength(0)
    expect(featured.map((p) => p.slug)).not.toContain('simulink-workbench')
  })

  it('公开仓库 simulink-tool 不挂图件（原型图归私有项目）', () => {
    const tool = projects.find((p) => p.slug === 'simulink-tool')
    expect(tool).toBeDefined()
    expect(tool?.shots).toBeUndefined()
  })
})

describe('私有 showcase 项目', () => {
  it('恰好 4 个，且包含 simulink-workbench', () => {
    const list = privates()
    expect(list).toHaveLength(4)
    expect(list.map((p) => p.slug)).toContain('simulink-workbench')
  })

  it('任何私有项目都不带 repo 字段，repoUrl() 返回 undefined', () => {
    for (const p of privates()) {
      expect(p.repo).toBeUndefined()
      expect(repoUrl(p)).toBeUndefined()
    }
  })

  it('每个私有项目的 privateNote 都标明「私有项目」', () => {
    for (const p of privates()) {
      expect(p.privateNote ?? '').toContain('私有项目')
    }
  })

  it('simulink-workbench 保留三张图件', () => {
    const workbench = privates().find((p) => p.slug === 'simulink-workbench')
    expect(workbench?.shots).toHaveLength(3)
  })
})

describe('技术栈必须与项目真实依赖一致', () => {
  it('simulink-workbench 的 stack 锁定为原型的四项真实依赖', () => {
    const workbench = privates().find((p) => p.slug === 'simulink-workbench')
    expect(workbench?.stack).toEqual([
      'Node.js 22',
      'Ajv / JSON Schema 校验',
      'SVG 连线图生成',
      'MATLAB 脚本生成',
    ])
  })

  it('任何项目的 stack 都不得出现臆造的隧道依赖', () => {
    for (const p of projects) {
      for (const s of p.stack ?? []) {
        expect(s).not.toMatch(/SSH|隧道|跳板/)
      }
    }
  })

  it('纯 JavaScript 的项目不得宣称 TypeScript', () => {
    const pointDraw = projects.find((p) => p.slug === 'point-draw')
    expect(pointDraw?.stack).toEqual(['Vue 3', 'Vite', 'Tailwind CSS'])
    expect(pointDraw?.stack).not.toContain('TypeScript')

    const lessonPlan = privates().find((p) => p.slug === 'lesson-plan-assistant')
    expect(lessonPlan?.stack).toEqual(['FastAPI', 'Vue 3', 'Vite'])
    expect(lessonPlan?.stack).not.toContain('TypeScript')
  })
})
