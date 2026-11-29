import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ThemeProvider from '../context/ThemeProvider'
import { THEME_STORAGE_KEY } from '../context/themeContext'
import Navbar from './Navbar'

function renderThemedNavbar() {
  return render(
    <ThemeProvider>
      <Navbar
        authActions={{ onLogin: vi.fn(), onRegister: vi.fn() }}
      />
    </ThemeProvider>,
  )
}

describe('theme management', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.removeAttribute('data-theme')
  })

  it('toggles the theme and persists the new choice', () => {
    renderThemedNavbar()

    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }))

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument()
  })

  it('restores a stored dark theme on load', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark')

    renderThemedNavbar()

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument()
  })
})
