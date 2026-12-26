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
      index="05 / 07"
      eyebrow="项目归档"
      title="其余全部仓库"
      lead="包括早期自建项目与外部开源项目的收录整理。收录的仓库来自他人开源项目，卡片上标注了上游原作者。"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
        原创与实践 · {originals.length}
      </p>
      <ul className="mt-4 border-t border-line">
        {originals.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </ul>

      <div className="mt-14">
        <button
          type="button"
          onClick={() => setShowForks((v) => !v)}
          aria-expanded={showForks}
          className="btn w-full justify-between sm:w-auto"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
            收录与参考 · {forks.length}
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${showForks ? 'rotate-180' : ''}`}
          />
        </button>
        {showForks ? (
          <ul className="mt-4 border-t border-line">
            {forks.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </ul>
        ) : null}
      </div>
    </Section>
  )
}
