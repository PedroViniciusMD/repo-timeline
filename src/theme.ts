import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

// Must match the inline script in index.html, which applies the theme before the first paint.
// Prefixed because every project on <usuario>.github.io shares the same localStorage.
const STORAGE_KEY = 'repo-timeline-theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function readSavedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : null
  } catch {
    return null // storage blocked (e.g. some private modes)
  }
}

function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Not persisted, but the toggle still works for this visit.
  }
}

function systemTheme(): Theme {
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
}

/** Current theme (saved choice or, without one, the system's) and a function to switch it. */
export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(() => readSavedTheme() ?? systemTheme())

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  // Without a saved choice, keep following the system if it changes while the page is open.
  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY)
    const onChange = () => {
      if (!readSavedTheme()) setTheme(query.matches ? 'dark' : 'light')
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  function toggleTheme() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    saveTheme(next)
    setTheme(next)
  }

  return [theme, toggleTheme]
}
