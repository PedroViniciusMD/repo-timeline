import { useMemo } from 'react'
import { groupByYear } from '../repos'
import type { GitHubRepo } from '../types'

interface YearChartProps {
  repos: GitHubRepo[]
}

/** Bar chart with how many repos were created each year (years without repos show an empty bar). */
export function YearChart({ repos }: YearChartProps) {
  const bars = useMemo(() => {
    const groups = groupByYear(repos, 'oldest')
    if (groups.length === 0) return []
    const counts = new Map(groups.map((group) => [group.year, group.repos.length]))
    const first = groups[0].year
    const last = groups[groups.length - 1].year
    return Array.from({ length: last - first + 1 }, (_, i) => ({ year: first + i, count: counts.get(first + i) ?? 0 }))
  }, [repos])

  const max = Math.max(1, ...bars.map((bar) => bar.count))

  return (
    <section className="year-chart" aria-labelledby="year-chart-title">
      <div className="year-chart__header">
        <h2 id="year-chart-title" className="year-chart__title">
          Repositórios por ano de criação
        </h2>
        <span className="year-chart__total">Total: {repos.length}</span>
      </div>
      <ol className="year-chart__bars">
        {bars.map((bar) => (
          <li
            key={bar.year}
            className="year-chart__bar"
            aria-label={`${bar.year}: ${bar.count} ${bar.count === 1 ? 'repositório' : 'repositórios'}`}
          >
            <div className="year-chart__track" aria-hidden="true">
              <span className="year-chart__count">{bar.count}</span>
              <span className="year-chart__fill" style={{ height: `${(bar.count / max) * 100}%` }} />
            </div>
            <span className="year-chart__year" aria-hidden="true">
              {bar.year}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
