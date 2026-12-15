import { useTheme } from '../theme'

export function ThemeToggle() {
  const [theme, toggleTheme] = useTheme()
  const label = theme === 'dark' ? 'Tema claro' : 'Tema escuro'

  return (
    <button
      type="button"
      className="button button--outline theme-toggle"
      onClick={toggleTheme}
      aria-label={`Ativar ${label.toLowerCase()}`}
    >
      <svg className="button__icon" viewBox="0 0 16 16" aria-hidden="true">
        {theme === 'dark' ? (
          // Sun: switches to the light theme.
          <>
            <circle cx="8" cy="8" r="3" />
            <path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1.06 1.06M11.54 11.54l1.06 1.06M3.4 12.6l1.06-1.06M11.54 4.46l1.06-1.06" />
          </>
        ) : (
          // Moon: switches to the dark theme.
          <path d="M13.5 9.5A5.5 5.5 0 016.5 2.5a5.5 5.5 0 107 7z" />
        )}
      </svg>
      <span>{label}</span>
    </button>
  )
}
