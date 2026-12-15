import type { GitHubRepo, GitHubUser } from '../types'

interface ProfileHeaderProps {
  user: GitHubUser
  repos: GitHubRepo[]
}

export function ProfileHeader({ user, repos }: ProfileHeaderProps) {
  const count = repos.length

  return (
    <header className="profile">
      <img className="profile__avatar" src={user.avatar_url} alt={`Avatar de ${user.login}`} width={64} height={64} />
      <div className="profile__info">
        <h2 className="profile__name">{user.name || user.login}</h2>
        <p className="profile__meta">
          <a href={user.html_url} target="_blank" rel="noreferrer">
            @{user.login}
          </a>
          {' · '}
          {count}{' '}
          {/* Full label on desktop, short one on mobile (toggled in CSS). */}
          <span className="profile__count-long">{count === 1 ? 'repositório público' : 'repositórios públicos'}</span>
          <span className="profile__count-short">{count === 1 ? 'repo público' : 'repos públicos'}</span>
        </p>
      </div>
    </header>
  )
}
