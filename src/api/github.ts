import type { GitHubRepo } from '../types'

const API_BASE = 'https://api.github.com'
export const DEFAULT_TIMEOUT_MS = 10_000

export type GitHubErrorKind = 'not-found' | 'rate-limit' | 'timeout' | 'network' | 'unknown'

export class GitHubApiError extends Error {
  readonly kind: GitHubErrorKind
  readonly status?: number

  constructor(kind: GitHubErrorKind, message: string, status?: number) {
    super(message)
    this.name = 'GitHubApiError'
    this.kind = kind
    this.status = status
  }
}

interface FetchOptions {
  timeoutMs?: number
  /** Lets the caller cancel the request (e.g. when a new search starts). */
  signal?: AbortSignal
}

/**
 * Fetches up to 100 public repositories of a GitHub user.
 * Aborts with a `timeout` error if the API does not answer within `timeoutMs`.
 */
export async function fetchUserRepos(
  username: string,
  { timeoutMs = DEFAULT_TIMEOUT_MS, signal }: FetchOptions = {},
): Promise<GitHubRepo[]> {
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)
  const onCallerAbort = () => controller.abort()
  signal?.addEventListener('abort', onCallerAbort, { once: true })

  const url = `${API_BASE}/users/${encodeURIComponent(username)}/repos?per_page=100`

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })

    if (response.status === 404) {
      throw new GitHubApiError('not-found', `Usuário "${username}" não encontrado.`, 404)
    }
    if (response.status === 403 || response.status === 429) {
      throw new GitHubApiError('rate-limit', 'Limite da API do GitHub atingido.', response.status)
    }
    if (!response.ok) {
      throw new GitHubApiError('unknown', `Erro ${response.status} ao consultar o GitHub.`, response.status)
    }

    return (await response.json()) as GitHubRepo[]
  } catch (error) {
    if (error instanceof GitHubApiError) throw error
    if (timedOut) {
      throw new GitHubApiError('timeout', `O GitHub não respondeu em ${timeoutMs / 1000}s.`)
    }
    // Caller-initiated abort: rethrow as-is so the caller can ignore it.
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new GitHubApiError('network', 'Falha de rede ao consultar o GitHub.')
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onCallerAbort)
  }
}
