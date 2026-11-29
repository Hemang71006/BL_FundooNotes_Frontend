import { StrictMode } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import VerifyEmailPage from './VerifyEmailPage'
import {
  resendVerificationEmail,
  verifyEmail,
} from '../services/authService'

vi.mock('../services/authService', () => ({
  verifyEmail: vi.fn(),
  resendVerificationEmail: vi.fn(),
}))

describe('VerifyEmailPage', () => {
  beforeEach(() => {
    verifyEmail.mockReset()
    resendVerificationEmail.mockReset()
    window.history.replaceState({}, '', '/')
  })

  it('verifies the token from the URL and reveals the login action', async () => {
    window.history.replaceState({}, '', '/verify-email?token=valid-token')
    verifyEmail.mockResolvedValueOnce({
      data: { message: 'Email verified successfully. You can now log in.' },
    })
    const onNavigate = vi.fn()

    render(<VerifyEmailPage onNavigate={onNavigate} />)

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(
      'Email verified successfully',
    ))
    expect(verifyEmail).toHaveBeenCalledWith('valid-token')
    expect(window.location.pathname).toBe('/')

    fireEvent.click(screen.getByRole('button', { name: 'Go to log in' }))
    expect(onNavigate).toHaveBeenCalledWith('login')
  })

  it('keeps the verification result when StrictMode replays the effect', async () => {
    window.history.replaceState({}, '', '/verify-email?token=strict-token')
    verifyEmail.mockResolvedValueOnce({
      data: { message: 'Email verified successfully. You can now log in.' },
    })

    render(
      <StrictMode>
        <VerifyEmailPage onNavigate={vi.fn()} />
      </StrictMode>,
    )

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(
      'Email verified successfully',
    ))
    expect(verifyEmail).toHaveBeenCalledTimes(1)
    expect(window.location.pathname).toBe('/')
  })

  it('shows an invalid-token error and resends a fresh link', async () => {
    window.history.replaceState({}, '', '/verify-email?token=expired-token')
    verifyEmail.mockRejectedValueOnce({
      response: {
        status: 400,
        data: { message: 'Invalid or expired verification token' },
      },
    })
    resendVerificationEmail.mockResolvedValueOnce({
      data: { message: 'If the account needs verification, a new link has been sent.' },
    })

    render(<VerifyEmailPage onNavigate={vi.fn()} />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid or expired verification token',
    )

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'hemang@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Send a new verification link' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'If the account needs verification, a new link has been sent.',
    )
    expect(resendVerificationEmail).toHaveBeenCalledWith('hemang@example.com')
  })

  it('does not call the API when the link has no token', () => {
    window.history.replaceState({}, '', '/verify-email')

    render(<VerifyEmailPage onNavigate={vi.fn()} />)

    expect(screen.getByRole('alert')).toHaveTextContent('missing its token')
    expect(verifyEmail).not.toHaveBeenCalled()
  })
})
