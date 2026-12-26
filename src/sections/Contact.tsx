import { ArrowUpRight, Mail } from 'lucide-react'
import { Section } from '../components/Section'
import { contact } from '../content/site'

export function Contact() {
  return (
    <Section
      id="contact"
      index="07 / 07"
      eyebrow="联系方式"
      title="聊聊你的问题"
      lead={contact.lead}
    >
      <div className="border-t border-line">
        {contact.items.map((item) => (
          <a
            key={item.label}
            href={item.href}
            target={item.href.startsWith('http') ? '_blank' : undefined}
            rel={item.href.startsWith('http') ? 'noreferrer noopener' : undefined}
            className="group flex items-center justify-between gap-6 border-b border-line py-6 transition-colors duration-200 hover:bg-white/[0.02]"
          >
            <span className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-8">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent/80">
                {item.label}
              </span>
              <span className="text-lg text-white sm:text-xl">{item.value}</span>
            </span>
            {item.href.startsWith('mailto:') ? (
              <Mail className="h-5 w-5 shrink-0 text-muted transition-colors group-hover:text-accent" />
            ) : (
              <ArrowUpRight className="h-5 w-5 shrink-0 text-muted transition-colors group-hover:text-accent" />
            )}
          </a>
        ))}
      </div>
    </Section>
  )
}
