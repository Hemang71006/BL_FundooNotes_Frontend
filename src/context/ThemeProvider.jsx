import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { THEME_STORAGE_KEY, ThemeContext } from './themeContext'

/*
 * Project: Fundoo Notes Frontend
 * Module: Theme Provider
 * Author: Hemang
 * Date: 29-11-2026
 * Description: Persists the selected light/dark theme and applies it to the document.
 */

function isTheme(value) {
  return value === 'light' || value === 'dark'
}

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light'

  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (isTheme(stored)) return stored
  } catch {
    // Storage can be disabled; fall through to the system preference.
  }

  if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark'
  return 'light'
}

function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.style.colorScheme = theme

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // The theme still works for this session when storage is unavailable.
    }
  }, [theme])

  const setTheme = useCallback((nextTheme) => {
    if (isTheme(nextTheme)) setThemeState(nextTheme)
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeState((current) => (current === 'dark' ? 'light' : 'dark'))
  }, [])

  const value = useMemo(() => ({
    theme,
    setTheme,
    toggleTheme,
  }), [theme, setTheme, toggleTheme])

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export default ThemeProvider
