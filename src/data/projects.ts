import repos from './repos.generated.json'
import { buildProjects } from './curated'
import type { RepoMeta } from '../lib/types'

export const projects = buildProjects(repos as RepoMeta[])
