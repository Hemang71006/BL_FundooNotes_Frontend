
import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './hooks/useAuth'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import VerifyEmailPage from './pages/VerifyEmailPage'
import './App.css'

/*
 * Project: Fundoo Notes Frontend
 * Module: App
 * Author: Hemang
 * Date: 24-11-2026
 * Description: Main application component demonstrating React fundamentals.
 */

function initialAuthView() {
  if (typeof window === 'undefined') return null

  const isVerificationLink = window.location.pathname === '/verify-email'
    || new URLSearchParams(window.location.search).has('token')

  return isVerificationLink ? 'verify-email' : null
}

function App() {
  const { isAuthenticated, isRestoring, logout } = useAuth()
  const [authView, setAuthView] = useState(initialAuthView)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    document.title = 'Fundoo Notes'
  }, [])

  const handleLogout = async () => {
    await logout()
    setSearchQuery('')
    setAuthView('login')
  }

  const handleUnauthenticated = () => {
    setSearchQuery('')
    if (!isRestoring) setAuthView('login')
  }

  if (authView === 'login') {
    return <LoginPage onNavigate={setAuthView} />
  }

  if (authView === 'register') {
    return <RegisterPage onNavigate={setAuthView} />
  }

  if (authView === 'forgot-password') {
    return <ForgotPasswordPage onNavigate={setAuthView} />
  }

  if (authView === 'reset-password') {
    return <ResetPasswordPage onNavigate={setAuthView} />
  }

  if (authView === 'verify-email') {
    return <VerifyEmailPage onNavigate={setAuthView} />
  }

  return (
    <ProtectedRoute onUnauthenticated={handleUnauthenticated}>
      <div className="app-container">
        <Navbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onClearSearch={() => setSearchQuery('')}
          authActions={isAuthenticated ? {
            onLogout: handleLogout,
          } : {
            onLogin: () => setAuthView('login'),
            onRegister: () => setAuthView('register'),
          }}
        />
        <DashboardPage searchQuery={searchQuery} onClearSearch={() => setSearchQuery('')} />
      </div>
    </ProtectedRoute>
  )
}

export default App
