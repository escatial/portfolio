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
    { value: String(originals), label: '公开原创仓库' },
    { value: String(featured), label: '精选项目' },
    { value: String(shots), label: '张真实运行截图' },
    { value: String(forks), label: '个第三方项目收录' },
  ]
}

export function Hero() {
  return (
    <header className="shell pb-20 pt-12 sm:pb-28 sm:pt-16">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line pb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        <span>escatial</span>
        <span className="text-accent">{hero.role}</span>
        <span>作品集 · 持续更新</span>
      </div>

      <h1 className="display mt-14 text-[3.25rem] leading-[0.98] sm:text-[5.25rem]">
        {hero.name}
      </h1>

      <p className="mt-9 max-w-3xl text-xl leading-[1.55] text-slate-200 sm:text-[1.75rem]">
        {hero.headline}
      </p>

      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="max-w-xl text-base leading-[1.9] text-muted">{hero.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={hero.primaryCta.href} className="btn btn-primary">
              {hero.primaryCta.label} <ArrowRight className="h-4 w-4" />
            </a>
            <a href={hero.secondaryCta.href} className="btn">
              {hero.secondaryCta.label}
            </a>
          </div>
        </div>

        <dl className="lg:col-span-5">
          {stats().map((s) => (
            <div
              key={s.label}
              className="flex items-baseline justify-between gap-6 border-b border-line py-4 first:border-t"
            >
              <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                {s.label}
              </dt>
              <dd className="font-mono text-2xl text-white">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <p className="mt-16 border-t border-line pt-5 font-mono text-xs leading-[2] text-muted">
        {hero.stack.join(' · ')}
      </p>
    </header>
  )
}
