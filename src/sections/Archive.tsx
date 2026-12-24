import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Section } from '../components/Section'
import { ProjectCard } from '../components/ProjectCard'
import { archiveProjects } from '../lib/merge'
import { projects } from '../data/projects'

export function Archive() {
  const { originals, forks } = archiveProjects(projects)
  const [showForks, setShowForks] = useState(false)

  return (
    <Section
      id="archive"
      eyebrow="项目归档"
      title="其余全部仓库"
      lead="包括早期项目、学习笔记与外部项目的收录整理。收录的仓库来自他人开源项目，卡片上标注了上游原作者。"
    >
      <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-muted">
        原创与实践 · {originals.length}
      </h3>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {originals.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>

      <div className="mt-12">
        <button
          type="button"
          onClick={() => setShowForks((v) => !v)}
          aria-expanded={showForks}
          className="btn w-full justify-between sm:w-auto"
        >
          <span className="font-mono text-xs uppercase tracking-[0.15em] text-muted">
            收录与参考 · {forks.length}
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${showForks ? 'rotate-180' : ''}`}
          />
        </button>
        {showForks ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {forks.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        ) : null}
      </div>
    </Section>
  )
}
