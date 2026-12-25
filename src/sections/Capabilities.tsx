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
      <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {capabilities.items.map((item, i) => (
          <Reveal key={item.title} delay={i * 60}>
            <div className="h-full">
              <p className="font-mono text-xs text-accent/80">
                {String(i + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-3 text-base font-medium leading-snug text-white">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{item.body}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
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
