import { ArrowUpRight, GitFork, Star } from 'lucide-react'
import type { Project } from '../lib/types'
import { repoUrl } from '../lib/merge'

/** 归档区的一行式条目：名称 / 一句话 / 元信息 */
export function ProjectCard({ project }: { project: Project }) {
  const url = repoUrl(project)
  const isFork = project.tier === 'fork'
  const updated = project.pushedAt ? project.pushedAt.slice(0, 10) : ''

  const meta = (
    <span className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-muted/70">
      {project.lang ? <span>{project.lang}</span> : null}
      {project.stars ? (
        <span className="inline-flex items-center gap-1">
          <Star className="h-3 w-3" /> {project.stars}
        </span>
      ) : null}
      {updated ? <span>{updated}</span> : null}
    </span>
  )

  const name = (
    <span className="flex items-center gap-2.5">
      <span className="font-medium text-white">{project.name}</span>
      {isFork ? (
        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-accent/80">
          <GitFork className="h-3 w-3" /> 收录
        </span>
      ) : null}
    </span>
  )

  const upstream =
    isFork && project.upstream ? (
      <span className="col-span-full mt-1 font-mono text-[11px] text-muted/60">
        上游{' '}
        <a
          href={`https://github.com/${project.upstream}`}
          target="_blank"
          rel="noreferrer noopener"
          className="underline decoration-line underline-offset-2 hover:text-accent"
        >
          {project.upstream}
        </a>
      </span>
    ) : null

  if (!url) {
    return (
      <li className="border-b border-line">
        <div className="grid gap-x-6 gap-y-1 px-2 py-5 sm:grid-cols-12 sm:items-baseline">
          <span className="sm:col-span-4">{name}</span>
          <span className="sm:col-span-5 text-sm leading-relaxed text-muted">
            {project.tagline}
          </span>
          <span className="sm:col-span-3 sm:text-right">{meta}</span>
          {upstream}
        </div>
      </li>
    )
  }

  return (
    <li className="border-b border-line">
      <a
        href={url}
        target="_blank"
        rel="noreferrer noopener"
        className="row-link group grid gap-x-6 gap-y-1 px-2 py-5 sm:grid-cols-12 sm:items-baseline"
      >
        <span className="sm:col-span-4">{name}</span>
        <span className="sm:col-span-5 text-sm leading-relaxed text-muted">
          {project.tagline}
        </span>
        <span className="sm:col-span-3 flex items-center justify-between gap-3 sm:justify-end">
          {meta}
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-accent opacity-0 transition-opacity group-hover:opacity-100" />
        </span>
        {upstream}
      </a>
    </li>
  )
}
