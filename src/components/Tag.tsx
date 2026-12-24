import type { ReactNode } from 'react'

export function Tag({
  children,
  tone = 'default',
}: {
  children: ReactNode
  tone?: 'default' | 'accent'
}) {
  const cls =
    tone === 'accent'
      ? 'border-accent/40 bg-accent/10 text-accent'
      : 'border-line bg-white/[0.03] text-muted'
  return (
    <span className={`inline-flex items-center rounded-md border px-2.5 py-1 font-mono text-xs ${cls}`}>
      {children}
    </span>
  )
}
