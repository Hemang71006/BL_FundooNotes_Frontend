import { useEffect, useRef, useState } from 'react'
import AuthInput from '../components/auth/AuthInput'
import AuthLayout from '../components/auth/AuthLayout'
import { getApiErrorDetails, getSuccessMessage } from '../utils/apiError'
import {
  resendVerificationEmail,
  verifyEmail,
} from '../services/authService'
import { validateEmail } from '../utils/validators'

/*
 * Project: Fundoo Notes Frontend
 * Module: Email Verification Page
 * Author: Hemang
 * Date: 29-11-2026
 * Description: Verifies the emailed token and offers a rate-limited resend form.
 */

function clearTokenFromUrl() {
  if (typeof window === 'undefined') return

  const cleanPath = window.location.pathname === '/verify-email'
    ? '/'
    : window.location.pathname

  window.history.replaceState({}, '', cleanPath)
}

function VerifyEmailPage({ onNavigate }) {
  const token = new URLSearchParams(window.location.search).get('token')
  const attempted = useRef(false)

  const [status, setStatus] = useState(token ? 'verifying' : 'error')
  const [message, setMessage] = useState(
    token ? '' : 'This verification link is missing its token. Request a new one below.',
  )
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState('')

  useEffect(() => {
    if (!token || attempted.current) return

    attempted.current = true
    let active = true

    verifyEmail(token)
      .then((response) => {
        if (!active) return
        clearTokenFromUrl()
        setStatus('success')
        setMessage(getSuccessMessage(
          response,
          'Email verified successfully. You can now log in.',
        ))
      })
      .catch((error) => {
        if (!active) return
        setStatus('error')
        setMessage(getApiErrorDetails(error).message)
      })

    return () => {
      active = false
    }
  }, [token])

  const handleResend = async (event) => {
    event.preventDefault()

    const nextEmailError = validateEmail(email, 100)
    setEmailError(nextEmailError)
    setResendMessage('')

    if (nextEmailError) return

    setResending(true)

    try {
      const response = await resendVerificationEmail(email.trim())
      setResendMessage(getSuccessMessage(
        response,
        'If the account needs verification, a new link has been sent.',
      ))
    } catch (error) {
      setResendMessage(getApiErrorDetails(error).message)
    } finally {
      setResending(false)
    }
  }

  const navigate = (view) => {
    clearTokenFromUrl()
    onNavigate(view)
  }

  return (
    <AuthLayout
      title={status === 'success' ? 'Email verified' : 'Verify email'}
      subtitle={
        status === 'verifying'
          ? 'Checking your verification link'
          : 'Activate your Fundoo Notes account'
      }
      onNavigate={navigate}
    >
      {status === 'verifying' && (
        <p className="auth-info" role="status">Verifying your email...</p>
      )}

      {status === 'success' && (
        <>
          <p className="auth-success" role="status">{message}</p>
          <button
            type="button"
            className="auth-primary-button"
            onClick={() => navigate('login')}
          >
            Go to log in
          </button>
        </>
      )}

      {status === 'error' && (
        <>
          <p className="auth-error" role="alert">{message}</p>

          <form className="auth-form" onSubmit={handleResend} noValidate>
            <AuthInput
              id="verificationEmail"
              label="Email"
              type="email"
              value={email}
              onChange={(value) => {
                setEmail(value)
                setEmailError('')
                setResendMessage('')
              }}
              error={emailError}
              placeholder="you@example.com"
              autoComplete="email"
              maxLength={100}
              disabled={resending}
            />

            {resendMessage && (
              <p className="auth-success" role="status">{resendMessage}</p>
            )}

            <button
              type="submit"
              className="auth-primary-button"
              disabled={resending}
            >
              {resending ? 'Sending link...' : 'Send a new verification link'}
            </button>
          </form>
        </>
      )}

      <p className="auth-link-copy">
        Already verified?{' '}
        <button type="button" onClick={() => navigate('login')}>
          Log in
        </button>
      </p>
    </AuthLayout>
  )
}

export default VerifyEmailPage
