import { useState } from 'react'
import { Link } from 'react-router-dom'

const EMPTY_FORM = { nama: '', email: '', password: '', konfirmasi: '' }

function RegisterPage() {
  const [fields, setFields] = useState(EMPTY_FORM)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [registeredEmail, setRegisteredEmail] = useState('')

  const loading = status === 'loading'

  function handleChange(event) {
    const { name, value } = event.target
    setFields((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (fields.password !== fields.konfirmasi) {
      setError('Konfirmasi password tidak sama')
      setStatus('error')
      return
    }

    setStatus('loading')

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama: fields.nama,
          email: fields.email,
          password: fields.password,
        }),
      })
      const payload = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(payload.message ?? `Pendaftaran gagal (${response.status})`)
      }

      setRegisteredEmail(payload.data.email)
      setFields(EMPTY_FORM)
      setStatus('success')
    } catch (registerError) {
      setError(registerError.message)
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
        <p className="eyebrow">Daftar akun baru</p>

        {status === 'success' ? (
          <>
            <h1>Akun dibuat</h1>
            <p className="intro">{registeredEmail} sudah terdaftar. Silakan masuk untuk melanjutkan.</p>
            <Link className="button button--primary" to="/">
              Ke halaman login
            </Link>
          </>
        ) : (
          <>
            <h1>Daftar akun</h1>
            <p className="intro">Isi data di bawah untuk membuat akun baru.</p>

            <form className="form" onSubmit={handleSubmit}>
              <div className="field">
                <label className="field__label" htmlFor="nama">
                  Nama
                </label>
                <input
                  id="nama"
                  className="field__input"
                  name="nama"
                  type="text"
                  value={fields.nama}
                  onChange={handleChange}
                  placeholder="Nama lengkap"
                  autoComplete="name"
                  maxLength={100}
                  required
                  disabled={loading}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  className="field__input"
                  name="email"
                  type="email"
                  value={fields.email}
                  onChange={handleChange}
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
                  name="password"
                  type="password"
                  value={fields.password}
                  onChange={handleChange}
                  placeholder="Minimal 8 karakter"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  disabled={loading}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="konfirmasi">
                  Konfirmasi password
                </label>
                <input
                  id="konfirmasi"
                  className="field__input"
                  name="konfirmasi"
                  type="password"
                  value={fields.konfirmasi}
                  onChange={handleChange}
                  placeholder="Ulangi password"
                  autoComplete="new-password"
                  minLength={8}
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
                {loading ? 'Memproses…' : 'Daftar'}
              </button>
            </form>

            <p className="switch">
              Sudah punya akun?{' '}
              <Link className="link" to="/">
                Masuk di sini
              </Link>
            </p>
          </>
        )}
      </section>
    </main>
  )
}

export default RegisterPage
