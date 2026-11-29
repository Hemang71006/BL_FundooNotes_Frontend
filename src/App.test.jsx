import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('./hooks/useAuth', () => ({
  useAuth: () => ({
    isAuthenticated: false,
    isRestoring: true,
    logout: vi.fn(),
  }),
}))

vi.mock('./pages/VerifyEmailPage', () => ({
  default: () => <div>Verification page rendered</div>,
}))

describe('App routing', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/')
  })

  it('opens the verification page when the email link is loaded', () => {
    window.history.replaceState({}, '', '/verify-email?token=abc')

    render(<App />)

    expect(screen.getByText('Verification page rendered')).toBeInTheDocument()
  })
})
