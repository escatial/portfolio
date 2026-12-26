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
      index="02 / 07"
      eyebrow="精选项目"
      title={`${list.length} 个能直接上手用的东西`}
      lead="每个项目都按同一个结构写：先说清要解决的痛点，再说解法与工程取舍，最后给可验证的结果。配图全部是本机跑起来的真实界面，不是效果图。"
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
