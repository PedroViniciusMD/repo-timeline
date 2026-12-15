import { useEffect, useMemo, useRef, useState } from 'react'
import type { GitHubRepo } from '../types'

const dateFormatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })

type SortOrder = 'newest' | 'oldest'

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: 'newest', label: 'Mais recentes' },
  { value: 'oldest', label: 'Mais antigos' },
]

/** On mobile, "Mais recentes" starts with only this many years; the rest sit behind "Mostrar anos anteriores". */
const MOBILE_VISIBLE_YEARS = 3

interface YearGroup {
  year: number
  repos: GitHubRepo[]
  /** Position of the group's first repo in the whole timeline (cards alternate sides across years). */
  start: number
}

/** Sorts by creation date and groups consecutive repos by the (local) year they were created. */
function groupByYear(repos: GitHubRepo[], order: SortOrder): YearGroup[] {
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

interface RepoListProps {
  repos: GitHubRepo[]
}

export function RepoList({ repos }: RepoListProps) {
  const [order, setOrder] = useState<SortOrder>('newest')
  const groups = useMemo(() => groupByYear(repos, order), [repos, order])
  const [showOlder, setShowOlder] = useState(false)
  const firstOlderYear = useRef<HTMLHeadingElement>(null)
  const pendingFocus = useRef(false)

  // Only the newest-first view is collapsed; "Mais antigos" is an explicit request for the old years.
  const collapsible = order === 'newest' && !showOlder && groups.length > MOBILE_VISIBLE_YEARS

  // The button disappears after expanding, so move focus to the first year it revealed.
  useEffect(() => {
    if (showOlder && pendingFocus.current) {
      pendingFocus.current = false
      firstOlderYear.current?.focus()
    }
  }, [showOlder])

  function handleShowOlder() {
    pendingFocus.current = true
    setShowOlder(true)
  }

  return (
    <section className="timeline" aria-labelledby="timeline-title">
      <div className="timeline__header">
        <h2 id="timeline-title" className="timeline__title">
          Linha do tempo
        </h2>
        <div className="segmented" role="group" aria-label="Ordenação">
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className="segmented__option"
              aria-pressed={order === option.value}
              onClick={() => setOrder(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <ol id="timeline-years" className={`timeline__years${collapsible ? ' timeline__years--collapsed' : ''}`}>
        {groups.map((group, index) => (
          <li
            key={group.year}
            className={`timeline__year${index >= MOBILE_VISIBLE_YEARS ? ' timeline__year--older' : ''}`}
          >
            <h3
              className="timeline__year-label"
              ref={index === MOBILE_VISIBLE_YEARS ? firstOlderYear : undefined}
              tabIndex={index === MOBILE_VISIBLE_YEARS ? -1 : undefined}
            >
              {group.year}
            </h3>
            <ul className="timeline__repos">
              {group.repos.map((repo, i) => {
                const side = (group.start + i) % 2 === 0 ? 'left' : 'right'
                return (
                  <li key={repo.id} className={`repo-card timeline__item timeline__item--${side}`}>
                    <h4 className="repo-card__name">{repo.name}</h4>
                    <p className="repo-card__date">Criado em {dateFormatter.format(new Date(repo.created_at))}</p>
                    {repo.description && <p className="repo-card__description">{repo.description}</p>}
                    <div className="repo-card__footer">
                      {repo.language && <span className="repo-card__language">● {repo.language}</span>}
                      <a className="repo-card__link" href={repo.html_url} target="_blank" rel="noreferrer">
                        Ver no GitHub →
                      </a>
                    </div>
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
        {collapsible && (
          <li className="timeline__more">
            <button
              type="button"
              className="timeline__more-button"
              aria-controls="timeline-years"
              onClick={handleShowOlder}
            >
              Mostrar anos anteriores
            </button>
          </li>
        )}
      </ol>
    </section>
  )
}
