import { ArrowUpRight, Mail } from 'lucide-react'
import { Section } from '../components/Section'
import { contact } from '../content/site'

export function Contact() {
  return (
    <Section
      id="contact"
      eyebrow="联系方式"
      title="聊聊你的问题"
      lead={contact.lead}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {contact.items.map((item) => (
          <a
            key={item.label}
            href={item.href}
            target={item.href.startsWith('http') ? '_blank' : undefined}
            rel={item.href.startsWith('http') ? 'noreferrer noopener' : undefined}
            className="card group flex items-center justify-between"
          >
            <span>
              <span className="block font-mono text-xs uppercase tracking-[0.15em] text-muted">
                {item.label}
              </span>
              <span className="mt-2 block text-base text-white">{item.value}</span>
            </span>
            {item.href.startsWith('mailto:') ? (
              <Mail className="h-5 w-5 text-muted transition-colors group-hover:text-accent" />
            ) : (
              <ArrowUpRight className="h-5 w-5 text-muted transition-colors group-hover:text-accent" />
            )}
          </a>
        ))}
      </div>
    </Section>
  )
}
