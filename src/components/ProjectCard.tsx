import { ArrowUpRight, GitFork, Star } from 'lucide-react'
import type { Project } from '../lib/types'
import { repoUrl } from '../lib/merge'
import { Tag } from './Tag'

export function ProjectCard({ project }: { project: Project }) {
  const url = repoUrl(project)
  const isFork = project.tier === 'fork'
  const updated = project.pushedAt ? project.pushedAt.slice(0, 10) : ''

  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-medium text-white">{project.name}</h3>
        {isFork ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line px-2 py-0.5 font-mono text-[10px] text-muted">
            <GitFork className="h-3 w-3" /> 收录
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted">{project.tagline}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
        {project.lang ? <Tag>{project.lang}</Tag> : null}
        {project.stars ? (
          <span className="inline-flex items-center gap-1 font-mono">
            <Star className="h-3 w-3" /> {project.stars}
          </span>
        ) : null}
        {updated ? <span className="font-mono">{updated}</span> : null}
      </div>
    </>
  )

  const upstreamRow =
    isFork && project.upstream ? (
      <p className="mt-3 truncate font-mono text-[11px] text-muted/70">
        上游{' '}
        <a
          href={`https://github.com/${project.upstream}`}
          target="_blank"
          rel="noreferrer noopener"
          className="underline decoration-line underline-offset-2 hover:text-accent"
        >
          {project.upstream}
        </a>
      </p>
    ) : null

  if (!url) {
    return (
      <div className="card block">
        {body}
        {upstreamRow}
      </div>
    )
  }

  return (
    <div className="card group block">
      <a
        href={url}
        target="_blank"
        rel="noreferrer noopener"
        className="block focus-visible:ring-2 focus-visible:ring-accent"
      >
        {body}
        <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs text-accent opacity-0 transition-opacity group-hover:opacity-100">
          查看仓库 <ArrowUpRight className="h-3 w-3" />
        </span>
      </a>
      {upstreamRow}
    </div>
  )
}
