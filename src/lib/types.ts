export type Tier = 'original' | 'fork' | 'private-showcase' | 'private-hidden'

export interface RepoMeta {
  name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  pushed_at: string
  fork: boolean
  parent_full_name: string | null
  topics: string[]
}

export interface Shot {
  src: string
  alt: string
  caption?: string
  width?: number
  height?: number
}

export interface Project {
  slug: string
  name: string
  repo?: string
  upstream?: string
  tier: Tier
  tagline: string
  category: string
  lang?: string
  stars?: number
  pushedAt?: string
  problem?: string
  solution?: string[]
  stack?: string[]
  result?: string
  shots?: Shot[]
  featured: boolean
  featuredOrder?: number
  privateNote?: string
}

export interface CuratedEntry {
  slug?: string
  name?: string
  tier?: Tier
  tagline?: string
  category?: string
  problem?: string
  solution?: string[]
  stack?: string[]
  result?: string
  shots?: Shot[]
  featured?: boolean
  featuredOrder?: number
  privateNote?: string
  hidden?: boolean
}
