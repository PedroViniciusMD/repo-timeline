import { useEffect, useRef, useState } from 'react'
import { buildShareUrl } from '../share'
import type { GitHubRepo, GitHubUser } from '../types'

interface ProfileHeaderProps {
  user: GitHubUser
  repos: GitHubRepo[]
}

type CopyStatus = 'idle' | 'copied' | 'failed'

const COPY_LABEL: Record<CopyStatus, string> = {
  idle: 'Copiar link',
  copied: 'Link copiado!',
  failed: 'Não foi possível copiar',
}

const FEEDBACK_MS = 2000

export function ProfileHeader({ user, repos }: ProfileHeaderProps) {
  const count = repos.length
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle')
  const resetTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(resetTimer.current), [])

  async function handleCopy() {
    let status: CopyStatus = 'copied'
    try {
      await navigator.clipboard.writeText(buildShareUrl(user.login))
    } catch {
      status = 'failed'
    }
    setCopyStatus(status)
    window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => setCopyStatus('idle'), FEEDBACK_MS)
  }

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
      <div className="profile__actions">
        <button
          type="button"
          className={`button button--outline${copyStatus === 'copied' ? ' button--success' : ''}`}
          onClick={handleCopy}
        >
          <svg className="button__icon" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M6.5 9.5l3-3M7 4.5l1-1a2.5 2.5 0 013.5 3.5l-1 1M9 11.5l-1 1A2.5 2.5 0 014.5 9l1-1" />
          </svg>
          <span aria-live="polite">{COPY_LABEL[copyStatus]}</span>
        </button>
      </div>
    </header>
  )
}
