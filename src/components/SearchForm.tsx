import { useState, type FormEvent } from 'react'
import { limitUsernameInput } from '../username'
import { Alert, type AlertContent } from './Alert'

interface SearchFormProps {
  loading: boolean
  onSearch: (username: string) => void
  /** Warning shown right below the field. */
  alert?: AlertContent
  /** Highlights the field when the alert is about what was typed. */
  invalid?: boolean
  /** Prefills the field (e.g. from a shared `?user=` link). */
  initialUsername?: string
}

export function SearchForm({ loading, onSearch, alert, invalid = false, initialUsername = '' }: SearchFormProps) {
  const [username, setUsername] = useState(() => limitUsernameInput(initialUsername))

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(username)
  }

  return (
    <form className="search" onSubmit={handleSubmit} noValidate>
      <label htmlFor="username" className="search__label">
        Nome de usuário do GitHub
      </label>
      <div className={`search__row${invalid ? ' search__row--invalid' : ''}`}>
        <span className="search__prefix">github.com/</span>
        <input
          id="username"
          className="search__input"
          type="text"
          value={username}
          onChange={(e) => setUsername(limitUsernameInput(e.target.value))}
          placeholder="PedroViniciusMD"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-invalid={invalid}
          aria-describedby={alert ? 'search-alert' : undefined}
        />
        <button className="search__button" type="submit" disabled={loading}>
          {loading ? 'Gerando…' : 'Gerar'}
        </button>
      </div>
      {alert && (
        <div id="search-alert" className="search__alert">
          <Alert {...alert} />
        </div>
      )}
    </form>
  )
}
