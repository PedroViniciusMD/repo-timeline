import { useMemo, useSyncExternalStore, type CSSProperties } from 'react'
import { groupByYear } from '../repos'
import type { GitHubRepo } from '../types'

interface YearChartProps {
  repos: GitHubRepo[]
}

/** Same breakpoint as the mobile layout in `index.css`. */
const MOBILE_QUERY = '(max-width: 640px)'

function subscribeToMobile(onChange: () => void) {
  const query = window.matchMedia(MOBILE_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const isMobile = () => window.matchMedia(MOBILE_QUERY).matches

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
  // Mobile lists the newest year first (wireframe p. 6). Reordering here, not in CSS, keeps the
  // screen reader order the same as the visual one.
  const mobile = useSyncExternalStore(subscribeToMobile, isMobile)
  const ordered = mobile ? [...bars].reverse() : bars

  return (
    <section className="year-chart" aria-labelledby="year-chart-title">
      <div className="year-chart__header">
        <h2 id="year-chart-title" className="year-chart__title">
          Repositórios por ano de criação
        </h2>
        <span className="year-chart__total">Total: {repos.length}</span>
      </div>
      <ol className="year-chart__bars">
        {ordered.map((bar) => (
          <li
            key={bar.year}
            className="year-chart__bar"
            aria-label={`${bar.year}: ${bar.count} ${bar.count === 1 ? 'repositório' : 'repositórios'}`}
          >
            <div className="year-chart__track" aria-hidden="true">
              <span className="year-chart__count">{bar.count}</span>
              {/* `--share` sizes the bar: height on desktop (vertical bars), width on mobile (horizontal bars). */}
              <span className="year-chart__fill" style={{ '--share': bar.count / max } as CSSProperties} />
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
