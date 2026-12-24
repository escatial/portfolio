import { ArrowUpRight, Lock } from 'lucide-react'
import type { Project } from '../lib/types'
import { assetUrl, repoUrl } from '../lib/merge'
import { Tag } from './Tag'

export function FeaturedProject({ project, index }: { project: Project; index: number }) {
  const url = repoUrl(project)
  const flip = index % 2 === 1

  return (
    <article className="grid gap-8 border-t border-line py-14 first:border-t-0 lg:grid-cols-12 lg:gap-12">
      <div className={`lg:col-span-7 ${flip ? 'lg:order-2' : ''}`}>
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

      <div className={`lg:col-span-5 ${flip ? 'lg:order-1' : ''}`}>
        {project.shots?.length ? (
          <figure className="overflow-hidden rounded-xl border border-line bg-surface/40">
            <img
              src={assetUrl(project.shots[0].src)}
              alt={project.shots[0].alt}
              width={project.shots[0].width}
              height={project.shots[0].height}
              loading="lazy"
              className="w-full"
            />
            {project.shots[0].caption ? (
              <figcaption className="border-t border-line px-4 py-3 text-xs text-muted">
                {project.shots[0].caption}
              </figcaption>
            ) : null}
          </figure>
        ) : (
          <div className="rounded-xl border border-dashed border-line bg-surface/30 p-6">
            <p className="font-mono text-xs text-muted">该项目暂未提供界面截图</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {project.solution?.[0] ?? project.tagline}
            </p>
          </div>
        )}
      </div>
    </article>
  )
}
