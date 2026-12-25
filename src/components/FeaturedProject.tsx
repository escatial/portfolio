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
    <article className="grid gap-8 border-t border-line py-14 lg:grid-cols-12 lg:gap-12">
      <div className={`lg:col-span-5 ${flip ? 'lg:order-2' : ''}`}>
        <p className="eyebrow">
          {String(index + 1).padStart(2, '0')} / {project.category}
        </p>
        <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          {project.name}
        </h3>
        <p className="mt-3 text-base leading-relaxed text-slate-300">{project.tagline}</p>

        {project.problem ? (
          <div className="mt-6">
            <h4 className="font-mono text-xs uppercase tracking-[0.15em] text-muted">痛点</h4>
            <p className="mt-2 text-sm leading-relaxed text-muted">{project.problem}</p>
          </div>
        ) : null}

        {project.solution?.length ? (
          <div className="mt-6">
            <h4 className="font-mono text-xs uppercase tracking-[0.15em] text-muted">方案</h4>
            <ul className="mt-2 space-y-2 text-sm leading-relaxed text-slate-300">
              {project.solution.map((s) => (
                <li key={s} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {project.result ? (
          <div className="mt-6 rounded-lg border border-accent/25 bg-accent/[0.06] p-4">
            <h4 className="font-mono text-xs uppercase tracking-[0.15em] text-accent">结果</h4>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">{project.result}</p>
          </div>
        ) : null}

        {project.stack?.length ? (
          <div className="mt-6 flex flex-wrap gap-2">
            {project.stack.map((s) => (
              <Tag key={s}>{s}</Tag>
            ))}
          </div>
        ) : null}

        {project.privateNote ? (
          <p className="mt-6 inline-flex items-center gap-2 rounded-lg border border-line bg-white/[0.03] px-3 py-2 font-mono text-xs text-muted">
            <Lock className="h-3 w-3" /> {project.privateNote}
          </p>
        ) : url ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer noopener"
            className="btn btn-primary mt-7"
          >
            查看仓库 <ArrowUpRight className="h-4 w-4" />
          </a>
        ) : null}
      </div>

      <div className={`lg:col-span-7 ${flip ? 'lg:order-1' : ''}`}>
        {shots.length ? (
          <div className="space-y-4">
            {shots.map((shot, i) => (
              <figure
                key={shot.src}
                className="overflow-hidden rounded-xl border border-line bg-surface/40 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.9)]"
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
                <figcaption className="flex items-start gap-2 border-t border-line px-4 py-3 text-xs leading-relaxed text-muted">
                  <span className="mt-0.5 shrink-0 rounded border border-accent/40 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                    {i === 0 ? '真实运行界面' : '界面 ' + (i + 1)}
                  </span>
                  <span>{shot.caption ?? shot.alt}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="max-w-lg rounded-xl border border-line bg-surface/40 p-5">
            <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted">
              仓库事实（未附界面截图）
            </p>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4 border-b border-line/60 pb-3">
                <dt className="inline-flex items-center gap-2 text-muted">
                  <Code2 className="h-4 w-4" /> 主语言
                </dt>
                <dd className="text-slate-200">{project.lang ?? '多语言'}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-line/60 pb-3">
                <dt className="inline-flex items-center gap-2 text-muted">
                  <GitCommitVertical className="h-4 w-4" /> 最近提交
                </dt>
                <dd className="text-slate-200">{pushedDate(project)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="inline-flex items-center gap-2 text-muted">
                  <Star className="h-4 w-4" /> Star
                </dt>
                <dd className="text-slate-200">{project.stars ?? 0}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              这个项目以代码与文档交付，没有可展示的操作界面；上面三项都能在仓库里直接核对。
            </p>
          </div>
        )}
      </div>
    </article>
  )
}
