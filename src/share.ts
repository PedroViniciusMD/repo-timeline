const USER_PARAM = 'user'

/** Username passed in the page URL (`?user=NOME`), if any. */
export function readUserParam(): string | null {
  return new URLSearchParams(window.location.search).get(USER_PARAM)
}

/**
 * Current page URL pointing to `login`. Keeps the pathname, so it also works under
 * the GitHub Pages base (`/repo-timeline/`); other query params and the hash are dropped.
 */
export function buildShareUrl(login: string): string {
  const url = new URL(window.location.href)
  url.search = new URLSearchParams({ [USER_PARAM]: login }).toString()
  url.hash = ''
  return url.toString()
}

/** Updates the address bar to `?user=login` without adding a history entry. */
export function syncUserParam(login: string) {
  const url = buildShareUrl(login)
  if (url !== window.location.href) window.history.replaceState(null, '', url)
}
