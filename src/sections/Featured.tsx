import { Section } from '../components/Section'
import { Reveal } from '../components/Reveal'
import { FeaturedProject } from '../components/FeaturedProject'
import { featuredProjects } from '../lib/merge'
import { projects } from '../data/projects'

export function Featured() {
  const list = featuredProjects(projects)
  return (
    <Section
      id="featured"
      eyebrow="精选项目"
      title="八个能直接上手用的东西"
      lead="每个项目都按同一个结构写：先说清要解决的痛点，再说解法与工程取舍，最后给可验证的结果。仓库链接一律指向公开源码。"
    >
      <div>
        {list.map((p, i) => (
          <Reveal key={p.slug}>
            <FeaturedProject project={p} index={i} />
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
