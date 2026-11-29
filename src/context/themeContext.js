import { createContext } from 'react'

/*
 * Project: Fundoo Notes Frontend
 * Module: Theme Context Definition
 * Author: Hemang
 * Date: 29-11-2026
 * Description: Defines the shared theme context used by the provider and hook.
 */

export const THEME_STORAGE_KEY = 'fundoo-theme'

export const ThemeContext = createContext({
  theme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
})
