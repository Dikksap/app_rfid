import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { CircleAlert, Loader2 } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import PasswordField from '../components/ui/PasswordField.jsx'
import { readSession, saveSession } from '../lib/session.js'

function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  const loading = status === 'loading'

  if (readSession()) {
    return <Navigate to="/dashboard" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setStatus('loading')
    setError('')

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const payload = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(payload.message ?? `Login gagal (${response.status})`)
      }

      saveSession({ token: payload.data.token, user: payload.data.user })
      setPassword('')
      setStatus('idle')
      navigate('/dashboard', { replace: true })
    } catch (loginError) {
      setError(loginError.message)
      setStatus('error')
    }
  }

  return (
    <AuthLayout
      eyebrow="Masuk ke aplikasi"
      title="Masuk"
      intro="Gunakan email dan password yang sudah terdaftar."
      footer={
        <>
          Belum punya akun?{' '}
          <Link className="link" to="/helper">
            Daftar di sini
          </Link>
        </>
      }
    >
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label className="field__label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            className="field__input"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nama@contoh.com"
            autoComplete="email"
            required
            disabled={loading}
          />
        </div>

        <PasswordField
          id="password"
          label="Password"
          hint="Minimal 8 karakter."
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Minimal 8 karakter"
          autoComplete="current-password"
          minLength={8}
          disabled={loading}
        />

        {error ? (
          <p className="alert" role="alert">
            <CircleAlert className="icon icon--sm" aria-hidden="true" />
            {error}
          </p>
        ) : null}

        <button type="submit" className="button button--primary button--block" disabled={loading}>
          {loading ? <Loader2 className="icon spinner" aria-hidden="true" /> : null}
          {loading ? 'Memproses…' : 'Masuk'}
        </button>
      </form>
    </AuthLayout>
  )
}

export default LoginPage
