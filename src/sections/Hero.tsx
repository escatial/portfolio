import { ArrowRight } from 'lucide-react'
import { hero } from '../content/site'

export function Hero() {
  return (
    <header className="shell flex min-h-[85vh] flex-col justify-center py-24">
      <p className="eyebrow">{hero.role}</p>
      <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-6xl">
        {hero.name}
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl">
        {hero.headline}
      </p>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{hero.intro}</p>

      <div className="mt-9 flex flex-wrap gap-3">
        <a href={hero.primaryCta.href} className="btn btn-primary">
          {hero.primaryCta.label} <ArrowRight className="h-4 w-4" />
        </a>
        <a href={hero.secondaryCta.href} className="btn">
          {hero.secondaryCta.label}
        </a>
      </div>

      <ul className="mt-12 flex flex-wrap gap-2">
        {hero.stack.map((s) => (
          <li
            key={s}
            className="rounded-md border border-line bg-white/[0.03] px-2.5 py-1 font-mono text-xs text-muted"
          >
            {s}
          </li>
        ))}
      </ul>
    </header>
  )
}
