import type { GitHubRepo } from './types'

export type SortOrder = 'newest' | 'oldest'

export interface YearGroup {
  year: number
  repos: GitHubRepo[]
  /** Position of the group's first repo in the whole timeline (cards alternate sides across years). */
  start: number
}

/** Sorts by creation date and groups consecutive repos by the (local) year they were created. */
export function groupByYear(repos: GitHubRepo[], order: SortOrder): YearGroup[] {
  const sorted = [...repos].sort((a, b) =>
    order === 'newest' ? b.created_at.localeCompare(a.created_at) : a.created_at.localeCompare(b.created_at),
  )
  const groups: YearGroup[] = []
  sorted.forEach((repo, i) => {
    const year = new Date(repo.created_at).getFullYear()
    const last = groups[groups.length - 1]
    if (last && last.year === year) last.repos.push(repo)
    else groups.push({ year, repos: [repo], start: i })
  })
  return groups
}
