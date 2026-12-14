import { useState, type FormEvent } from 'react'

interface SearchFormProps {
  loading: boolean
  onSearch: (username: string) => void
}

export function SearchForm({ loading, onSearch }: SearchFormProps) {
  const [username, setUsername] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(username.trim())
  }

  return (
    <form className="search" onSubmit={handleSubmit}>
      <label htmlFor="username" className="search__label">
        Nome de usuário do GitHub
      </label>
      <div className="search__row">
        <span className="search__prefix">github.com/</span>
        <input
          id="username"
          className="search__input"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="octocat"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
        <button className="search__button" type="submit" disabled={loading}>
          {loading ? 'Gerando…' : 'Gerar'}
        </button>
      </div>
    </form>
  )
}
