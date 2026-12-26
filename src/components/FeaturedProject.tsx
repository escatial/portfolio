import { ArrowUpRight, Lock, Star, GitCommitVertical, Code2 } from 'lucide-react'
import type { Project } from '../lib/types'
import { assetUrl, repoUrl } from '../lib/merge'
import { Tag } from './Tag'

/** 把 ISO 时间渲染成 YYYY-MM-DD；拿不到就返回空串 */
function pushedDate(p: Project): string {
  if (!p.pushedAt) return '—'
  const d = new Date(p.pushedAt)
  if (Number.isNaN(d.getTime())) return '—'
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function FeaturedProject({ project, index }: { project: Project; index: number }) {
  const url = repoUrl(project)
  const flip = index % 2 === 1
  const shots = project.shots ?? []

  return (
    <article className="grid gap-10 border-t border-line py-16 lg:grid-cols-12 lg:gap-12">
      <div className={`lg:col-span-5 ${flip ? 'lg:order-2' : ''}`}>
        <div className="flex items-end gap-4">
          <span className="font-mono text-4xl leading-none text-accent/35">
            {String(index + 1).padStart(2, '0')}
          </span>
          <p className="eyebrow pb-1">{project.category}</p>
        </div>
        <h3 className="display mt-6 text-[1.75rem] leading-tight sm:text-[2rem]">{project.name}</h3>
        <p className="mt-4 text-base leading-[1.8] text-slate-300">{project.tagline}</p>

        {project.problem ? (
          <div className="mt-8">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent/80">
              痛点
            </h4>
            <p className="mt-3 text-sm leading-[1.9] text-muted">{project.problem}</p>
          </div>
        ) : null}

        {project.solution?.length ? (
          <div className="mt-8">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent/80">
              方案
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm leading-[1.85] text-slate-300">
              {project.solution.map((s) => (
                <li key={s} className="flex gap-3">
                  <span className="mt-2.5 h-px w-4 shrink-0 bg-accent/60" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {project.result ? (
          <div className="mt-8 border-l-2 border-accent/60 pl-4">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">结果</h4>
            <p className="mt-2 text-sm leading-[1.85] text-slate-200">{project.result}</p>
          </div>
        ) : null}

        {project.stack?.length ? (
          <div className="mt-8 flex flex-wrap gap-2">
            {project.stack.map((s) => (
              <Tag key={s}>{s}</Tag>
            ))}
          </div>
        ) : null}

        {project.privateNote ? (
          <p className="mt-8 inline-flex items-center gap-2 font-mono text-xs text-muted">
            <Lock className="h-3 w-3" /> {project.privateNote}
          </p>
        ) : url ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer noopener"
            className="btn btn-primary mt-8"
          >
            查看仓库 <ArrowUpRight className="h-4 w-4" />
          </a>
        ) : null}
      </div>

      <div className={`lg:col-span-7 ${flip ? 'lg:order-1' : ''}`}>
        {shots.length ? (
          <div className="space-y-6">
            {shots.map((shot, i) => (
              <figure
                key={shot.src}
                className="overflow-hidden rounded-xl border border-line bg-surface/40 shadow-[0_24px_60px_-40px_rgba(0,0,0,0.95)]"
              >
                <a
                  href={assetUrl(shot.src)}
                  target="_blank"
                  rel="noreferrer noopener"
                  title="在新标签页查看原图"
                  className="block"
                >
                  <img
                    src={assetUrl(shot.src)}
                    alt={shot.alt}
                    width={shot.width}
                    height={shot.height}
                    loading="lazy"
                    className={
                      shot.width && shot.width < 560
                        ? 'mx-auto w-auto max-w-full'
                        : 'w-full'
                    }
                  />
                </a>
                <figcaption className="flex items-start gap-3 border-t border-line px-4 py-3 text-xs leading-relaxed text-muted">
                  <span className="mt-0.5 shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                    {i === 0 ? '真实运行界面' : `界面 ${i + 1}`}
                  </span>
                  <span>{shot.caption ?? shot.alt}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="max-w-lg border-t border-line pt-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
              仓库事实 · 未附界面截图
            </p>
            <dl className="mt-5">
              <div className="flex items-center justify-between gap-4 border-b border-line py-3">
                <dt className="inline-flex items-center gap-2 text-sm text-muted">
                  <Code2 className="h-4 w-4" /> 主语言
                </dt>
                <dd className="font-mono text-sm text-slate-200">{project.lang ?? '多语言'}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-line py-3">
                <dt className="inline-flex items-center gap-2 text-sm text-muted">
                  <GitCommitVertical className="h-4 w-4" /> 最近提交
                </dt>
                <dd className="font-mono text-sm text-slate-200">{pushedDate(project)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-line py-3">
                <dt className="inline-flex items-center gap-2 text-sm text-muted">
                  <Star className="h-4 w-4" /> Star
                </dt>
                <dd className="font-mono text-sm text-slate-200">{project.stars ?? 0}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-muted/80">
              这个项目以代码与文档交付，没有可展示的操作界面；上面三项都能在仓库里直接核对。
            </p>
          </div>
        )}
      </div>
    </article>
  )
}
