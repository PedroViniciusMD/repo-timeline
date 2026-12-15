import { useEffect, useRef, useState } from 'react'
import { fetchUserProfile, fetchUserRepos, GitHubApiError } from './api/github'
import type { AlertContent } from './components/Alert'
import { ProfileHeader } from './components/ProfileHeader'
import { RepoList } from './components/RepoList'
import { SearchForm } from './components/SearchForm'
import { ThemeToggle } from './components/ThemeToggle'
import { YearChart } from './components/YearChart'
import { readUserParam, syncUserParam } from './share'
import type { GitHubRepo, GitHubUser } from './types'
import { checkUsername, normalizeUsername } from './username'

type State =
  | { status: 'idle' }
  | { status: 'loading'; username: string }
  | { status: 'success'; username: string; user: GitHubUser; repos: GitHubRepo[] }
  // `invalid` = the problem is what was typed, so the field gets highlighted.
  | { status: 'error'; alert: AlertContent; invalid: boolean }

const EMPTY_ALERT: AlertContent = { title: 'Digite um nome de usuário do GitHub para gerar a timeline.' }

function invalidFormatAlert(username: string): AlertContent {
  return {
    title: `“${username}” não é um nome de usuário válido do GitHub.`,
    detail: 'Use apenas letras, números e hífens (sem hífen no início ou no fim), com até 39 caracteres.',
  }
}

function apiErrorAlert(error: unknown, username: string): AlertContent {
  if (!(error instanceof GitHubApiError)) return { title: 'Algo deu errado. Tente novamente.' }
  switch (error.kind) {
    case 'not-found':
      return { title: `Não encontramos “${username}” no GitHub. Confira a grafia e tente de novo.` }
    case 'rate-limit':
      return { title: 'Muitas buscas em pouco tempo. Tente novamente em alguns minutos.' }
    case 'timeout':
      return { title: 'O GitHub demorou demais para responder. Tente novamente.' }
    case 'network':
      return { title: 'Não foi possível conectar ao GitHub. Verifique sua conexão.' }
    default:
      return { title: error.message }
  }
}

export default function App() {
  const [state, setState] = useState<State>({ status: 'idle' })
  const inFlight = useRef<AbortController | null>(null)
  // Read once: the username from a shared link (`?user=NOME`) prefills the field and runs the search.
  const [initialUser] = useState(() => readUserParam()?.trim() ?? '')

  useEffect(() => () => inFlight.current?.abort(), [])

  useEffect(() => {
    if (initialUser) void handleSearch(initialUser)
    // Only on the first load; later searches come from the form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])


  async function handleSearch(input: string) {
    const username = normalizeUsername(input)
    const check = checkUsername(username)
    if (check !== 'ok') {
      inFlight.current?.abort()
      setState({
        status: 'error',
        alert: check === 'empty' ? EMPTY_ALERT : invalidFormatAlert(username),
        invalid: true,
      })
      return
    }

    inFlight.current?.abort()
    const controller = new AbortController()
    inFlight.current = controller
    syncUserParam(username)
    setState({ status: 'loading', username })

    try {
      const [user, repos] = await Promise.all([
        fetchUserProfile(username, { signal: controller.signal }),
        fetchUserRepos(username, { signal: controller.signal }),
      ])
      if (controller.signal.aborted) return // a newer search replaced this one
      setState({ status: 'success', username, user, repos })
    } catch (error) {
      if (controller.signal.aborted && !(error instanceof GitHubApiError)) return
      const invalid = error instanceof GitHubApiError && error.kind === 'not-found'
      setState({ status: 'error', alert: apiErrorAlert(error, username), invalid })
    } finally {
      if (inFlight.current === controller) inFlight.current = null
    }
  }

  let alert: AlertContent | undefined
  if (state.status === 'error') alert = state.alert
  if (state.status === 'success' && state.repos.length === 0) {
    alert = { title: `“${state.username}” ainda não tem repositórios públicos para exibir.`, tone: 'info' }
  }

  return (
    <div className="page">
      <header className="topbar">
        <span className="topbar__brand">GitHub Timeline</span>
        <ThemeToggle />
      </header>

      <main className="content">
        <section className="hero">
          <h1>Sua história no GitHub, em uma linha do tempo</h1>
          <p>Digite um nome de usuário e gere uma timeline com todos os repositórios públicos.</p>
          <SearchForm
            loading={state.status === 'loading'}
            onSearch={handleSearch}
            initialUsername={initialUser}
            alert={alert}
            invalid={state.status === 'error' && state.invalid}
          />
        </section>

        <section className="results" aria-live="polite">
          {state.status === 'idle' && <p className="placeholder">Sua timeline aparecerá aqui</p>}
          {state.status === 'loading' && (
            <p className="placeholder">Buscando repositórios públicos de @{state.username}…</p>
          )}
          {state.status === 'success' && (
            <>
              <ProfileHeader user={state.user} repos={state.repos} />
              {state.repos.length > 0 && (
                <>
                  <YearChart repos={state.repos} />
                  <RepoList repos={state.repos} />
                </>
              )}
            </>
          )}
        </section>
      </main>

      <footer className="footer">Dados públicos via GitHub REST API v3</footer>
    </div>
  )
}
