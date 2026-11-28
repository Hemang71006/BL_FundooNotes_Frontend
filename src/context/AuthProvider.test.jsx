import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AuthProvider from './AuthProvider'
import { useAuth } from '../hooks/useAuth'
import { loginUser, logoutUser } from '../services/authService'
import { setUnauthorizedHandler } from '../services/apiClient'
import {
  clearAuthSession,
  getAuthSession,
  saveAuthSession,
} from '../utils/token'

vi.mock('../services/authService', () => ({
  loginUser: vi.fn(),
  logoutUser: vi.fn(),
}))

vi.mock('../services/apiClient', () => ({
  setUnauthorizedHandler: vi.fn(),
}))

vi.mock('../utils/token', () => ({
  clearAuthSession: vi.fn(),
  getAuthSession: vi.fn(),
  saveAuthSession: vi.fn(),
}))

function AuthProbe() {
  const { authNotice, clearAuthNotice, login, status, token } = useAuth()

  return (
    <div>
      <span data-testid="notice">{authNotice}</span>
      <span data-testid="status">{status}</span>
      <span data-testid="token">{token || ''}</span>
      <button type="button" onClick={clearAuthNotice}>Clear notice</button>
      <button
        type="button"
        onClick={() => login({ email: 'person@example.com', password: 'Password123' })}
      >
        Log in
      </button>
    </div>
  )
}

describe('AuthProvider', () => {
  let unauthorizedHandler

  beforeEach(() => {
    unauthorizedHandler = null
    setUnauthorizedHandler.mockReset().mockImplementation((handler) => {
      if (handler) unauthorizedHandler = handler
    })
    getAuthSession.mockReset().mockReturnValue(null)
    clearAuthSession.mockReset()
    saveAuthSession.mockReset()
    loginUser.mockReset()
    logoutUser.mockReset()
  })

  it('shows a session-expiry notice and clears only the notice', () => {
    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>,
    )

    act(() => unauthorizedHandler())

    expect(screen.getByTestId('notice')).toHaveTextContent('Your session has expired. Please log in again.')
    expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated')
    expect(clearAuthSession).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: 'Clear notice' }))

    expect(screen.getByTestId('notice')).toHaveTextContent('')
    expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated')
    expect(clearAuthSession).toHaveBeenCalledTimes(1)
    expect(logoutUser).not.toHaveBeenCalled()
  })

  it('clears the notice on a new login and preserves login success', async () => {
    const response = { token: 'token', email: 'person@example.com' }
    loginUser.mockResolvedValueOnce({ data: response })
    saveAuthSession.mockReturnValueOnce({
      token: response.token,
      user: { email: response.email },
    })
    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>,
    )

    act(() => unauthorizedHandler())
    expect(screen.getByTestId('notice')).toHaveTextContent('Your session has expired. Please log in again.')

    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))
    expect(screen.getByTestId('notice')).toHaveTextContent('')
    expect(screen.getByTestId('token')).toHaveTextContent('token')
    expect(saveAuthSession).toHaveBeenCalledWith(response)
  })
})
