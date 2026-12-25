import { ArrowRight } from 'lucide-react'
import { hero } from '../content/site'
import { projects } from '../data/projects'

/** Hero 里的数字全部来自仓库真实数据，不写死 */
function stats() {
  const originals = projects.filter((p) => p.tier === 'original').length
  const forks = projects.filter((p) => p.tier === 'fork').length
  const featured = projects.filter((p) => p.featured && p.tier !== 'private-showcase').length
  const shots = projects.reduce((n, p) => n + (p.shots?.length ?? 0), 0)
  return [
    { value: String(originals), label: '个公开原创仓库' },
    { value: String(featured), label: '个精选项目' },
    { value: String(shots), label: '张真实运行截图' },
    { value: String(forks), label: '个第三方项目收录' },
  ]
}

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

      <dl className="mt-14 grid max-w-3xl grid-cols-2 gap-x-6 gap-y-6 border-y border-line py-6 sm:grid-cols-4">
        {stats().map((s) => (
          <div key={s.label}>
            <dt className="font-mono text-2xl font-semibold text-white sm:text-3xl">{s.value}</dt>
            <dd className="mt-1 text-xs leading-relaxed text-muted">{s.label}</dd>
          </div>
        ))}
      </dl>

      <ul className="mt-8 flex flex-wrap gap-2">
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
