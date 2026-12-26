import { Lock } from 'lucide-react'
import { Section } from '../components/Section'
import { Reveal } from '../components/Reveal'
import { Tag } from '../components/Tag'
import { assetUrl } from '../lib/merge'
import { projects } from '../data/projects'

export function PrivateShowcase() {
  const list = projects.filter((p) => p.tier === 'private-showcase')
  return (
    <Section
      id="private"
      index="04 / 07"
      eyebrow="私有项目"
      title="仓库未公开，但东西是真的"
      lead="下面四个项目代码没有开源，内容属实。它们反映的是我实际交付过的形态——本地原型、服务、桌面程序、Excel 插件。演示与细节可以私下提供。"
    >
      <div className="grid gap-8 lg:grid-cols-3 lg:gap-6">
        {list.map((p, i) => (
          <Reveal key={p.slug} delay={i * 60}>
            <div className="flex h-full flex-col border-t border-line pt-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-medium text-white">{p.name}</h3>
                <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-accent/80">
                  <Lock className="h-3 w-3" /> 私有
                </span>
              </div>
              <p className="mt-3 text-sm leading-[1.85] text-muted">{p.tagline}</p>
              {p.problem ? (
                <div className="mt-6">
                  <h4 className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent/80">
                    痛点
                  </h4>
                  <p className="mt-2.5 text-sm leading-[1.85] text-slate-300">{p.problem}</p>
                </div>
              ) : null}
              {p.solution?.length ? (
                <div className="mt-6">
                  <h4 className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent/80">
                    实现方式
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-sm leading-[1.85] text-slate-300">
                    {p.solution.map((s) => (
                      <li key={s} className="flex gap-3">
                        <span className="mt-2.5 h-px w-4 shrink-0 bg-accent/60" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {p.result ? (
                <p className="mt-6 border-l-2 border-accent/60 pl-4 text-sm leading-[1.85] text-slate-200">
                  {p.result}
                </p>
              ) : null}
              {p.shots?.length ? (
                <div className="mt-6 space-y-3">
                  {p.shots.map((shot) => (
                    <figure
                      key={shot.src}
                      className="overflow-hidden rounded-lg border border-line bg-surface/40"
                    >
                      <img
                        src={assetUrl(shot.src)}
                        alt={shot.alt}
                        width={shot.width}
                        height={shot.height}
                        loading="lazy"
                        className="w-full"
                      />
                      {shot.caption ? (
                        <figcaption className="border-t border-line px-4 py-3 text-xs leading-relaxed text-muted">
                          {shot.caption}
                        </figcaption>
                      ) : null}
                    </figure>
                  ))}
                </div>
              ) : null}
              {p.stack?.length ? (
                <div className="mt-6 flex flex-wrap gap-2">
                  {p.stack.map((s) => (
                    <Tag key={s}>{s}</Tag>
                  ))}
                </div>
              ) : null}
              <p className="mt-auto pt-6 font-mono text-xs text-muted/70">{p.privateNote}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
