import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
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
    <main className="page">
      <section className="card">
        <p className="brand">
          <span className="brand__mark" aria-hidden="true">
            H
          </span>
          HelmTrack RFID
        </p>
        <p className="eyebrow">Masuk ke aplikasi</p>
        <h1>Masuk</h1>
        <p className="intro">Gunakan email dan password yang sudah terdaftar.</p>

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

          <div className="field">
            <label className="field__label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              className="field__input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minimal 8 karakter"
              autoComplete="current-password"
              required
              disabled={loading}
            />
          </div>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="button button--primary" disabled={loading}>
            {loading ? 'Memproses…' : 'Masuk'}
          </button>
        </form>

        <p className="switch">
          Belum punya akun?{' '}
          <Link className="link" to="/helper">
            Daftar di sini
          </Link>
        </p>
      </section>
    </main>
  )
}

export default LoginPage
