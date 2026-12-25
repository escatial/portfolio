import { Section } from '../components/Section'
import { Reveal } from '../components/Reveal'
import { learning } from '../content/site'

export function Learning() {
  return (
    <Section
      id="learning"
      eyebrow="持续输出"
      title="学习也有验收标准"
      lead={learning.lead}
    >
      <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {learning.items.map((item, i) => (
          <Reveal key={item.title} delay={i * 60}>
            <div className="border-l border-line pl-5">
              <h3 className="font-medium text-white">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{item.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
