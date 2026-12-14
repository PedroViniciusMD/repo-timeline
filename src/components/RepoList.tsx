import type { GitHubRepo } from '../types'

const dateFormatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })

interface RepoListProps {
  repos: GitHubRepo[]
}

export function RepoList({ repos }: RepoListProps) {
  return (
    <ul className="repo-list">
      {repos.map((repo) => (
        <li key={repo.id} className="repo-card">
          <h3 className="repo-card__name">{repo.name}</h3>
          <p className="repo-card__date">Criado em {dateFormatter.format(new Date(repo.created_at))}</p>
          {repo.description && <p className="repo-card__description">{repo.description}</p>}
          <div className="repo-card__footer">
            {repo.language && <span className="repo-card__language">● {repo.language}</span>}
            <a className="repo-card__link" href={repo.html_url} target="_blank" rel="noreferrer">
              Ver no GitHub →
            </a>
          </div>
        </li>
      ))}
    </ul>
  )
}
