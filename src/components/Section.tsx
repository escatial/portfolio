import type { ReactNode } from 'react'

export function Section({
  id,
  eyebrow,
  title,
  lead,
  children,
}: {
  id: string
  eyebrow: string
  title: string
  lead?: string
  children: ReactNode
}) {
  return (
    <section id={id} className="shell py-20 sm:py-28">
      <header className="max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {title}
        </h2>
        {lead ? <p className="mt-4 text-base leading-relaxed text-muted">{lead}</p> : null}
      </header>
      <div className="mt-10">{children}</div>
    </section>
  )
}
