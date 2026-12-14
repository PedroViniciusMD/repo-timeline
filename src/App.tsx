import { useEffect, useRef, useState } from 'react'
import { fetchUserRepos, GitHubApiError } from './api/github'
import { RepoList } from './components/RepoList'
import { SearchForm } from './components/SearchForm'
import type { GitHubRepo } from './types'

type State =
  | { status: 'idle' }
  | { status: 'loading'; username: string }
  | { status: 'success'; username: string; repos: GitHubRepo[] }
  | { status: 'error'; message: string }

function errorMessage(error: unknown, username: string): string {
  if (!(error instanceof GitHubApiError)) return 'Algo deu errado. Tente novamente.'
  switch (error.kind) {
    case 'not-found':
      return `Não encontramos "${username}" no GitHub. Confira a grafia e tente de novo.`
    case 'rate-limit':
      return 'Muitas buscas em pouco tempo. Tente novamente em alguns minutos.'
    case 'timeout':
      return 'O GitHub demorou demais para responder. Tente novamente.'
    case 'network':
      return 'Não foi possível conectar ao GitHub. Verifique sua conexão.'
    default:
      return error.message
  }
}

export default function App() {
  const [state, setState] = useState<State>({ status: 'idle' })
  const inFlight = useRef<AbortController | null>(null)

  useEffect(() => () => inFlight.current?.abort(), [])

  async function handleSearch(username: string) {
    if (!username) {
      setState({ status: 'error', message: 'Digite um nome de usuário do GitHub para gerar a timeline.' })
      return
    }

    inFlight.current?.abort()
    const controller = new AbortController()
    inFlight.current = controller
    setState({ status: 'loading', username })

    try {
      const repos = await fetchUserRepos(username, { signal: controller.signal })
      if (controller.signal.aborted) return // a newer search replaced this one
      repos.sort((a, b) => b.created_at.localeCompare(a.created_at))
      setState({ status: 'success', username, repos })
    } catch (error) {
      if (controller.signal.aborted && !(error instanceof GitHubApiError)) return
      setState({ status: 'error', message: errorMessage(error, username) })
    } finally {
      if (inFlight.current === controller) inFlight.current = null
    }
  }

  return (
    <div className="page">
      <header className="topbar">
        <span className="topbar__brand">GitHub Timeline</span>
      </header>

      <main className="content">
        <section className="hero">
          <h1>Sua história no GitHub, em uma linha do tempo</h1>
          <p>
            Digite um nome de usuário e gere uma timeline com todos os repositórios públicos: nome, data de
            criação e descrição.
          </p>
          <SearchForm loading={state.status === 'loading'} onSearch={handleSearch} />
        </section>

        <section className="results" aria-live="polite">
          {state.status === 'idle' && <p className="placeholder">Sua timeline aparecerá aqui</p>}
          {state.status === 'loading' && (
            <p className="placeholder">Buscando repositórios públicos de @{state.username}…</p>
          )}
          {state.status === 'error' && (
            <p className="alert" role="alert">
              {state.message}
            </p>
          )}
          {state.status === 'success' &&
            (state.repos.length === 0 ? (
              <p className="placeholder">"{state.username}" ainda não tem repositórios públicos para exibir.</p>
            ) : (
              <>
                <h2 className="results__title">
                  @{state.username} · {state.repos.length} repositórios públicos
                </h2>
                <RepoList repos={state.repos} />
              </>
            ))}
        </section>
      </main>

      <footer className="footer">Dados públicos via GitHub REST API v3</footer>
    </div>
  )
}
