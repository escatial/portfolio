import { Section } from '../components/Section'
import { Reveal } from '../components/Reveal'
import { learning } from '../content/site'

export function Learning() {
  return (
    <Section
      id="learning"
      index="06 / 07"
      eyebrow="持续输出"
      title="学习也有验收标准"
      lead={learning.lead}
    >
      <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
        {learning.items.map((item, i) => (
          <Reveal key={item.title} delay={i * 60}>
            <div className="border-t border-line pt-5">
              <p className="font-mono text-[11px] tracking-[0.2em] text-accent/70">
                {String(i + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-3 text-base font-medium text-white">{item.title}</h3>
              <p className="mt-2.5 text-sm leading-[1.85] text-muted">{item.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
