import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CircleAlert, CircleCheck, Loader2 } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import PasswordField from '../components/ui/PasswordField.jsx'

const EMPTY_FORM = { nama: '', email: '', password: '', konfirmasi: '' }

function RegisterPage() {
  const [fields, setFields] = useState(EMPTY_FORM)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [confirmError, setConfirmError] = useState('')
  const [registeredEmail, setRegisteredEmail] = useState('')

  const loading = status === 'loading'
  const success = status === 'success'

  function handleChange(event) {
    const { name, value } = event.target
    setFields((current) => ({ ...current, [name]: value }))

    if (name === 'konfirmasi') {
      setConfirmError('')
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setConfirmError('')

    if (fields.password !== fields.konfirmasi) {
      setConfirmError('Konfirmasi password tidak sama.')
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
    <AuthLayout
      eyebrow={success ? 'Pendaftaran berhasil' : 'Daftar akun baru'}
      title={success ? 'Akun dibuat' : 'Daftar akun'}
      intro={
        success
          ? 'Akun siap dipakai. Masuk dengan email dan password yang baru didaftarkan.'
          : 'Isi data di bawah untuk membuat akun operator baru.'
      }
      footer={
        success ? null : (
          <>
            Sudah punya akun?{' '}
            <Link className="link" to="/">
              Masuk di sini
            </Link>
          </>
        )
      }
    >
      {success ? (
        <div className="form">
          <p className="alert alert--success">
            <CircleCheck className="icon icon--sm" aria-hidden="true" />
            <span>
              Akun <span className="chip">{registeredEmail}</span> berhasil dibuat.
            </span>
          </p>
          <Link className="button button--primary button--block" to="/">
            Ke halaman login
          </Link>
        </div>
      ) : (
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
            <p className="field__hint">{fields.nama.length}/100 karakter</p>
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

          <PasswordField
            id="password"
            label="Password"
            hint="Minimal 8 karakter."
            value={fields.password}
            onChange={handleChange}
            placeholder="Minimal 8 karakter"
            autoComplete="new-password"
            minLength={8}
            disabled={loading}
          />

          <PasswordField
            id="konfirmasi"
            label="Konfirmasi password"
            error={confirmError}
            value={fields.konfirmasi}
            onChange={handleChange}
            placeholder="Ulangi password"
            autoComplete="new-password"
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
            {loading ? 'Memproses…' : 'Daftar'}
          </button>
        </form>
      )}
    </AuthLayout>
  )
}

export default RegisterPage
