import { Section } from '../components/Section'
import { Reveal } from '../components/Reveal'
import { Tag } from '../components/Tag'
import { capabilities } from '../content/site'

export function Capabilities() {
  return (
    <Section
      id="capabilities"
      eyebrow="能力概览"
      title="四条主线，同一种做法"
      lead={capabilities.lead}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {capabilities.items.map((item, i) => (
          <Reveal key={item.title} delay={i * 60}>
            <div className="card h-full">
              <h3 className="text-lg font-medium text-white">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{item.body}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {item.tags.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
