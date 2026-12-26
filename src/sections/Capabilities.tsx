import { Section } from '../components/Section'
import { Reveal } from '../components/Reveal'
import { Tag } from '../components/Tag'
import { capabilities } from '../content/site'

export function Capabilities() {
  return (
    <Section
      id="capabilities"
      index="03 / 07"
      eyebrow="能力概览"
      title="四条主线，同一种做法"
      lead={capabilities.lead}
    >
      <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {capabilities.items.map((item, i) => (
          <Reveal key={item.title} delay={i * 60}>
            <div className="h-full border-t border-line pt-5">
              <span className="font-mono text-3xl leading-none text-accent/35">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-4 text-lg font-medium leading-snug text-white">{item.title}</h3>
              <p className="mt-3 text-sm leading-[1.85] text-muted">{item.body}</p>
              <div className="mt-5 flex flex-wrap gap-1.5">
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
