import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadMessage() {
      try {
        const response = await fetch('/api/hello')
        if (!response.ok) {
          throw new Error(`Request gagal (${response.status})`)
        }

        const data = await response.json()
        if (active) {
          setMessage(data.message)
          setStatus('connected')
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message)
          setStatus('disconnected')
        }
      }
    }

    loadMessage()
    return () => {
      active = false
    }
  }, [])

  return (
    <main className="page">
      <section className="card">
        <p className="eyebrow">EXPRESS + REACT STARTER</p>
        <h1>Backend dan frontend, siap mulai.</h1>
        <p className="intro">
          Starter sederhana untuk membangun aplikasi JavaScript full-stack.
        </p>

        <div className={`connection connection--${status}`} role="status">
          <span className="connection__dot" aria-hidden="true" />
          {status === 'loading' && 'Menghubungkan ke backend…'}
          {status === 'connected' && 'Backend terhubung'}
          {status === 'disconnected' && 'Backend tidak dapat dihubungi'}
        </div>

        {status === 'connected' && <p className="message">{message}</p>}
        {status === 'disconnected' && (
          <p className="error">
            {error}. Pastikan server backend berjalan di port 3000.
          </p>
        )}

        <div className="stack">
          <span>React</span>
          <span>Vite</span>
          <span>Express</span>
        </div>
      </section>
    </main>
  )
}

export default App
