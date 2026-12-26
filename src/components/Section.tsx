import type { ReactNode } from 'react'

export function Section({
  id,
  index,
  eyebrow,
  title,
  lead,
  children,
}: {
  id: string
  index: string
  eyebrow: string
  title: string
  lead?: string
  children: ReactNode
}) {
  return (
    <section id={id} className="shell py-20 sm:py-28">
      <div className="border-t border-line pt-6">
        <div className="flex items-baseline justify-between gap-6">
          <p className="eyebrow">{eyebrow}</p>
          <p className="font-mono text-[11px] tracking-[0.2em] text-muted/60">{index}</p>
        </div>
        <h2 className="display mt-6 max-w-3xl text-[2rem] leading-[1.12] sm:text-[2.75rem]">
          {title}
        </h2>
        {lead ? (
          <p className="mt-6 max-w-2xl text-base leading-[1.85] text-muted">{lead}</p>
        ) : null}
      </div>
      <div className="mt-14">{children}</div>
    </section>
  )
}
