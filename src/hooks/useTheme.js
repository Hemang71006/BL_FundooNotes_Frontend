import { useContext } from 'react'
import { ThemeContext } from '../context/themeContext'

/*
 * Project: Fundoo Notes Frontend
 * Module: Theme Hook
 * Author: Hemang
 * Date: 29-11-2026
 * Description: Exposes the current theme and theme controls to components.
 */

export function useTheme() {
  return useContext(ThemeContext)
}

export default useTheme
